#!/usr/bin/env bash
# Elementdemo SDK — offline test runner. GENERATED, do not edit.
#
# Seeds the offline store from the shared fixtures in .sdk/test/entity/
# (the same records every other target's basic tests use) and drives every
# generated entity operation against it, plus the elementcard render when
# that feature is present. Pure test mode: no server, no network.

set -u

_run_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "${_run_dir}/../elementdemo.sh"

export ELEMENTDEMO_TEST_ACTIVE=true
ELEMENTDEMO_STORE=$(mktemp)
export ELEMENTDEMO_STORE
SEED0=$(mktemp)
NEW0=$(mktemp)
trap 'rm -f "$ELEMENTDEMO_STORE" "$SEED0" "$NEW0"' EXIT

FIXDIR="${_run_dir}/../../.sdk/test/entity"

# Merge every entity's fixtures: `existing` seeds the store, `new` feeds
# the create checks. SEED0 keeps the pristine seed for expected counts.
jq -s 'map(.existing) | add // {}' "$FIXDIR"/*/*TestData.json > "$SEED0"
jq -s 'map(.new) | add // {}' "$FIXDIR"/*/*TestData.json > "$NEW0"
cp "$SEED0" "$ELEMENTDEMO_STORE"

PASS=0
FAIL=0

t() { # description actual expected
  if [ "$2" = "$3" ]; then
    PASS=$((PASS + 1))
  else
    FAIL=$((FAIL + 1))
    echo "FAIL: $1: got [$2] want [$3]" >&2
  fi
}

t_fails() { # description rc-of-last-command (must be non-zero)
  if [ "$2" != "0" ]; then
    PASS=$((PASS + 1))
  else
    FAIL=$((FAIL + 1))
    echo "FAIL: $1: expected failure, got success" >&2
  fi
}

# Drive one entity's generated operations against the store. Arguments:
# the entity name, its operations (space-separated), and its parent id
# fields (space-separated, may be empty). Parent values come from the
# first seeded record, ids from the fixtures — nothing here is entity-
# specific.
test_entity() {
  local e="$1" ops=" $2 " parents="$3"
  local first pargs="" p v rec cnt exp cid
  local want='{}'

  first=$(jq -r --arg e "$e" '(.[$e] // {}) | keys[0] // empty' "$SEED0")

  for p in $parents; do
    v=$(jq -r --arg e "$e" --arg p "$p" \
      '(.[$e] // {}) | .[keys[0]][$p] // empty' "$SEED0")
    pargs="$pargs $p=$v"
    want=$(jq -c --arg k "$p" --arg v "$v" '. + {($k): $v}' <<< "$want")
  done

  if [[ "$ops" == *" list "* ]]; then
    cnt=$(elementdemo_${e}_list $pargs | jq 'length')
    exp=$(jq -r --arg e "$e" --argjson w "$want" \
      '[(.[$e] // {})[] | . as $r
        | select([$w | to_entries[] | $r[.key] == .value] | all)] | length' \
      "$SEED0")
    t "$e list count" "$cnt" "$exp"
  fi

  if [[ "$ops" == *" load "* ]] && [ -n "$first" ]; then
    rec=$(elementdemo_${e}_load $pargs id="$first")
    t "$e load id" "$(jq -r '.id' <<< "$rec")" "$first"
  fi

  if [[ "$ops" == *" create "* ]]; then
    local newrec
    newrec=$(jq -c --arg e "$e" '(.[$e] // {}) | .[keys[0]] // empty' "$NEW0")
    if [ -n "$newrec" ]; then
      cid=$(printf '%s' "$newrec" | elementdemo_${e}_create $pargs | jq -r '.id')
      t "$e create returns an id" "$([ -n "$cid" ] && [ "null" != "$cid" ] && echo ok)" "ok"
      rec=$(elementdemo_${e}_load $pargs id="$cid")
      t "$e create then load" "$(jq -r '.id' <<< "$rec")" "$cid"
    fi
  fi

  if [[ "$ops" == *" update "* ]] && [ -n "$first" ]; then
    rec=$(printf '%s' '{"name":"updated-by-run-sh"}' \
      | elementdemo_${e}_update $pargs id="$first")
    t "$e update applies" "$(jq -r '.name' <<< "$rec")" "updated-by-run-sh"
  fi

  if [[ "$ops" == *" remove "* ]] && [ -n "$first" ]; then
    elementdemo_${e}_remove $pargs id="$first" > /dev/null
    elementdemo_${e}_load $pargs id="$first" > /dev/null 2>&1
    t_fails "$e load after remove" "$?"
  fi
}

