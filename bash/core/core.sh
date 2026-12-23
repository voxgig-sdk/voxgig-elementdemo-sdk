# Elementdemo SDK — bash core.
#
# Sourced, never executed: this file defines functions and sets nothing
# global beyond the ELEMENTDEMO_* defaults below. Requires bash 4+, curl
# and jq on PATH. Entity operations (entity/*.sh) and features
# (feature/*.sh) are generated around this core and call into it.
#
# Configuration is environment-first, like any shell tool, and every
# client option is read through the option table the generated entry
# script carries (ELEMENTDEMO_SDK_OPTION): an option is read from
# ELEMENTDEMO_ and the path a caller sets it at, in upper case with each dot
# as _, so `base` is ELEMENTDEMO_BASE, `test.active` is
# ELEMENTDEMO_TEST_ACTIVE and `feature.retry.count` is
# ELEMENTDEMO_FEATURE_RETRY_COUNT. A variable the table refuses
# (ELEMENTDEMO_SDK_REFUSED), such as one named for a key an option has
# left, fails the request before anything is sent.
#
# The settings below are this target's own, outside the table:
#
#   ELEMENTDEMO_STORE    test mode's JSON store file
#   ELEMENTDEMO_REFRESH_TOKEN
#                       a refresh token, when the API issues short-lived
#                       access tokens (see ELEMENTDEMO_TOKEN_PATH)
#   ELEMENTDEMO_TOKEN_PATH
#                       token endpoint, relative to the base URL
#                       (default: auth/token)
#   ELEMENTDEMO_ENV_FILE the .env file the refresh token is read from when
#                       ELEMENTDEMO_REFRESH_TOKEN is unset (default: .env)
#
# Features register themselves when sourced and are switched on per
# feature with the option feature.<name>.active (the test feature also
# follows test.active, since it replaces the transport rather than
# wrapping it).

ELEMENTDEMO_SDK_NAME="elementdemo"
ELEMENTDEMO_SDK_VERSION="0.1.0"

# Features present in this generated SDK, in source order. Each
# feature/*.sh appends its own name as it is sourced.
ELEMENTDEMO_SDK_FEATURES=()

_elementdemo_register_feature() {
  ELEMENTDEMO_SDK_FEATURES+=("$1")
}

# The row of the option table for an option id, as id|variable|default;
# fails for an option this SDK does not read.
_elementdemo_option_row() {
  local row
  for row in "${ELEMENTDEMO_SDK_OPTION[@]:-}"; do
    [ "${row%%|*}" = "$1" ] && { printf '%s' "$row"; return 0; }
  done
  return 1
}

# The variable an option is read from.
_elementdemo_option_var() {
  local row rest
  row=$(_elementdemo_option_row "$1") || return 1
  rest="${row#*|}"
  printf '%s' "${rest%%|*}"
}

# The value of an option: its variable where that is not empty, else the
# default the table gives it.
_elementdemo_option() {
  local row rest var
  row=$(_elementdemo_option_row "$1") || return 1
  rest="${row#*|}"
  var="${rest%%|*}"
  if [ -n "${!var:-}" ]; then
    printf '%s' "${!var}"
  else
    printf '%s' "${rest#*|}"
  fi
}

# True when the caller set the option's variable.
_elementdemo_option_given() {
  local var
  var=$(_elementdemo_option_var "$1") || return 1
  [ -n "${!var:-}" ]
}

_elementdemo_truthy() {
  [ "1" = "$1" ] || [ "true" = "$1" ]
}

# The first variable the table refuses that is set, as a JSON error on
# stderr, naming the variable and the one to set; true when none is set.
_elementdemo_refused() {
  local row var rest code message
  for row in "${ELEMENTDEMO_SDK_REFUSED[@]:-}"; do
    [ -n "$row" ] || continue
    var="${row%%|*}"
    [ -n "${!var:-}" ] || continue
    rest="${row#*|}"
    code="${rest%%|*}"
    rest="${rest#*|}"
    message="${rest%%|*}"
    jq -n --arg code "$code" --arg msg "${ELEMENTDEMO_SDK_TITLE}: ${message}" \
      --arg var "$var" --arg use "${rest#*|}" \
      '{error: $code, message: $msg, variable: $var, use: $use}' >&2
    return 1
  done
  return 0
}

