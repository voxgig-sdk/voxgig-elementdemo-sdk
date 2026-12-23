# Elementdemo SDK — bash entry point. GENERATED, do not edit.
#
#   source bash/elementdemo.sh
#
# Loads the core, every generated entity, and every generated feature.

ELEMENTDEMO_SDK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# The name every error message starts with.
ELEMENTDEMO_SDK_TITLE="Elementdemo"

# The option table: one row per option this SDK reads, as
# id|variable|default. An option is read from the variable named for the
# path a caller sets it at (ELEMENTDEMO_ and the path in upper case, with each
# dot as _), and reads the default while that variable is empty. The model
# decides the path, so a project that moves an option moves its variable.
ELEMENTDEMO_SDK_OPTION=(
  "base|ELEMENTDEMO_BASE|http://localhost:8902/api/{account_id}"
  "headers|ELEMENTDEMO_HEADERS|"
  "server.variable.account_id|ELEMENTDEMO_SERVER_VARIABLE_ACCOUNT_ID|"
  "token|ELEMENTDEMO_ACCESS_TOKEN|"                                          # set at access.token
  "auth.active|ELEMENTDEMO_AUTH_ACTIVE|true"
  "auth.prefix|ELEMENTDEMO_AUTH_PREFIX|Bearer"
  "test.active|ELEMENTDEMO_TEST_ACTIVE|false"
  "feature.elementcard.active|ELEMENTDEMO_FEATURE_ELEMENTCARD_ACTIVE|false"
  "feature.elementcard.print|ELEMENTDEMO_FEATURE_ELEMENTCARD_PRINT|false"
  "feature.retry.active|ELEMENTDEMO_FEATURE_RETRY_ACTIVE|false"
  "feature.retry.count|ELEMENTDEMO_FEATURE_RETRY_COUNT|2"
  "feature.test.active|ELEMENTDEMO_FEATURE_TEST_ACTIVE|false"
  "feature.timeout.active|ELEMENTDEMO_FEATURE_TIMEOUT_ACTIVE|false"
  "feature.timeout.ms|ELEMENTDEMO_FEATURE_TIMEOUT_MS|30000"
)

# The variables this SDK refuses, as variable|code|message|variable to set:
# a key an option has left, a credential no scheme reads, and this
# target's own spelling before sdkgen 5. A request fails on the first one
# set, before anything is sent.
ELEMENTDEMO_SDK_REFUSED=(
  "ELEMENTDEMO_APIKEY|option_moved|the apikey option has moved: set access.token instead|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_FEATURE_RETRY_RETRIES|option_moved|the feature.retry.retries option has moved: set feature.retry.count instead|ELEMENTDEMO_FEATURE_RETRY_COUNT"
  "ELEMENTDEMO_TOKEN|option_moved|the token option has moved: set access.token instead|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_SERVER_ACCOUNT_ID|option_moved|the server option has moved: set server.variable instead|ELEMENTDEMO_SERVER_VARIABLE_ACCOUNT_ID"
  "ELEMENTDEMO_KEY_ID|option_unused|the key.id option is not used: this API's credential is set with the access.token option|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_KEY_SECRET|option_unused|the key.secret option is not used: this API's credential is set with the access.token option|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_SECRET|option_unused|the secret option is not used: this API's credential is set with the access.token option|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_PASSWORD|option_unused|the password option is not used: this API's credential is set with the access.token option|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_USERNAME|option_unused|the username option is not used: this API's credential is set with the access.token option|ELEMENTDEMO_ACCESS_TOKEN"
  "ELEMENTDEMO_ELEMENTCARD_ACTIVE|option_moved|the ELEMENTDEMO_ELEMENTCARD_ACTIVE variable has moved: set ELEMENTDEMO_FEATURE_ELEMENTCARD_ACTIVE instead|ELEMENTDEMO_FEATURE_ELEMENTCARD_ACTIVE"
  "ELEMENTDEMO_ELEMENTCARD_PRINT|option_moved|the ELEMENTDEMO_ELEMENTCARD_PRINT variable has moved: set ELEMENTDEMO_FEATURE_ELEMENTCARD_PRINT instead|ELEMENTDEMO_FEATURE_ELEMENTCARD_PRINT"
  "ELEMENTDEMO_RETRY_ACTIVE|option_moved|the ELEMENTDEMO_RETRY_ACTIVE variable has moved: set ELEMENTDEMO_FEATURE_RETRY_ACTIVE instead|ELEMENTDEMO_FEATURE_RETRY_ACTIVE"
  "ELEMENTDEMO_RETRY_RETRIES|option_moved|the ELEMENTDEMO_RETRY_RETRIES variable has moved: set ELEMENTDEMO_FEATURE_RETRY_COUNT instead|ELEMENTDEMO_FEATURE_RETRY_COUNT"
  "ELEMENTDEMO_TIMEOUT_ACTIVE|option_moved|the ELEMENTDEMO_TIMEOUT_ACTIVE variable has moved: set ELEMENTDEMO_FEATURE_TIMEOUT_ACTIVE instead|ELEMENTDEMO_FEATURE_TIMEOUT_ACTIVE"
  "ELEMENTDEMO_TIMEOUT_MS|option_moved|the ELEMENTDEMO_TIMEOUT_MS variable has moved: set ELEMENTDEMO_FEATURE_TIMEOUT_MS instead|ELEMENTDEMO_FEATURE_TIMEOUT_MS"
  "ELEMENTDEMO_MODE|option_moved|the ELEMENTDEMO_MODE variable has moved: set ELEMENTDEMO_TEST_ACTIVE=true instead|ELEMENTDEMO_TEST_ACTIVE"
)

# The option that holds the credential, and the header it is sent in.
# Empty means this API declares no auth and no credential is ever sent.
ELEMENTDEMO_SDK_CREDENTIAL_OPTION="token"
ELEMENTDEMO_SDK_AUTH_NAME="Authorization"

# Server variables in the base URL. Each {name} is replaced with the
# option server.variable.<name>; a placeholder with no value is a hard
# error, because the request would otherwise go to a URL with a literal
# brace in it.
ELEMENTDEMO_SDK_SERVER_VARS=("account_id")

source "${ELEMENTDEMO_SDK_DIR}/core/core.sh"

for _elementdemo_part in "${ELEMENTDEMO_SDK_DIR}"/entity/*.sh; do
  [ -e "$_elementdemo_part" ] && source "$_elementdemo_part"
done

for _elementdemo_part in "${ELEMENTDEMO_SDK_DIR}"/feature/*.sh; do
  [ -e "$_elementdemo_part" ] && source "$_elementdemo_part"
done
unset _elementdemo_part