test_entity element "create list load remove update" ""
test_entity group "list load" ""
test_entity isotope "create list load remove update" "element_id"
test_entity series "list load" ""


# The elementcard feature, when generated in: the render itself, and the
# PreResult hook firing through a real (offline) operation.
if declare -F elementdemo_elementcard_render > /dev/null 2>&1; then

  expected_card='+---------+
|26     Fe|
|  Iron   |
| 55.845  |
+---------+'

  card=$(elementdemo_elementcard_render \
    '{"number":26,"symbol":"Fe","name":"Iron","mass":55.845}')
  t "elementcard render" "$card" "$expected_card"

  card=$(elementdemo_elementcard_render \
    '{"number":97,"symbol":"Bk","name":"Berkelium","mass":247}')
  t "elementcard render integral mass" "$card" '+---------+
|97     Bk|
|Berkelium|
|   247   |
+---------+'

  if [ -n "element" ]; then
    export ELEMENTDEMO_FEATURE_ELEMENTCARD_ACTIVE=1
    tmpstore=$(mktemp)
    cp "$ELEMENTDEMO_STORE" "$tmpstore"
    jq '.element = ((.element // {}) + {cardtest01: {id: "cardtest01",
      number: 26, symbol: "Fe", name: "Iron", mass: 55.845}})' \
      "$tmpstore" > "$ELEMENTDEMO_STORE"
    rm -f "$tmpstore"

    elementdemo_element_load id=cardtest01 > /dev/null
    t "elementcard hook fires on load" "$ELEMENTDEMO_ELEMENTCARD_COUNT" "1"
    t "elementcard hook renders the record" "$ELEMENTDEMO_ELEMENTCARD_LAST" "$expected_card"
    unset ELEMENTDEMO_FEATURE_ELEMENTCARD_ACTIVE
  fi
fi


# ---------------------------------------------------------------------------
# Account + credential plumbing.
#
# Pure functions over the environment: no server, no network. The request
# path that uses them is exercised live, not here — what these pin is the
# part that is easy to get quietly wrong, and whose failure mode is a URL
# with a literal brace in it or a credential that is silently re-bought on
# every call.