# A feature switched on that this SDK does not generate, as a JSON error
# on stderr with feature_unknown, as the other targets' constructors refuse
# it: nothing would read its switch. True when every switch is known.
_elementdemo_feature_known() {
  local var f known name generated
  for var in $(compgen -v ELEMENTDEMO_FEATURE_); do
    case "$var" in *_ACTIVE) ;; *) continue ;; esac
    _elementdemo_truthy "${!var}" || continue
    known=1
    for f in "${ELEMENTDEMO_SDK_FEATURES[@]:-}"; do
      [ -n "$f" ] && [ "$var" = "$(_elementdemo_option_var "feature.${f}.active")" ] && known=0
    done
    [ 1 = "$known" ] || continue
    name=${var#ELEMENTDEMO_FEATURE_}
    name=$(printf '%s' "${name%_ACTIVE}" | tr '[:upper:]' '[:lower:]')
    generated=$(printf '%s\n' "${ELEMENTDEMO_SDK_FEATURES[@]:-}" | grep -v '^$' | sort | paste -sd, - | sed 's/,/, /g')
    _elementdemo_error "feature_unknown" \
      "${ELEMENTDEMO_SDK_TITLE}: no feature is named '${name}': the SDK generates ${generated:-none}"
    return 1
  done
  return 0
}

# Test mode: either switch, the client's test.active or the test
# feature's own, as the other targets read them.
_elementdemo_test_mode() {
  _elementdemo_truthy "$(_elementdemo_option test.active)" ||
    _elementdemo_truthy "$(_elementdemo_option feature.test.active)"
}

# True when the named feature is present AND switched on. The test
# feature is the exception — it is the offline transport, so it follows
# test mode.
_elementdemo_feature_active() {
  local name="$1"
  local present=1
  local f
  for f in "${ELEMENTDEMO_SDK_FEATURES[@]:-}"; do
    [ "$f" = "$name" ] && present=0
  done
  [ 0 = "$present" ] || return 1

  if [ "test" = "$name" ]; then
    _elementdemo_test_mode
    return
  fi

  _elementdemo_truthy "$(_elementdemo_option "feature.${name}.active")"
}

# Fire one hook across the active features, in registration order. Hook
# functions run in the CALLER's scope, so they can read and amend the
# request being built (CURL_ARGS, REQ_*) or the result (RESULT_BODY).
_elementdemo_hooks() {
  local _hook="$1" _f
  for _f in "${ELEMENTDEMO_SDK_FEATURES[@]:-}"; do
    [ -n "$_f" ] || continue
    _elementdemo_feature_active "$_f" || continue
    if declare -F "elementdemo_feature_${_f}_${_hook}" >/dev/null 2>&1; then
      "elementdemo_feature_${_f}_${_hook}"
    fi
  done
}

# Emit a JSON error to stderr and fail. Every entity function surfaces
# failure this way: JSON on stderr, non-zero return, nothing on stdout.
_elementdemo_error() {
  local code="$1"
  shift
  jq -n --arg code "$code" --arg msg "$*" '{error: $code, message: $msg}' >&2
  return 1
}

