// `bash`'s whole-package emitter, dispatched as `cmp/<t>/Main_<t>`.
//
// Copies the static template tree (core, features, README, LICENSE), then
// emits the two files only the model can write: the entry script that
// wires the pieces together, and the CLI. Per-entity functions come from
// Entity_bash; the offline test runner from Test_bash.
//
// Emitted Content interpolates the RESOLVED names (stdrep values), never
// placeholder strings — Content is verbatim, only Copy/Fragment replace.

import * as Path from 'node:path'

import {
  cmp, File, Content, Copy, Folder, Fragment, packageVersion,
  serverVariables, optionTable, credentialIds, configOptions, fact,
} from '@voxgig/sdkgen'

import { KIT } from '@voxgig/apidef'


// The options each feature script of this target reads, by canonical name.
// Only the target knows what its scripts read; the table says where a
// caller sets each one.
const FEATURE_READS: Record<string, string[]> = {
  elementcard: ['active', 'print'],
  retry: ['active', 'count'],
  test: ['active'],
  timeout: ['active', 'ms'],
}


// A row of the emitted option table: the option, the environment variable
// it is read from, and the value it reads where that variable is unset.
type Row = { id: string, path: string, env: string, dflt: string }

// A variable the SDK refuses, with the error code and message it fails with.
type Refusal = { env: string, code: string, message: string, use: string }


// One rule names every variable: the prefix, then the option's path in
// upper case with each run of other characters as `_`.
function envName(prefix: string, path: string): string {
  return prefix + '_' + path.toUpperCase().replace(/[^A-Z0-9]+/g, '_')
}


function walk(node: any, path: string): any {
  return path.split('.').reduce((at: any, key: string) => at?.[key], node)
}


// A default as the environment holds it: a string, or nothing.
function envValue(val: any): string {
  return null == val ? '' : 'string' === typeof val ? val : JSON.stringify(val)
}