if declare -F _elementdemo_base > /dev/null 2>&1; then

  _bvar=$(_elementdemo_option_var base)

  # A templated server URL resolves from the option server.variable.<name>,
  # read from the variable the option table names for it.
  if [ 0 -lt "${#ELEMENTDEMO_SDK_SERVER_VARS[@]}" ]; then
    _svar="${ELEMENTDEMO_SDK_SERVER_VARS[0]}"
    _svar_env=$(_elementdemo_option_var "server.variable.${_svar}")

    # Unset: a hard error, not an empty substitution. An empty one would
    # address the wrong resource and answer 404 far from the cause.
    unset "$_svar_env"
    _err=$(_elementdemo_base 2>&1 >/dev/null)
    t "base rejects a missing server variable" \
      "$(jq -r '.error' <<< "$_err")" "server_var_required"
    t "the refusal names the variable to set" \
      "$(jq -r '.message | endswith(" set '"$_svar_env"'")' <<< "$_err")" "true"

    export "$_svar_env=acct01"
    _default_base=$(_elementdemo_option base)
    _base=$(_elementdemo_base)
    t "base substitutes the server variable" \
      "$_base" "${_default_base//\{$_svar\}/acct01}"

    case "$_base" in
      *"{"*) t "base leaves no placeholder" "placeholder: $_base" "none" ;;
      *)     t "base leaves no placeholder" "none" "none" ;;
    esac

    # The base option still overrides the whole URL, placeholders and all.
    t "explicit base is still substituted" \
      "$(export "$_bvar=http://example.test/v9/{$_svar}"; _elementdemo_base)" \
      "http://example.test/v9/acct01"
  fi

  # The refresh token: environment first, then a .env file. A file is only
  # consulted when the environment is silent, so an export always wins.
  _envfile=$(mktemp)
  printf '# a comment\nOTHER=x\nREFRESH_TOKEN="rt-from-file"\n' > "$_envfile"

  unset ELEMENTDEMO_REFRESH_TOKEN
  t "refresh token read from a .env file" \
    "$(ELEMENTDEMO_ENV_FILE="$_envfile" _elementdemo_refresh_token)" "rt-from-file"

  t "an exported refresh token wins over the file" \
    "$(ELEMENTDEMO_REFRESH_TOKEN=rt-from-env ELEMENTDEMO_ENV_FILE="$_envfile" \
       _elementdemo_refresh_token)" "rt-from-env"

  ELEMENTDEMO_ENV_FILE=/nonexistent/.env _elementdemo_refresh_token > /dev/null 2>&1
  t_fails "no refresh token anywhere fails rather than returning empty" "$?"

  rm -f "$_envfile"

  if [ -n "${ELEMENTDEMO_SDK_CREDENTIAL_OPTION:-}" ]; then
    _cvar=$(_elementdemo_option_var "$ELEMENTDEMO_SDK_CREDENTIAL_OPTION")

    # The credential: one given in the credential option is used as-is and
    # buys nothing.
    unset ELEMENTDEMO_SDK_ACCESS_TOKEN
    export "$_cvar=ak-explicit"
    _elementdemo_credential
    t "a given credential is the credential" "$ELEMENTDEMO_SDK_CREDENTIAL" "ak-explicit"

    # auth.active false sends none, even where one is given.
    export "$(_elementdemo_option_var auth.active)=false"
    _elementdemo_credential
    t "auth.active false sends no credential" "$ELEMENTDEMO_SDK_CREDENTIAL" ""
    unset "$(_elementdemo_option_var auth.active)"
    unset "$_cvar"
  fi

  # With neither a given credential nor a reachable refresh token, the
  # credential is empty and no Authorization header is sent — an API that
  # declares no auth reaches exactly this.
  unset ELEMENTDEMO_SDK_ACCESS_TOKEN
  ELEMENTDEMO_ENV_FILE=/nonexistent/.env _elementdemo_credential
  t "no credential available leaves it empty" "$ELEMENTDEMO_SDK_CREDENTIAL" ""
fi


# ---------------------------------------------------------------------------
# The option table.
#
# Every option is read from the variable named for the path a caller sets
# it at, and a variable named for a key an option has left fails the
# request before anything is sent, as the other targets' constructors
# refuse it.