# The one transport. Entity functions build the request and hand it here:
#
#   elementdemo_request METHOD PATH BODY QUERY ENTITY OP ARGS_JSON
#
# BODY may be empty; QUERY is a pre-encoded 'a=1&b=2' string or empty;
# ARGS_JSON carries the named arguments as a JSON object for the offline
# store. Result body goes to stdout; errors go to stderr with a non-zero
# return.
elementdemo_request() {
  local REQ_METHOD="$1" REQ_PATH="$2" REQ_BODY="$3" REQ_QUERY="$4"
  local REQ_ENTITY="$5" REQ_OP="$6" REQ_ARGS="${7:-{\}}"
  local RESULT_BODY="" RESULT_STATUS=""

  # The variables a caller set at keys an option has left fail the request
  # before anything else runs, then a server variable with no value, then a
  # feature this SDK does not generate: the order the other targets'
  # constructors refuse in.
  _elementdemo_refused || return 1
  local base=""
  if ! _elementdemo_test_mode; then
    base=$(_elementdemo_base) || return 1
  fi
  _elementdemo_feature_known || return 1

  local CURL_ARGS=()
  _elementdemo_hooks PreRequest

  if _elementdemo_test_mode; then
    if declare -F _elementdemo_feature_test_request >/dev/null 2>&1; then
      RESULT_BODY=$(_elementdemo_feature_test_request \
        "$REQ_METHOD" "$REQ_PATH" "$REQ_BODY" "$REQ_ENTITY" "$REQ_OP" "$REQ_ARGS") \
        || return $?
    else
      _elementdemo_error "no_test_feature" \
        "test mode is on but this SDK was generated without the test feature"
      return 1
    fi
  else
    local url="${base}${REQ_PATH}"
    [ -n "$REQ_QUERY" ] && url="${url}?${REQ_QUERY}"

    local body_args=()
    [ -n "$REQ_BODY" ] && body_args=(--data "$REQ_BODY")

    # ONE retry, and only for a credential the API says is spent.
    #
    # An access token can expire between two calls — this API invalidates
    # one every four requests — so a 401 is not necessarily a failure, it
    # is often just "buy another and ask again". A second 401 on a token
    # bought moments ago IS a failure (a revoked refresh token, the wrong
    # account), so this happens once rather than in a loop.
    local attempt=0 header_args raw
    while : ; do
      _elementdemo_credential || return 1

      header_args=(-H 'content-type: application/json')
      if [ -n "${ELEMENTDEMO_SDK_CREDENTIAL}" ]; then
        local _prefix
        _prefix=$(_elementdemo_option auth.prefix)
        if [ -n "$_prefix" ]; then
          header_args+=(-H "${ELEMENTDEMO_SDK_AUTH_NAME}: ${_prefix} ${ELEMENTDEMO_SDK_CREDENTIAL}")
        else
          header_args+=(-H "${ELEMENTDEMO_SDK_AUTH_NAME}: ${ELEMENTDEMO_SDK_CREDENTIAL}")
        fi
      fi

      local _headers _line
      _headers=$(_elementdemo_option headers)
      if [ -n "$_headers" ]; then
        while IFS= read -r _line; do
          [ -n "$_line" ] && header_args+=(-H "$_line")
        done <<< "$_headers"
      fi

      raw=$(curl -sS -X "$REQ_METHOD" "${header_args[@]}" \
        ${CURL_ARGS[@]:+"${CURL_ARGS[@]}"} "${body_args[@]:+${body_args[@]}}" \
        -w '\n%{http_code}' "$url") || {
        _elementdemo_error "transport" "curl failed for $REQ_METHOD $url"
        return 1
      }

      RESULT_STATUS="${raw##*$'\n'}"
      RESULT_BODY="${raw%$'\n'*}"

      # Retry only when a fresh token could actually change the answer:
      # a 401, a first attempt, and no credential given in the credential
      # option (which names the credential to use and leaves no room for
      # another).
      if [ "$RESULT_STATUS" = "401" ] && [ 0 = "$attempt" ] &&
         ! _elementdemo_option_given "${ELEMENTDEMO_SDK_CREDENTIAL_OPTION:-}" &&
         _elementdemo_refresh_token >/dev/null 2>&1; then
        ELEMENTDEMO_SDK_ACCESS_TOKEN=""
        attempt=1
        continue
      fi

      break
    done

    if [ "$RESULT_STATUS" -ge 400 ] 2>/dev/null; then
      printf '%s\n' "$RESULT_BODY" >&2
      return 1
    fi
  fi

  _elementdemo_hooks PreResult

  [ -n "$RESULT_BODY" ] && printf '%s\n' "$RESULT_BODY"
  return 0
}

# THE BASE URL, with every server variable substituted.
#
# A spec may template its server URL — http://host/api/{account_id} — and
# the account is then a per-client value, not part of the SDK. Each
# placeholder is replaced with the option server.variable.<name>.
#
# An unset placeholder is a hard ERROR rather than an empty string: a
# request to a URL with a literal `{account_id}` in it fails somewhere far
# from the cause, and an empty one silently addresses the wrong resource.
_elementdemo_base() {
  local base
  base=$(_elementdemo_option base)
  local name value

  for name in "${ELEMENTDEMO_SDK_SERVER_VARS[@]:-}"; do
    [ -n "$name" ] || continue
    value=$(_elementdemo_option "server.variable.${name}")

    if [ -z "$value" ]; then
      _elementdemo_error "server_var_required" \
        "${ELEMENTDEMO_SDK_TITLE}: the server variable '$name' is required:" \
        "the API base URL is '$base' — set" \
        "$(_elementdemo_option_var "server.variable.${name}")"
      return 1
    fi

    base="${base//\{$name\}/$value}"
  done

  printf '%s' "$base"
}


