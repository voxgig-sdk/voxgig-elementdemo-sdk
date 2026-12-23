# Elementdemo SDK — timeout feature (bash).
#
# Bounds each request with a deadline, which in bash is curl's own
# --max-time. The PreRequest hook contributes it to the transport.
#
#   PROJECTENV_FEATURE_TIMEOUT_ACTIVE=1   switch on
#   PROJECTENV_FEATURE_TIMEOUT_MS=30000   deadline in milliseconds (default
#                                         from the model: 30000); zero or
#                                         less sets none
#
# Both are the options feature.timeout.active and feature.timeout.ms, read
# through the option table.

_projectname_register_feature "timeout"

projectname_feature_timeout_PreRequest() {
  local ms
  ms=$(_projectname_option feature.timeout.ms)
  awk -v ms="$ms" 'BEGIN { exit !(ms > 0) }' || return 0
  # curl takes seconds; fractional values are allowed.
  local secs
  secs=$(awk -v ms="$ms" 'BEGIN { printf "%.3f", ms / 1000 }')
  CURL_ARGS+=(--max-time "$secs")
}