if declare -F _elementdemo_refused > /dev/null 2>&1; then

  # Each variable the table refuses fails with its own code.
  _refusals=0
  for _row in "${ELEMENTDEMO_SDK_REFUSED[@]:-}"; do
    [ -n "$_row" ] || continue
    _var="${_row%%|*}"
    _rest="${_row#*|}"
    _err=$( (export "$_var=sample"; _elementdemo_refused) 2>&1 >/dev/null )
    t "$_var is refused" "$(jq -r '.error' <<< "$_err")" "${_rest%%|*}"
    _refusals=$((_refusals + 1))
  done
  echo "option table: refused $_refusals variable(s)"

  # A feature this SDK does not generate fails when switched on, naming the
  # features it does generate. One switched off, or one it generates, does
  # not, and a variable the table refuses is refused first.
  _generated=$(printf '%s\n' "${ELEMENTDEMO_SDK_FEATURES[@]:-}" | grep -v '^$' | sort | paste -sd, - |
    sed 's/,/, /g')
  _err=$( (export ELEMENTDEMO_FEATURE_NOSUCH_ACTIVE=true; _elementdemo_feature_known) 2>&1 >/dev/null )
  t "a feature this SDK does not generate is refused" "$(jq -r '.error' <<< "$_err")" "feature_unknown"
  t "the refusal names the features it generates" "$(jq -r '.message' <<< "$_err")" \
    "Elementdemo: no feature is named 'nosuch': the SDK generates ${_generated}"
  (export ELEMENTDEMO_FEATURE_NOSUCH_ACTIVE=false; _elementdemo_feature_known) 2>/dev/null
  t "a feature switched off is no refusal" "$?" "0"
  (export "$(_elementdemo_option_var "feature.${ELEMENTDEMO_SDK_FEATURES[0]}.active")=true"
   _elementdemo_feature_known) 2>/dev/null
  t "a feature this SDK generates is no refusal" "$?" "0"
  _first=${ELEMENTDEMO_SDK_REFUSED[0]%%|*}
  _code=${ELEMENTDEMO_SDK_REFUSED[0]#*|}
  _code=${_code%%|*}
  _err=$( (export ELEMENTDEMO_TEST_ACTIVE=true ELEMENTDEMO_FEATURE_NOSUCH_ACTIVE=true "$_first=sample"
           elementdemo_request GET /x "" "" x load '{}') 2>&1 >/dev/null | head -c 2000 )
  t "a refused variable is refused before an unknown feature" \
    "$(jq -rs '.[0].error' <<< "$_err")" "$_code"

  # This project moves the bearer token from its id, `token`, to
  # `access.token` (.sdk/model/project.aontu). Both halves of the move, on
  # a live request with curl stubbed: the new key's variable carries the
  # credential, and the former keys fail before anything is sent.
  if [ -n "${ELEMENTDEMO_SDK_CREDENTIAL_OPTION:-}" ] && [ -n "element" ]; then
    _cvar=$(_elementdemo_option_var "$ELEMENTDEMO_SDK_CREDENTIAL_OPTION")
    t "the token option is read at access.token" "$_cvar" "ELEMENTDEMO_ACCESS_TOKEN"

    _sent=$(mktemp)
    _live() { # variable=value ...: one live load, answered by the stub
      (
        unset ELEMENTDEMO_TEST_ACTIVE ELEMENTDEMO_SDK_ACCESS_TOKEN
        curl() { printf '%s\n' "$@" > "$_sent"; printf '{"id":"cardtest01"}\n200'; }
        export "$_bvar=http://example.test"
        export ELEMENTDEMO_ENV_FILE=/nonexistent/.env
        local _kv
        for _kv in "$@"; do export "$_kv"; done
        elementdemo_element_load id=cardtest01
      )
    }

    : > "$_sent"
    _live "$_cvar=ak-new" > /dev/null 2>&1
    t "a live request carries the credential set at access.token" \
      "$(grep -c "^${ELEMENTDEMO_SDK_AUTH_NAME}: .*ak-new$" "$_sent")" "1"

    for _former in token apikey; do
      : > "$_sent"
      _err=$(_live "ELEMENTDEMO_$(printf '%s' "$_former" | tr '[:lower:]' '[:upper:]')=ak-old" \
        2>&1 >/dev/null)
      t "$_former is refused as moved" "$(jq -r '.error' <<< "$_err")" "option_moved"
      t "$_former names access.token" "$(jq -r '.message' <<< "$_err")" \
        "Elementdemo: the $_former option has moved: set access.token instead"
      t "$_former sends nothing" "$(wc -c < "$_sent" | tr -d ' ')" "0"
    done
    rm -f "$_sent"
  fi
fi

echo "pass $PASS fail $FAIL total $((PASS + FAIL))"
[ 0 = "$FAIL" ]
