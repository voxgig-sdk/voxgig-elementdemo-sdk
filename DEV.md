# Development notes

- The generator lives in `.sdk/`, and so does the customization: the
  `bash` target (`.sdk/model/target/bash.aontu`, `.sdk/src/cmp/bash/`,
  `.sdk/tm/bash/`) and the `elementcard` feature
  (`.sdk/model/feature/elementcard.aontu` and each target's feature folder
  under `.sdk/tm/`). Edit them there, then `cd .sdk && npm run build && npm
  run generate`. No package provides either name, so `target add bash` and
  `feature add elementcard` register them and copy nothing.
- `ts/ go/ py/ java/ bash/` are generated output. Never edit them.
- `app/` is the standalone reference server (port 8902), independent of
  the SDKs. `cd app && npm run build && npm start`, then
  `npm run validate` for the live check.

## Accounts, tokens and the .env file

The API is account-scoped and takes short-lived access tokens — see
[`app/README.md`](app/README.md). Two consequences for SDK work:

- **The account id is an SDK option.** It is the `account_id` OpenAPI server
  variable in `http://localhost:8902/api/{account_id}`, so every client must
  pass `server: { variable: { account_id: '...' } }` (or
  `ELEMENTDEMO_SERVER_ACCOUNT_ID` for a live test run of `ts`, `go`, `py` or
  `java`). A client constructed without it REFUSES to construct rather than
  request a URL with a literal brace in it.
- **The refresh token comes from `.env`.** `.env` is gitignored; copy
  [`.env.example`](.env.example) to `.env` (or `ts/.env`) for a live run. The
  TypeScript SDK reads it through the vendored sekreto dotenv provider —
  the `secrets` feature's exchange buys access tokens with it and re-buys
  one whenever the API says the current one is spent, which it does every
  four requests.

Live runs:

```bash
cd app && npm run build && npm start          # in one shell

cd app && npm run validate                    # the server's own live check
cp .env.example ts/.env
cd ts && ELEMENTDEMO_TEST_LIVE=TRUE ELEMENTDEMO_SERVER_ACCOUNT_ID=acc01 npm test
```

The `bash` target does the same round trip in shell:

```bash
source bash/elementdemo.sh
export ELEMENTDEMO_SERVER_VARIABLE_ACCOUNT_ID=acc01 ELEMENTDEMO_ENV_FILE=.env
elementdemo_element_load id=fe
```

The `bash` target reads each option from the variable named for its path
(`server.variable.account_id` is `ELEMENTDEMO_SERVER_VARIABLE_ACCOUNT_ID`),
and refuses the names it read before sdkgen 5, such as
`ELEMENTDEMO_SERVER_ACCOUNT_ID` and `ELEMENTDEMO_APIKEY`, so export those
only for the command that runs a live suite, as above.

`go`, `py` and `java` generate the `secrets` feature too, since each carries
a sekreto port. A client that leaves it off takes an access token through
the `access.token` option and must refresh it itself.

## Renaming an option

Every option a client takes has a record in the model, keyed by its id, and
the record's `path` is where a caller sets it. This project renames one:
the bearer credential is the API's ACCESS token, so the SDK takes it at
`access.token` rather than at its id, `token`. The record is in
`.sdk/model/project.aontu`:

```
main: kit: option: token: {
  path: 'access.token'
  was: ['apikey', 'token']
}
```

`was` lists the keys a client refuses with `option_moved`. It replaces the
record's own list, which named only `apikey`, so it keeps that and adds
`token`. Every target reads its options through the option table generated
from these records, so the one record moves the option everywhere:

- `ts`, `go`, `py` and `java` take `access: { token: '...' }` (or each
  language's form of it). A client given `token` or `apikey` refuses to
  construct, naming the key to set: `Elementdemo: the token option has
  moved: set access.token instead`. Each SDK's generated `construction`
  test checks every key its table moves, these two included.
- `bash` reads the credential from `ELEMENTDEMO_ACCESS_TOKEN`, and fails a
  request made with `ELEMENTDEMO_TOKEN` or `ELEMENTDEMO_APIKEY` set, with
  the same `option_moved` message, before anything is sent.
  `bash/test/run.sh` checks both on a live request answered by a stand-in
  for curl.
- Each `REFERENCE.md` lists the option at `access.token`.

Moving `path` alone does not refuse the id: a client given `token` is told
the option moved only because `was` names it.

## Before committing

```bash
cd .sdk && npx voxgig-sdkgen doctor
```

`doctor` expects **1 additive** and exits zero:

- `src/cmp/ts/Examples_ts.ts` — additive, project-owned, not drift.

There is no longer a hand-edited template master to re-apply. This project
used to carry its live-client options as a DELIBERATE edit to
`tm/ts/test/sdk-test-control.json`, because the copy under `ts/test/` was
regenerated on every `npm run generate`. Two changes removed the need:

- the access-token exchange now arrives as a SPEC FACT (`@voxgig/apidef`
  >= 8.1 records it; `@voxgig/sdkgen` >= 4.7 overlays it onto the feature's
  config), so the exchange is not configured by hand at all; and
- `sdk-test-control.json` is now WRITE-ONCE — `generate` leaves an existing
  one alone — so anything a project does put there belongs in
  `ts/test/sdk-test-control.json`, not in the template master.

See `@voxgig/sdkgen`'s `docs/how-to/run-a-live-suite.md`.
