# Elementdemo TypeScript SDK



The TypeScript SDK for the Elementdemo API — a type-safe, entity-oriented client with full async/await support.

The API is exposed as capitalised, semantic **Entities** — e.g.
`client.Element()` — each with a small set of operations (`list`, `load`, `create`, `update`, `remove`)
instead of raw URL paths and query parameters. This keeps the surface
predictable and low-friction for both humans and AI agents.

> Other languages live alongside this one — see
> the [top-level README](../README.md).


## Install
This package is not yet published to npm. Install it from the GitHub
release tag (`vX.Y.Z`, see [Tags](https://github.com/voxgig-sdk/voxgig-elementdemo-sdk/tags)), or from a clone, which carries
the compiled `dist/`:

```bash
git clone https://github.com/voxgig-sdk/voxgig-elementdemo-sdk
npm install ./voxgig-elementdemo-sdk/ts
```


### On Windows

The Makefile's `publish` recipe runs Unix shell commands: on Windows, run
it from Git Bash or WSL. Its other recipes call the toolchain
directly and run from any shell, and each one names the command it runs.

## Set up with a coding agent

To add this SDK to a project with a coding agent, paste this prompt into
the agent in that project:

```text
Add the Periodic Table API SDK for TypeScript to this project.
Install it from the release tag at https://github.com/voxgig-sdk/voxgig-elementdemo-sdk/tags. Its test client is `ElementdemoSDK.test()`.
Write one test that builds the test client, which answers from an
in-memory mock with no network or credentials, calls one entity
operation and checks the result. Entity operations return the entity,
not plain data. Run the test until it passes.
Then show me how to build the live client with my API key.
```


## Tutorial: your first API call

This tutorial walks through creating a client, listing entities, and loading a specific record.

### 1. Create a client

```ts
import { ElementdemoSDK } from '@voxgig-sdk/elementdemo-sdk'

const client = new ElementdemoSDK({
  access: {
    token: process.env.ELEMENTDEMO_APIKEY,
  },
  server: {
    // Required: this API's server URL is templated on these.
    variable: {
      account_id: '<account_id>',
    },
  },
})
```

### 2. List element records

`list()` resolves to an array of Element ENTITIES — every operation
resolves to entities, not raw records. Iterate them directly, and call
`.data()` on one for the record it holds:

```ts
const elementList = await client.Element().list()

for (const element of elementList) {
  console.log(element.data())
}
```

### 3. Load an isotope

Isotope is nested under element, so provide the `element_id`.
`load()` returns the entity and throws on failure; `.data()` reads its record:

```ts
try {
  const isotope = await client.Isotope().load({
    element_id: 'example_element_id',
    id: 'example_id',
  })
  console.log(isotope.data())
} catch (err) {
  console.error('load failed:', err)
}
```

### 4. Create, update, and remove

```ts
// Create — returns the created Element ENTITY (.data() for the record)
const created = await client.Element().create({
  block: 'example_block',
  id: 'example_id',
  mass: 1,
  name: 'example_name',
  number: 1,
  period: 1,
  series_id: 'example_series_id',
  symbol: 'example_symbol',
})

// Update — the id comes off the returned entity's data()
const updated = await client.Element().update({
  id: created.data().id!,
  block: 'example_block',
  discovered: 1,
})

// Remove
await client.Element().remove({
  id: created.data().id!,
})
```


## Error handling

Entity operations reject on failure, so wrap them in `try` / `catch`:

```ts
try {
  const seriesList = await client.Series().list()
  console.log(seriesList.map((item) => item.data()))
} catch (err) {
  console.error('list failed:', err)
}
```

An operation answered `401` or `403` fails with the code
`request_status` and that status. Where the client put no credential on
the request and its `access.token` option is not set, the message ends by saying
so:
`request: 401: Unauthorized: the access.token option is not set`.
With auth switched off, it ends `auth is switched off for this client`
instead. The ending states a fact about the client's options, not about
what reached the server, so a credential added another way, such as
another header, a cookie, a hook or the caller's own transport, does not
change it. A request gets neither ending where the client put a credential
on it, from its options or from a header the call passed, or where it
carries a header the caller set in the `headers` option under the
scheme's own header name.
Nor does a client whose `secrets` feature is active, since the feature
places its credential after the step that decides the ending.

The low-level `direct()` method does **not** throw — it returns the
result envelope. Branch on `ok`; on failure `status` holds the HTTP status
(for error responses) and `err` holds the error:

```ts
const result = await client.direct({
  path: '/element/{element_id}',
  method: 'GET',
  params: { element_id: 'example_id' },
})

if (!result.ok) {
  console.error('request failed:', result.status, result.err)
}
```


## How-to guides

### Make a direct HTTP request

For endpoints not covered by entity methods:

```ts
const result = await client.direct({
  path: '/element/{element_id}',
  method: 'GET',
  params: { element_id: 'example' },
})

if (result.ok) {
  console.log(result.status)  // 200
  console.log(result.data)    // response body
}
```

### Prepare a request without sending it

```ts
const fetchdef = await client.prepare({
  path: '/element/{element_id}',
  method: 'GET',
  params: { element_id: 'example' },
})

// Inspect before sending
console.log(fetchdef.url)
console.log(fetchdef.method)
console.log(fetchdef.headers)
```

### Use test mode

Create a mock client for unit testing — no server required:

```ts
const client = ElementdemoSDK.test()

const seriesList = await client.Series().list()
// seriesList is an array of Series entities, one per mock record
console.log(seriesList.map((series) => series.data()))
```

You can also use the instance method:

```ts
const client = new ElementdemoSDK({ access: { token: '...' }, server: { variable: { account_id: '...' } } })
const testClient = client.tester()
```

### Retain entity state across calls

Entity instances remember their last match and data:

```ts
const entity = client.Series()

// First call runs the operation and stores its result
await entity.list()

// Subsequent calls reuse the stored state
const data = entity.data()
console.log(data.id)
```

### Add custom middleware

Pass features via the `extend` option. A feature is an object with a
`name`, an `init` method, and a method named after each pipeline stage it
hooks. It is installed, and its hooks fire, only while it is active:
`feature.<name>.active` decides, and where the options do not set it, the
object's own `active` flag does:

```ts
const logger = {
  name: 'logger',
  init() {},
  PreRequest(ctx: any) {
    console.log('Requesting:', ctx.spec.method, ctx.spec.path)
  },
  PreResponse(ctx: any) {
    console.log('Status:', ctx.out.request?.status)
  },
}

const client = new ElementdemoSDK({
  access: {
    token: '...',
  },
  server: {
    variable: {
      account_id: '...',
    },
  },
  feature: { logger: { active: true } },
  extend: [logger],
})
```

### Run live tests

Create a `.env.local` file at the project root:

```
ELEMENTDEMO_TEST_LIVE=TRUE
ELEMENTDEMO_APIKEY=<your-key>
ELEMENTDEMO_SERVER_ACCOUNT_ID=<account_id>
```

Each entity's tests also read `ELEMENTDEMO_TEST_<ENTITY>_ENTID`, with the
entity's name in capitals: a JSON object of the ids of existing records, for
the tests that do not create their own.

Then run:

```bash
cd ts && npm test
```

Live entity tests continue independent operations after errors and attempt
supported cleanup. Their final result reports failures and missing prerequisites
after the remaining work completes. The model and test inputs determine which
API operations the generated scenarios cover.


## Reference

### ElementdemoSDK

#### Constructor

```ts
new ElementdemoSDK(options: {
  access?: {
    token?: string
  }
  server: {
    variable: { account_id: string }
  }
  base?: string
  path?: {
    prefix?: string
    suffix?: string
  }
  feature?: Record<string, { active: boolean }>
  extend?: Feature[]
})
```

| Option | Type | Description |
| --- | --- | --- |
| `access.token` | string | The bearer token the client authenticates with. |
| `client.id` | string | The client id an OAuth2 token exchange sends. |
| `client.scope` | string | The scope an OAuth2 token exchange asks for. |
| `client.secret` | string | The client secret an OAuth2 token exchange sends. |
| `refresh` | string | The refresh token an OAuth2 token exchange sends. |
| `auth` | map | How the client sends its credential, set key by key in the rows that follow it. |
| `auth.active` | boolean | Whether the client sends its credential. False sends none, even where one is set. |
| `auth.name` | string | The header, query parameter or cookie that carries the credential. Empty is the name the API declares. |
| `auth.prefix` | string | The scheme word sent before the credential, such as `Bearer`. Empty sends the credential alone. |
| `base` | string | The base URL every request path is joined to. |
| `path.prefix` | string | A path added before every request path. |
| `path.suffix` | string | A path added after every request path. |
| `server.name` | string \| nil | The name of a declared server. A non-empty base URL option wins. |
| `server.variable` | map | **Required.** Values for the variables in the base URL, keyed by variable name. The base URL's variables: `account_id`. |
| `headers` | map | Headers sent with every request, keyed by header name. |
| `params` | map | Default values for path and query parameters, keyed by parameter name. A value given on the call or the entity wins, and an operation never receives a parameter it does not declare. |
| `limit.buffer` | number \| nil | The most bytes a response body read into memory may hold. Unset, the client allows 16 MiB. |
| `system.fetch` | any | A transport function the client sends every request through, in place of its own. |
| `test.active` | boolean | Whether the client is in test mode, answered by the test feature's mock transport. |
| `tls.ca` | string | A PEM certificate authority, trusted in place of the system's. |
| `tls.fingerprint` | string | The SHA-256 fingerprint of the one server certificate to trust. |
| `allow.method` | list | The HTTP methods the client may send. |
| `allow.op` | list | The operations the client may call, each an operation key such as `load` or `<entity>.<op>`. |
| `clean.active` | boolean | Whether the client masks credentials in everything it emits. |
| `clean.hint` | integer | How many trailing characters of a masked value stay visible. |
| `clean.keys` | list | Field names whose values are masked, matched by containment ignoring case, `-` and `_`. |
| `clean.mask` | string | The text that replaces a masked value. |
| `clean.min` | integer | The length of the shortest value the client registers for masking. |
| `clean.values` | list | Further values to mask wherever they appear. |
| `extend` | list \| nil | Feature instances to add to the client, beside those its options switch on. |
| `feature` | map | Settings per feature, keyed by feature name. Each feature lists its own options. |
| `utility` | map | Utilities to use in place of the client's own, keyed by utility name. |

#### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `options()` | `object` | Deep copy of current SDK options. |
| `utility()` | `Utility` | Deep copy of the SDK utility object. |
| `prepare(fetchargs?)` | `Promise<FetchDef>` | Build an HTTP request definition without sending it. |
| `direct(fetchargs?)` | `Promise<DirectResult>` | Build and send an HTTP request. |
| `Element(data?)` | `ElementEntity` | Create an Element entity instance. |
| `Group(data?)` | `GroupEntity` | Create a Group entity instance. |
| `Isotope(data?)` | `IsotopeEntity` | Create an Isotope entity instance. |
| `Series(data?)` | `SeriesEntity` | Create a Series entity instance. |
| `tester(testopts?, sdkopts?)` | `ElementdemoSDK` | Create a test-mode client instance. |

#### Static methods

| Method | Returns | Description |
| --- | --- | --- |
| `ElementdemoSDK.test(testopts?, sdkopts?)` | `ElementdemoSDK` | Create a test-mode client. |

### Entity interface

Each entity has only the operations its model declares; see its section below.

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `load` | `load(reqmatch?, ctrl?): Promise<Entity>` | Load a single entity by match criteria, and return it. |
| `list` | `list(reqmatch?, ctrl?): Promise<Entity[]>` | List entities matching the criteria, one per record. |
| `create` | `create(reqdata?, ctrl?): Promise<Entity>` | Create a new entity, and return it. |
| `update` | `update(reqdata?, ctrl?): Promise<Entity>` | Update an existing entity, and return it. |
| `remove` | `remove(reqmatch?, ctrl?): Promise<Entity>` | Remove an entity, and return it marked as deleted. |
| `data` | `data(data?: Partial<Entity>): Entity` | Get or set entity data. |
| `match` | `match(match?: EntityMatch): EntityMatch` | Get or set entity match criteria. Its type, `<Name>Match`, takes any field of the record and any path parameter of the entity's routes. |
| `make` | `make(): Entity` | Create a new instance with the same options. |
| `client` | `client(): ElementdemoSDK` | Return the parent SDK client. |
| `entopts` | `entopts(): object` | Return a copy of the entity options. |

#### Return values

Entity operations resolve to the entity itself — there is no result
envelope, and an entity's `data()` reads its record:

- `load`, `create` and `update` resolve to a single entity object.
- `list` resolves to an **array** of entity objects (iterate it directly;
  there is no `.data` and no `.ok`).
- `remove` resolves to the entity, marked as deleted.

On a failed request these methods **throw**, so wrap calls in
`try`/`catch` to handle errors. Only `direct()` returns the result
envelope described below.

### DirectResult shape

The `direct()` method returns:

```ts
{
  ok: boolean
  status: number
  headers: object
  data: any
  text?: string
}
```

`text` is the response body as it arrived, before parsing: empty when the
response has no body, and absent when the body is bytes rather than text or
the client is in test mode.
On error, `ok` is `false` and an `err` property contains the error.

### FetchDef shape

The `prepare()` method returns:

```ts
{
  url: string
  method: string
  headers: Record<string, string>
  body?: any
}
```

### Entities

#### Element

| Field | Description |
| --- | --- |
| `block` | Orbital block, one of s, p, d, f. |
| `discovered` | Year of discovery, absent for elements known since antiquity. |
| `group` | Periodic table column, 1 to 18, absent for the f-block. |
| `id` | Element identifier, the lowercase symbol. |
| `mass` | Standard atomic weight in daltons. |
| `name` | Element name. |
| `number` | Atomic number. |
| `period` | Periodic table row, 1 to 7. |
| `phase` | Phase at standard temperature and pressure. |
| `series_id` | Chemical series this element belongs to. |
| `symbol` | Chemical symbol. |

Operations: list, load, create, update, remove.

API path: `/element`

#### Group

| Field | Description |
| --- | --- |
| `cas` | CAS group designation. |
| `id` | Group identifier, g1 to g18. |
| `name` | Trivial name, where one exists. |
| `number` | Group number, 1 to 18. |

Operations: list, load.

API path: `/group`

#### Isotope

| Field | Description |
| --- | --- |
| `abundance` | Natural abundance as a fraction, absent for synthetic isotopes. |
| `element_id` | Parent element identifier. |
| `halflife` | Half-life, absent for stable isotopes. |
| `id` | Isotope identifier, symbol dash mass number. |
| `mass` | Isotopic mass in daltons. |
| `mass_number` | Total protons and neutrons. |
| `mode` | Primary decay mode, absent for stable isotopes. |
| `name` | Isotope name. |
| `product` | Primary decay product isotope, absent for stable isotopes. |
| `stable` | True if the isotope is stable. |

Operations: list, load, create, update, remove.

API path: `/element/{element_id}/isotope`

#### Series

| Field | Description |
| --- | --- |
| `color` | Display color used by the element card renderer. |
| `description` | One-line description of the series. |
| `id` | Series identifier. |
| `name` | Series name. |

Operations: list, load.

API path: `/series`



## Entities


### Element

Create an instance: `const element = client.Element()`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `block` | `string` | Orbital block, one of s, p, d, f. |
| `discovered` | `number` | Year of discovery, absent for elements known since antiquity. |
| `group` | `number` | Periodic table column, 1 to 18, absent for the f-block. |
| `id` | `string` | Element identifier, the lowercase symbol. |
| `mass` | `number` | Standard atomic weight in daltons. |
| `name` | `string` | Element name. |
| `number` | `number` | Atomic number. |
| `period` | `number` | Periodic table row, 1 to 7. |
| `phase` | `string` | Phase at standard temperature and pressure. |
| `series_id` | `string` | Chemical series this element belongs to. |
| `symbol` | `string` | Chemical symbol. |

#### Example: Load

```ts
const element = await client.Element().load({ id: 'element_id' })
```

#### Example: List

```ts
const elementList = await client.Element().list()
```

#### Example: Create

```ts
const element = await client.Element().create({
  block: 'example_block',
  id: 'example_id',
  mass: 1,
  name: 'example_name',
  number: 1,
  period: 1,
  series_id: 'example_series_id',
  symbol: 'example_symbol',
})
```


### Group

Create an instance: `const group = client.Group()`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `cas` | `string` | CAS group designation. |
| `id` | `string` | Group identifier, g1 to g18. |
| `name` | `string` | Trivial name, where one exists. |
| `number` | `number` | Group number, 1 to 18. |

#### Example: Load

```ts
const group = await client.Group().load({ id: 'group_id' })
```

#### Example: List

```ts
const groupList = await client.Group().list()
```


### Isotope

Create an instance: `const isotope = client.Isotope()`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |
| `create(data)` | Create a new entity with the given data. |
| `update(data)` | Update an existing entity. |
| `remove(match)` | Remove the matching entity. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `abundance` | `number` | Natural abundance as a fraction, absent for synthetic isotopes. |
| `element_id` | `string` | Parent element identifier. |
| `halflife` | `string` | Half-life, absent for stable isotopes. |
| `id` | `string` | Isotope identifier, symbol dash mass number. |
| `mass` | `number` | Isotopic mass in daltons. |
| `mass_number` | `number` | Total protons and neutrons. |
| `mode` | `string` | Primary decay mode, absent for stable isotopes. |
| `name` | `string` | Isotope name. |
| `product` | `string` | Primary decay product isotope, absent for stable isotopes. |
| `stable` | `boolean` | True if the isotope is stable. |

#### Example: Load

```ts
const isotope = await client.Isotope().load({ id: 'isotope_id', element_id: 'element_id' })
```

#### Example: List

```ts
const isotopeList = await client.Isotope().list({ element_id: "example" })
```

#### Example: Create

```ts
const isotope = await client.Isotope().create({
  element_id: 'example_element_id',
  id: 'example_id',
  mass: 1,
  mass_number: 1,
  name: 'example_name',
  stable: true,
})
```


### Series

Create an instance: `const series = client.Series()`

#### Operations

| Method | Description |
| --- | --- |
| `list(match)` | List entities matching the criteria. |
| `load(match)` | Load a single entity by match criteria. |

#### Fields

| Field | Type | Description |
| --- | --- | --- |
| `color` | `string` | Display color used by the element card renderer. |
| `description` | `string` | One-line description of the series. |
| `id` | `string` | Series identifier. |
| `name` | `string` | Series name. |

#### Example: Load

```ts
const series = await client.Series().load({ id: 'series_id' })
```

#### Example: List

```ts
const seriesList = await client.Series().list()
```

## Features

This SDK ships 10 optional features.
Each is **inactive until you switch it on**, so an SDK you have not
configured behaves exactly as if none of them existed, with no measurable overhead.

Activate a feature by name in the `feature` client option:

| Feature | What it does |
|---|---|
| [`debug`](#debug) | Debug capture |
| [`elementcard`](#elementcard) | ASCII periodic-table tile for element-shaped results |
| [`idempotency`](#idempotency) | Idempotency |
| [`metrics`](#metrics) | Metrics |
| [`paging`](#paging) | Paging |
| [`ratelimit`](#ratelimit) | Rate limiting |
| [`retry`](#retry) | Retry |
| [`secrets`](#secrets) | Secrets |
| [`test`](#test) | Test transport |
| [`timeout`](#timeout) | Timeout |

Each feature's options are listed below.
A dotted name is a key inside a block, so `param.cursor` is the
`cursor` key of `param`.

> **Order matters for `ratelimit`, `retry`, `secrets`, `timeout`.** These wrap the
> transport, so each one wraps whatever is already installed: the order you
> activate them in IS the nesting order. Activating them as an ordered list
> rather than a map is what fixes that order.

### debug

Debug capture.

| Option | Default |
|---|---|
| `active` | `false` |
| `max` | `100` |
| `redact` | `['authorization', 'cookie', 'set-cookie', 'api-key', 'apikey', 'x-api-key', 'idempotency-key']` |
| `trace` | `false` |

| Option | Type |
|---|---|
| `now` | function |
| `sink` | function |

Set `feature.debug.active` to enable it, then override any of the options above.

### elementcard

ASCII periodic-table tile for element-shaped results.

| Option | Default |
|---|---|
| `active` | `false` |
| `print` | `false` |

Set `feature.elementcard.active` to enable it, then override any of the options above.

### idempotency

Idempotency.

| Option | Default |
|---|---|
| `active` | `false` |
| `header` | `'Idempotency-Key'` |
| `methods` | `['POST', 'PUT', 'PATCH', 'DELETE']` |
| `ops` | `['create', 'update', 'remove']` |

| Option | Type |
|---|---|
| `keygen` | function |

Set `feature.idempotency.active` to enable it, then override any of the options above.

### metrics

Metrics.

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `now` | function |
| `sink` | function |

Set `feature.metrics.active` to enable it, then override any of the options above.

### paging

Paging.

| Option | Default |
|---|---|
| `active` | `false` |
| `next` | `'auto'` |
| `ops` | `['list']` |
| `param.cursor` | `'cursor'` |
| `param.limit` | `'limit'` |
| `param.page` | `'page'` |
| `start` | `1` |
| `variable.after` | `'after'` |
| `variable.first` | `'first'` |

| Option | Type |
|---|---|
| `limit` | number |

Set `feature.paging.active` to enable it, then override any of the options above.

### ratelimit

Rate limiting.

| Option | Default |
|---|---|
| `active` | `false` |
| `rate` | `5` |

| Option | Type |
|---|---|
| `burst` | number |
| `now` | function |
| `sleep` | function |

Set `feature.ratelimit.active` to enable it, then override any of the options above.

`ratelimit` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.

### retry

Retry.

| Option | Default |
|---|---|
| `active` | `false` |
| `count` | `2` |
| `delay.max` | `2000` |
| `delay.min` | `50` |
| `factor` | `2` |
| `statuses` | `[408, 425, 429, 500, 502, 503, 504]` |

| Option | Type |
|---|---|
| `jitter` | boolean |
| `sleep` | function |

Set `feature.retry.active` to enable it, then override any of the options above.

`retry` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.

### secrets

Secrets.

| Option | Default |
|---|---|
| `active` | `false` |
| `cache` | `true` |
| `exchange.active` | `false` |
| `exchange.grant` | `'refresh_token'` |
| `exchange.method` | `'POST'` |
| `exchange.path` | `'auth/token'` |
| `exchange.redirect` | `'refuse'` |
| `exchange.request` | `'refresh_token'` |
| `exchange.response` | `'access_token'` |
| `exchange.retries` | `1` |
| `exchange.statuses` | `[401]` |
| `exchange.url` | `''` |
| `name` | `''` |
| `providers` | `[]` |

Set `feature.secrets.active` to enable it, then override any of the options above.

`secrets` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.

### test

Test transport.

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `binary` | map |
| `entity` | map |
| `net.body` | map |
| `net.error.times` | number |
| `net.fail.status` | number |
| `net.fail.times` | number |
| `net.latency.max` | number |
| `net.latency.min` | number |
| `net.offline` | boolean |
| `net.sleep` | function |

Set `feature.test.active` to enable it, then override any of the options above.

### timeout

Timeout.

| Option | Default |
|---|---|
| `active` | `false` |
| `ms` | `30000` |

| Option | Type |
|---|---|
| `now` | function |
| `timer.clear` | function |
| `timer.set` | function |

Set `feature.timeout.active` to enable it, then override any of the options above.

`timeout` wraps the transport, so its position among the other
transport features decides what it sees. A feature activated later wraps one
activated earlier.


## Advanced

> The sections above cover everyday use. The material below explains the
> SDK's internals — useful when extending it with custom features, but not
> needed for normal use.

### The operation pipeline

Every entity operation follows a six-stage pipeline. Each stage fires a
feature hook before executing:

```
PrePoint → PreSpec → PreRequest → PreResponse → PreResult → PreDone
```

- **PrePoint**: Resolves which API endpoint to call based on the operation name and entity configuration.
- **PreSpec**: Builds the HTTP spec — URL, method, headers, body — from the resolved point and the caller's parameters.
- **PreRequest**: Sends the HTTP request. Features can intercept here to replace the transport.
- **PreResponse**: Parses the raw HTTP response.
- **PreResult**: Extracts the business data from the parsed response.
- **PreDone**: Final stage before returning to the caller. Entity state (match, data) is updated here.

If any stage errors, the pipeline short-circuits and the error surfaces
to the caller — see [Error handling](#error-handling) for how that looks
in this language.

### Features and hooks

Features are the extension mechanism. A feature is an object with a
`name`, an `init` method, and a method named after each pipeline stage
it hooks; each method receives the context. A feature passed in `extend`
is installed, and its hooks fire, only while it is active:
`feature.<name>.active` decides, and where the options do not set it, the
feature's own `active` flag does.

The SDK ships with built-in features:

- **DebugFeature**: Debug capture
- **ElementcardFeature**: ASCII periodic-table tile for element-shaped results
- **IdempotencyFeature**: Idempotency
- **MetricsFeature**: Metrics
- **PagingFeature**: Paging
- **RatelimitFeature**: Rate limiting
- **RetryFeature**: Retry
- **SecretsFeature**: Secrets
- **TestFeature**: Test transport
- **TimeoutFeature**: Timeout

Features are initialized in order. Hooks fire in the order features
were added, so later features can override earlier ones.

### Module structure

```
elementdemo/
├── src/
│   ├── ElementdemoSDK.ts        # Main SDK class
│   ├── entity/             # Entity implementations
│   ├── feature/            # Feature implementations
│   └── utility/            # Utility functions
├── test/                   # Test suites
└── dist/                   # Compiled output
```

Import the SDK from the package root:

```ts
import { ElementdemoSDK } from '@voxgig-sdk/elementdemo-sdk'
```

### Entity state

Entity instances are stateful. After a successful `list`, the entity
stores the returned data and match criteria internally. Subsequent
calls on the same instance can rely on this state.

```ts
const series = client.Series()
await series.list()

// series.data() now returns the series data from the last `list`
// series.match() returns the last match criteria
```

Call `make()` to create a fresh instance with the same configuration
but no stored state.

### Direct vs entity access

The entity interface handles URL construction, parameter placement,
and response parsing automatically. Use it for the operations each
entity declares.

The `direct` method gives full control over the HTTP request. Use it
for non-standard endpoints, bulk operations, or any path not modelled
as an entity. The `prepare` method is useful for debugging — it
shows exactly what `direct` would send.


## Full Reference

See [REFERENCE.md](REFERENCE.md) for complete API reference
documentation including all method signatures, entity field schemas,
and detailed usage examples.
