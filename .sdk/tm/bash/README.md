# Elementdemo SDK — Bash

The Elementdemo API as a sourceable Bash library. Entity operations are
generated from the same model as every other target; the transport is
curl, the data tool is jq, and there is nothing else to install.

Requires bash 4+, curl and jq.

## Use as a library

```bash
source bash/projectname.sh

# List and load return JSON on stdout.
projectname_element_list | jq length
projectname_element_load id=fe | jq -r .name

# Nested entities take their parent ids as named arguments.
projectname_isotope_list element_id=h
projectname_isotope_load element_id=h id=h-2

# Create and update read the record from stdin.
echo '{"id":"xx","name":"Example"}' | projectname_element_create
```

Errors are JSON on stderr with a non-zero return, so the usual shell
patterns compose:

```bash
if ! rec=$(projectname_element_load id=nope 2>/dev/null); then
  echo "no such element"
fi
```

## Use as a CLI

```bash
bash/bin/projectname element list
bash/bin/projectname element load id=fe
bash/bin/projectname element card id=fe     # the elementcard feature
echo '{"name":"X"}' | bash/bin/projectname element create
```

## Offline test mode

Point the SDK at a JSON store instead of the network — no server, no
credentials:

```bash
source bash/projectname.sh
export PROJECTENV_TEST_ACTIVE=true
export PROJECTENV_STORE=$(mktemp)
projectname_test_seed '{"element":{"fe":{"id":"fe","name":"Iron"}}}'
projectname_element_load id=fe
```

The store shape is `{ "<entity>": { "<id>": record } }` — the same shape
the other targets' test mode seeds. Action operations (the model's
non-CRUD points) need the live API and fail in test mode by design.

## Configuration

Environment-first, like any shell tool. Each client option is read from
the variable named for the path a caller sets it at: `PROJECTENV_` and the
path in upper case, with each dot as `_`. The entry script lists every
option this SDK reads, with its variable and default
(`PROJECTNAME_SDK_OPTION`), from the same option table the other targets
read, so a project that moves an option in its model moves its variable
too.

| Variable | Option | Default |
| --- | --- | --- |
| `PROJECTENV_BASE` | `base`, the API base URL | the model's server URL |
| `PROJECTENV_SERVER_VARIABLE_ACCOUNT_ID` | `server.variable.account_id`, the `{account_id}` in the base URL | — (required) |
| `PROJECTENV_ACCESS_TOKEN` | `access.token`, the access token sent as a bearer credential | — |
| `PROJECTENV_AUTH_ACTIVE` | `auth.active`; `false` sends no credential | `true` |
| `PROJECTENV_AUTH_PREFIX` | `auth.prefix`, the word before the credential | `Bearer` |
| `PROJECTENV_HEADERS` | `headers`, extra headers, one `Name: value` per line | — |
| `PROJECTENV_TEST_ACTIVE` | `test.active`, the offline transport | `false` |

These are this target's own settings, outside the table:

| Variable | Meaning | Default |
| --- | --- | --- |
| `PROJECTENV_STORE` | test-mode JSON store file | — |
| `PROJECTENV_REFRESH_TOKEN` | the refresh token that buys access tokens | `REFRESH_TOKEN` in the `.env` file |
| `PROJECTENV_ENV_FILE` | the `.env` file the refresh token is read from | `.env` |
| `PROJECTENV_TOKEN_PATH` | the token endpoint, relative to the base URL | `auth/token` |

A variable named for a key an option has left fails the request before
anything is sent, with a JSON error naming the variable to set instead:

```text
{"error":"option_moved","message":"Elementdemo: the token option has moved: set access.token instead","variable":"PROJECTENV_TOKEN","use":"PROJECTENV_ACCESS_TOKEN"}
```

The variables refused that way are `PROJECTENV_TOKEN` and
`PROJECTENV_APIKEY`, since this project moves the bearer token to
`access.token`, `PROJECTENV_SERVER_ACCOUNT_ID`, since server variables
moved under `server.variable`, a credential no scheme of this API reads,
such as `PROJECTENV_USERNAME`, and this target's spelling before sdkgen 5:
`PROJECTENV_MODE` and each feature option without its `FEATURE_` segment,
such as `PROJECTENV_ELEMENTCARD_ACTIVE`. The entry script lists them
(`PROJECTNAME_SDK_REFUSED`).

Then, outside test mode, a server variable with no value fails with
`server_var_required`, and a feature switched on that this SDK does not
generate, such as `PROJECTENV_FEATURE_CACHE_ACTIVE=1`, fails with
`feature_unknown`, naming the features it does generate: the order the
other targets' constructors refuse in.

## Features

Features hook the request pipeline by defining
`projectname_feature_<name>_<Hook>` functions; the core fires them for
every active feature. Switch one on with its option
`feature.<name>.active`, read from `PROJECTENV_FEATURE_<NAME>_ACTIVE`:

| Feature | Switch | What it does |
| --- | --- | --- |
| `test` | `PROJECTENV_TEST_ACTIVE=true` | Offline transport from a JSON store |
| `retry` | `PROJECTENV_FEATURE_RETRY_ACTIVE=1` | curl's own retry engine (`--retry`), `PROJECTENV_FEATURE_RETRY_COUNT` attempts after the first |
| `timeout` | `PROJECTENV_FEATURE_TIMEOUT_ACTIVE=1` | request deadline (`--max-time`) of `PROJECTENV_FEATURE_TIMEOUT_MS` milliseconds |
| `elementcard` | `PROJECTENV_FEATURE_ELEMENTCARD_ACTIVE=1` | ASCII tile for element-shaped results (`PROJECTENV_FEATURE_ELEMENTCARD_PRINT=1` to print) |

```bash
export PROJECTENV_FEATURE_ELEMENTCARD_ACTIVE=1 PROJECTENV_FEATURE_ELEMENTCARD_PRINT=1
projectname_element_load id=fe >/dev/null
# +---------+
# |26     Fe|
# |  Iron   |
# | 55.845  |
# +---------+
```

## Tests

```bash
bash bash/test/run.sh
```

The runner seeds the offline store from the shared fixtures in
`.sdk/test/entity/` and drives every generated entity operation, plus the
elementcard render, against it. It also checks each variable the option
table refuses and a feature it does not generate, and sends one live
request through a stand-in for curl to pin the credential's move to
`access.token`.

## Regeneration

This directory is generated output. Do not edit it — change the model or
the `bash` target's templates and components (`.sdk/tm/bash/` and
`.sdk/src/cmp/bash/`) and regenerate:

```bash
cd .sdk && npm run build && npm run generate
```