function bashString(s: string): string {
  return JSON.stringify(s).replace(/\$/g, '\\$').replace(/`/g, '\\`')
}


function optionRows(model: any, target: any, prefix: string): {
  rows: Row[], refused: Refusal[], credential: string
} {
  const table = optionTable(model, target.name)
  const byId: Record<string, any> = {}
  table.forEach((entry: any) => { byId[entry.id] = entry })

  const configured = configOptions(model) || {}
  const records: any = fact(model.main[KIT], 'option')

  // The value an unset option reads: the generated config's, at the
  // generator's path, else the record's default.
  const dflt = (entry: any, under?: string) => {
    const home = (entry.home ?? entry.path) + (null == under ? '' : '.' + under)
    const val = walk(configured, home)
    return envValue(undefined !== val ? val :
      null == under ? (entry.default ?? records[entry.id]?.default) : undefined)
  }

  const rows: Row[] = []
  const add = (id: string, under?: string, given?: string) => {
    const entry = byId[id]
    if (null == entry || !entry.active) {
      return
    }
    const path = entry.path + (null == under ? '' : '.' + under)
    rows.push({ id: null == under ? id : id + '.' + under, path, env: envName(prefix, path),
      dflt: given ?? dflt(entry, under) })
  }

  add('base')

  // Extra headers, one `Name: value` per line. The one header the config
  // sets, the JSON content type, the core sends itself.
  add('headers', undefined, '')

  // `server.variable` is keyed by variable name, so each variable the
  // server URL names is a row of its own beneath it.
  const svars = serverVariables(model)
  svars.forEach((v: any) => add('server.variable', v.name))

  const credentials: string[] = credentialIds(model)
  credentials.forEach((id: string) => add(id))
  add('auth.active')
  add('auth.prefix')
  add('test.active')

  Object.keys(FEATURE_READS).sort().forEach((fname: string) =>
    FEATURE_READS[fname].forEach((key: string) => add('feature.' + fname + '.' + key)))

  const current = new Set(rows.map((row) => row.env))
  const refused: Refusal[] = []
  const refuse = (env: string, code: string, message: string, use: string) => {
    if (!current.has(env) && !refused.some((r) => r.env === env)) {
      refused.push({ env, code, message, use })
    }
  }

  // The former paths of the options this target reads, as the table lists
  // them: a variable named for one is refused, naming every option set at
  // that path now.
  const taken: Record<string, Row[]> = {}
  rows.forEach((row) => {
    const entry = byId[row.id]
    for (const was of (entry?.was ?? [])) {
      (taken[was] = taken[was] ?? []).push(row)
    }
  })
  Object.keys(taken).sort().forEach((was: string) => {
    const now = taken[was].sort((a, b) => a.path < b.path ? -1 : 1)
    refuse(envName(prefix, was), 'option_moved',
      'the ' + was + ' option has moved: set ' + now.map((r) => r.path).join(' or ') + ' instead',
      now.map((r) => r.env).join(' or '))
  })

  // A map at `server` held the variables before `server.variable` did.
  const sv = byId['server.variable']
  if (null != sv?.earlier && 'map' === sv.earlier.from) {
    svars.forEach((v: any) => refuse(envName(prefix, sv.earlier.at + '.' + v.name),
      sv.earlier.code, 'the ' + sv.earlier.at + ' option ' + sv.earlier.text,
      envName(prefix, sv.path + '.' + v.name)))
  }

  // A credential no scheme reads, at its path and at the former paths only
  // such options list.
  table.filter((entry: any) => null != entry.unused).forEach((entry: any) => {
    for (const at of [entry.path, ...entry.was]) {
      if (null == taken[at]) {
        refuse(envName(prefix, at), 'option_unused',
          'the ' + at + ' option is not used: ' + entry.unused,
          credentials.map((id) => envName(prefix, byId[id].path)).join(' or '))
      }
    }
  })

  // This target's own spelling before sdkgen 5: a feature's options without
  // the `feature` segment, at the key its source reads, and the mode switch.
  rows.filter((row) => null != byId[row.id]?.feature).forEach((row) => {
    const entry = byId[row.id]
    const env = envName(prefix, entry.feature + '.' + entry.key)
    refuse(env, 'option_moved', 'the ' + env + ' variable has moved: set ' + row.env +
      ' instead', row.env)
  })
  const test = rows.find((row) => 'test.active' === row.id)
  if (null != test) {
    refuse(prefix + '_MODE', 'option_moved', 'the ' + prefix + '_MODE variable has moved: set ' +
      test.env + '=true instead', test.env)
  }

  return { rows, refused, credential: credentials[0] ?? '' }
}


const Main = cmp(function Main(props: any) {
  const { target } = props
  const { model } = props.ctx$

  const name = model.name
  const stdrep = props.ctx$.stdrep || {}
  const UP = stdrep['PROJECT' + 'NAME'] || String(name).toUpperCase()
  const ENV = stdrep['PROJECT' + 'ENV'] || UP

  // The two API facts the transport cannot guess, emitted here because
  // only the model knows them.
  //
  // Server variables: the spec may template its server URL
  // (http://host/api/{account_id}), and every {name} in it has to be
  // substituted before a request goes out — core.sh does the substituting,
  // this names what to substitute.
  const svarNames = serverVariables(model).map((v: any) => v.name)

  // The header the credential goes in, from the security scheme. The
  // credential option is empty when the API declares no scheme, which is
  // what tells core.sh to send no credential.
  const auth = fact(model.main[KIT], 'auth')
  const authName = auth.suppressed ? '' : String(auth.name || 'Authorization')

  const { rows, refused, credential } = optionRows(model, target, ENV)
  const cells = rows.map((row) => bashString(row.id + '|' + row.env + '|' + row.dflt))
  const width = Math.max(...cells.map((cell) => cell.length))

  // The static tree: transport core, per-feature sources (already trimmed
  // to the model's selection at add time), README, LICENSE.
  Copy({
    from: 'tm/' + target.name,
    replace: {
      ...stdrep,
    }
  })

  File({ name: 'VERSION' }, () => {
    Content(packageVersion(model, target.name) + '\n')
  })

  // The entry script: source it and the whole SDK is in scope. Only the
  // model knows the option table, the server variables and the project
  // name, so this file is emitted rather than copied.
  File({ name: name + '.' + target.ext }, () => {
    Content(`# ${model.Name} SDK — bash entry point. GENERATED, do not edit.
#
#   source ${target.name}/${name}.${target.ext}
#
# Loads the core, every generated entity, and every generated feature.

${UP}_SDK_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"

# The name every error message starts with.
${UP}_SDK_TITLE="${model.Name}"

# The option table: one row per option this SDK reads, as
# id|variable|default. An option is read from the variable named for the
# path a caller sets it at (${ENV}_ and the path in upper case, with each
# dot as _), and reads the default while that variable is empty. The model
# decides the path, so a project that moves an option moves its variable.
${UP}_SDK_OPTION=(
${rows.map((row, i) => '  ' + cells[i] + (row.path === row.id ? '' :
  ' '.repeat(width - cells[i].length) + '  # set at ' + row.path)).join('\n')}
)

# The variables this SDK refuses, as variable|code|message|variable to set:
# a key an option has left, a credential no scheme reads, and this
# target's own spelling before sdkgen 5. A request fails on the first one
# set, before anything is sent.
${UP}_SDK_REFUSED=(
${refused.map((r) => '  ' + bashString(r.env + '|' + r.code + '|' + r.message + '|' + r.use)).join('\n')}
)

# The option that holds the credential, and the header it is sent in.
# Empty means this API declares no auth and no credential is ever sent.
${UP}_SDK_CREDENTIAL_OPTION="${credential}"
${UP}_SDK_AUTH_NAME="${authName}"

# Server variables in the base URL. Each {name} is replaced with the
# option server.variable.<name>; a placeholder with no value is a hard
# error, because the request would otherwise go to a URL with a literal
# brace in it.
${UP}_SDK_SERVER_VARS=(${svarNames.map((n: string) => JSON.stringify(n)).join(' ')})

source "\${${UP}_SDK_DIR}/core/core.${target.ext}"

for _${name}_part in "\${${UP}_SDK_DIR}"/entity/*.${target.ext}; do
  [ -e "$_${name}_part" ] && source "$_${name}_part"
done

for _${name}_part in "\${${UP}_SDK_DIR}"/feature/*.${target.ext}; do
  [ -e "$_${name}_part" ] && source "$_${name}_part"
done
unset _${name}_part
`)
  })

  Folder({ name: 'bin' }, () => {
    File({ name: name }, () => {
      Fragment({
        from: Path.normalize(
          __dirname + '/../../../src/cmp/bash/fragment/cli.sh'),
        replace: {
          ...stdrep,
          SDKENTRY: name + '.' + target.ext,
        }
      })
    })
  })
})


export {
  Main
}
