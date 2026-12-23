# AGENTS.md — Elementdemo SDK (Bash)

Generated output. Do not edit anything in this directory: change the model
or the `bash` target's templates and components (`.sdk/tm/bash/` and
`.sdk/src/cmp/bash/`) and regenerate from `.sdk/`.

> This file orients an AI coding agent. Start here.

## What this is

The Elementdemo API as a sourceable Bash library plus a thin CLI. Same
model as the other targets, Bash idiom: curl for transport, jq for data,
one generated function per entity operation.

## Layout

| Path | What it is |
| --- | --- |
| `projectname.sh` | Entry point: `source` it and the SDK is in scope. |
| `core/core.sh` | Transport, hook dispatch, error surface. |
| `entity/*.sh` | Generated per-entity operation functions. |
| `feature/*.sh` | Generated feature hooks (test, retry, timeout, ...). |
| `bin/projectname` | CLI dispatcher over the library. |
| `test/run.sh` | Offline test runner, seeded from `.sdk/test/entity/`. |

## Use

```bash
source bash/projectname.sh
projectname_<entity>_list | jq length      # one function per entity operation
```

Errors are JSON on stderr with a non-zero return. Configuration is
environment-first, and every client option is read through the option
table in the entry script (`PROJECTNAME_SDK_OPTION`): the variable is
`PROJECTENV_` and the option's path in upper case, with each dot as `_`,
such as `PROJECTENV_BASE`, `PROJECTENV_ACCESS_TOKEN`,
`PROJECTENV_TEST_ACTIVE` and `PROJECTENV_FEATURE_<NAME>_ACTIVE=1` per
feature. A variable named for a key an option has left fails the request
(`PROJECTNAME_SDK_REFUSED`). The README documents all of it.

## Test

```bash
bash bash/test/run.sh
```

Runs fully offline against the shared fixtures. Requires bash 4+, curl, jq.