# The refresh token, from the environment or a .env file.
#
# The file is read only when the environment does not already carry one, so
# an export always wins — the same first-hit rule the other ports get from
# their provider chain. Parsing is deliberately minimal: KEY=value lines,
# optional surrounding quotes, `#` comments and blanks ignored.
_elementdemo_refresh_token() {
  if [ -n "${ELEMENTDEMO_REFRESH_TOKEN:-}" ]; then
    printf '%s' "${ELEMENTDEMO_REFRESH_TOKEN}"
    return 0
  fi

  local file="${ELEMENTDEMO_ENV_FILE:-.env}"
  [ -f "$file" ] || return 1

  local line value
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      REFRESH_TOKEN=*)
        value="${line#REFRESH_TOKEN=}"
        value="${value%\"}"; value="${value#\"}"
        value="${value%\'}"; value="${value#\'}"
        printf '%s' "$value"
        return 0
        ;;
    esac
  done < "$file"

  return 1
}


# Buy an access token with the refresh token, and cache it for this shell.
#
# Some APIs issue only short-lived access tokens: the long-lived credential
# is a REFRESH token, exchanged at a token endpoint for the value every
# request carries. Sets ELEMENTDEMO_SDK_ACCESS_TOKEN on success.
_elementdemo_buy_token() {
  local refresh base url raw status body
  refresh=$(_elementdemo_refresh_token) || {
    _elementdemo_error "no_refresh_token" \
      "no refresh token: set ELEMENTDEMO_REFRESH_TOKEN, or put" \
      "REFRESH_TOKEN=... in ${ELEMENTDEMO_ENV_FILE:-.env}"
    return 1
  }

  base=$(_elementdemo_base) || return 1
  url="${base%/}/${ELEMENTDEMO_TOKEN_PATH:-auth/token}"

  raw=$(curl -sS -X POST -H 'content-type: application/json' \
    --data "$(jq -rn --arg t "$refresh" '{refresh_token: $t}')" \
    -w '\n%{http_code}' "$url") || {
    _elementdemo_error "transport" "curl failed for the token exchange"
    return 1
  }

  status="${raw##*$'\n'}"
  body="${raw%$'\n'*}"

  if [ "$status" != "200" ]; then
    _elementdemo_error "token_exchange" \
      "token exchange failed: $status from $url"
    return 1
  fi

  ELEMENTDEMO_SDK_ACCESS_TOKEN=$(printf '%s' "$body" | jq -r '.access_token // empty')

  if [ -z "$ELEMENTDEMO_SDK_ACCESS_TOKEN" ]; then
    _elementdemo_error "token_exchange" \
      "token exchange returned no access_token from $url"
    return 1
  fi

  return 0
}


# Resolve the credential this request should carry into
# ELEMENTDEMO_SDK_CREDENTIAL (empty for none).
#
# The credential option holds an access token given directly. Otherwise,
# when a refresh token is reachable, one is bought and reused until the API
# refuses it. An API that declares no auth has no credential option, and
# auth.active false sends none, so the credential stays empty and no
# header is sent.
#
# Sets a variable rather than printing one, because buying a token has to
# CACHE it: `$(...)` runs in a subshell, so a token bought there would be
# discarded and the next request would buy another — one exchange per call,
# forever, with nothing failing to show it.
_elementdemo_credential() {
  ELEMENTDEMO_SDK_CREDENTIAL=""

  [ -n "${ELEMENTDEMO_SDK_CREDENTIAL_OPTION:-}" ] || return 0
  _elementdemo_truthy "$(_elementdemo_option auth.active)" || return 0

  if _elementdemo_option_given "${ELEMENTDEMO_SDK_CREDENTIAL_OPTION}"; then
    ELEMENTDEMO_SDK_CREDENTIAL=$(_elementdemo_option "${ELEMENTDEMO_SDK_CREDENTIAL_OPTION}")
    return 0
  fi

  if [ -z "${ELEMENTDEMO_SDK_ACCESS_TOKEN:-}" ]; then
    _elementdemo_refresh_token >/dev/null 2>&1 || return 0
    _elementdemo_buy_token || return 1
  fi

  ELEMENTDEMO_SDK_CREDENTIAL="${ELEMENTDEMO_SDK_ACCESS_TOKEN}"
}


# URL-encode one value (jq does the escaping).
_elementdemo_encode() {
  jq -rn --arg v "$1" '$v | @uri'
}
