# Elementdemo Python SDK Reference

Complete API reference for the Elementdemo Python SDK.


## ElementdemoSDK

### Constructor

```python
from elementdemo_sdk import ElementdemoSDK

client = ElementdemoSDK(options)
```

Create a new SDK client instance.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `options` | `dict` | SDK configuration options, listed under [Client options](#client-options). |

### Static Methods

#### `ElementdemoSDK.test(testopts=None, sdkopts=None)`

Create a test client with mock features active. Both arguments may be `None`.

```python
client = ElementdemoSDK.test()
```


### Instance Methods

#### `Element(data=None)`

Create a new `ElementEntity` instance. Pass `None` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Group(data=None)`

Create a new `GroupEntity` instance. Pass `None` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Isotope(data=None)`

Create a new `IsotopeEntity` instance. Pass `None` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `Series(data=None)`

Create a new `SeriesEntity` instance. Pass `None` for none.
Its `active` member is an entity option; any other member starts the
entity's match, such as a parent path parameter.

#### `options -> dict`

A property: a deep copy of the current SDK options, made on each read.

#### `get_utility() -> Utility`

Return a copy of the SDK utility object.

#### `direct(fetchargs=None) -> dict`

Make a direct HTTP request to any API endpoint. Returns a result `dict` with `ok`, `status`, `headers`, `data`, and `text` (or `err` on failure). This escape hatch never raises — branch on `result["ok"]`.

**Parameters:**

| Name | Type | Description |
| --- | --- | --- |
| `fetchargs["path"]` | `str` | URL path with optional `{param}` placeholders. |
| `fetchargs["method"]` | `str` | HTTP method (default: `"GET"`). |
| `fetchargs["params"]` | `dict` | Path parameter values. |
| `fetchargs["query"]` | `dict` | Query string parameters. |
| `fetchargs["headers"]` | `dict` | Request headers (merged with defaults). |
| `fetchargs["body"]` | `any` | Request body (dicts are JSON-serialized). |

**Returns:** `result_dict`

#### `prepare(fetchargs=None) -> dict`

Prepare a fetch definition without sending. Returns the `fetchdef` and raises on error.


---

## ElementEntity

```python
element = client.Element()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `block` | `str` | Yes | Orbital block, one of s, p, d, f. |
| `discovered` | `int` | No | Year of discovery, absent for elements known since antiquity. |
| `group` | `int` | No | Periodic table column, 1 to 18, absent for the f-block. |
| `id` | `str` | Yes | Element identifier, the lowercase symbol. |
| `mass` | `float` | Yes | Standard atomic weight in daltons. |
| `name` | `str` | Yes | Element name. |
| `number` | `int` | Yes | Atomic number. |
| `period` | `int` | Yes | Periodic table row, 1 to 7. |
| `phase` | `str` | No | Phase at standard temperature and pressure. |
| `series_id` | `str` | Yes | Chemical series this element belongs to. |
| `symbol` | `str` | Yes | Chemical symbol. |

### Operations

#### `list(reqmatch=None, ctrl=None) -> list[ElementEntity]`

List entities matching the given criteria. The match is optional — call `list()` with no argument to list all records. Returns a list of entities, one per record, and raises on error.

```python
results = client.Element().list()
for element in results:
    print(element.data_get())
```

#### `load(reqmatch, ctrl=None) -> ElementEntity`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get()` reads, and raises on error.

```python
result = client.Element().load({"id": "element_id"})
```

#### `create(reqdata, ctrl=None) -> ElementEntity`

Create a new entity with the given data. Returns the created entity and raises on error.

```python
result = client.Element().create({
    "block": "example_block",  # str
    "id": "example_id",  # str
    "mass": 1,  # float
    "name": "example_name",  # str
    "number": 1,  # int
    "period": 1,  # int
    "series_id": "example_series_id",  # str
    "symbol": "example_symbol",  # str
})
```

#### `update(reqdata, ctrl=None) -> ElementEntity`

Update an existing entity. The data must include the entity `id`. Returns the updated entity and raises on error.

```python
result = client.Element().update({
    "id": "element_id",
    # Fields to update
})
```

#### `remove(reqmatch, ctrl=None) -> ElementEntity`

Remove the entity matching the given criteria. Returns the entity, marked as deleted, and raises on error.

```python
result = client.Element().remove({"id": "element_id"})
```

### Common Methods

#### `data_get() -> dict`

Get the entity data.

#### `data_set(data)`

Set the entity data.

#### `match_get() -> dict`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make() -> Entity`

Create a new `ElementEntity` instance with the same options.

#### `get_name() -> str`

Return the entity name.


---

## GroupEntity

```python
group = client.Group()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `cas` | `str` | Yes | CAS group designation. |
| `id` | `str` | Yes | Group identifier, g1 to g18. |
| `name` | `str` | No | Trivial name, where one exists. |
| `number` | `int` | Yes | Group number, 1 to 18. |

### Operations

#### `list(reqmatch=None, ctrl=None) -> list[GroupEntity]`

List entities matching the given criteria. The match is optional — call `list()` with no argument to list all records. Returns a list of entities, one per record, and raises on error.

```python
results = client.Group().list()
for group in results:
    print(group.data_get())
```

#### `load(reqmatch, ctrl=None) -> GroupEntity`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get()` reads, and raises on error.

```python
result = client.Group().load({"id": "group_id"})
```

### Common Methods

#### `data_get() -> dict`

Get the entity data.

#### `data_set(data)`

Set the entity data.

#### `match_get() -> dict`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make() -> Entity`

Create a new `GroupEntity` instance with the same options.

#### `get_name() -> str`

Return the entity name.


---

## IsotopeEntity

```python
isotope = client.Isotope()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `abundance` | `float` | No | Natural abundance as a fraction, absent for synthetic isotopes. |
| `element_id` | `str` | Yes | Parent element identifier. |
| `halflife` | `str` | No | Half-life, absent for stable isotopes. |
| `id` | `str` | Yes | Isotope identifier, symbol dash mass number. |
| `mass` | `float` | Yes | Isotopic mass in daltons. |
| `mass_number` | `int` | Yes | Total protons and neutrons. |
| `mode` | `str` | No | Primary decay mode, absent for stable isotopes. |
| `name` | `str` | Yes | Isotope name. |
| `product` | `str` | No | Primary decay product isotope, absent for stable isotopes. |
| `stable` | `bool` | Yes | True if the isotope is stable. |

### Operations

#### `list(reqmatch=None, ctrl=None) -> list[IsotopeEntity]`

List entities matching the given criteria. The match must include `element_id`. Returns a list of entities, one per record, and raises on error.

```python
results = client.Isotope().list({"element_id": "example"})
for isotope in results:
    print(isotope.data_get())
```

#### `load(reqmatch, ctrl=None) -> IsotopeEntity`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get()` reads, and raises on error.

```python
result = client.Isotope().load({"id": "isotope_id", "element_id": "element_id"})
```

#### `create(reqdata, ctrl=None) -> IsotopeEntity`

Create a new entity with the given data. Returns the created entity and raises on error.

```python
result = client.Isotope().create({
    "element_id": "example_element_id",  # str
    "id": "example_id",  # str
    "mass": 1,  # float
    "mass_number": 1,  # int
    "name": "example_name",  # str
    "stable": True,  # bool
})
```

#### `update(reqdata, ctrl=None) -> IsotopeEntity`

Update an existing entity. The data must include the entity `id`. Returns the updated entity and raises on error.

```python
result = client.Isotope().update({
    "id": "isotope_id",
    "element_id": "element_id",
    # Fields to update
})
```

#### `remove(reqmatch, ctrl=None) -> IsotopeEntity`

Remove the entity matching the given criteria. Returns the entity, marked as deleted, and raises on error.

```python
result = client.Isotope().remove({"id": "isotope_id", "element_id": "element_id"})
```

### Common Methods

#### `data_get() -> dict`

Get the entity data.

#### `data_set(data)`

Set the entity data.

#### `match_get() -> dict`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make() -> Entity`

Create a new `IsotopeEntity` instance with the same options.

#### `get_name() -> str`

Return the entity name.


---

## SeriesEntity

```python
series = client.Series()
```

### Fields

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `color` | `str` | Yes | Display color used by the element card renderer. |
| `description` | `str` | Yes | One-line description of the series. |
| `id` | `str` | Yes | Series identifier. |
| `name` | `str` | Yes | Series name. |

### Operations

#### `list(reqmatch=None, ctrl=None) -> list[SeriesEntity]`

List entities matching the given criteria. The match is optional — call `list()` with no argument to list all records. Returns a list of entities, one per record, and raises on error.

```python
results = client.Series().list()
for series in results:
    print(series.data_get())
```

#### `load(reqmatch, ctrl=None) -> SeriesEntity`

Load a single entity matching the given criteria. Returns the entity, whose record `data_get()` reads, and raises on error.

```python
result = client.Series().load({"id": "series_id"})
```

### Common Methods

#### `data_get() -> dict`

Get the entity data.

#### `data_set(data)`

Set the entity data.

#### `match_get() -> dict`

Get the entity match criteria.

#### `match_set(match)`

Set the entity match criteria.

#### `make() -> Entity`

Create a new `SeriesEntity` instance with the same options.

#### `get_name() -> str`

Return the entity name.


---

## Client options

A client takes these options when it is created. Where you leave one out, it
starts from the default shown: the SDK's own configuration where it sets one,
else the option schema's. The rows run by concern, from the credential to the
code a caller supplies, and by name within each.
A dotted name is a key inside a block, so `access.token` is the
`token` key of `access`.
A credential's default is never printed.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `access.token` | string | none | The bearer token the client authenticates with. |
| `client.id` | string | none | The client id an OAuth2 token exchange sends. |
| `client.scope` | string | `''` | The scope an OAuth2 token exchange asks for. |
| `client.secret` | string | none | The client secret an OAuth2 token exchange sends. |
| `refresh` | string | none | The refresh token an OAuth2 token exchange sends. |
| `auth` | map | `{active: true, name: '', prefix: 'Bearer', scheme: ''}` | How the client sends its credential, set key by key in the rows that follow it. |
| `auth.active` | boolean | `true` | Whether the client sends its credential. False sends none, even where one is set. |
| `auth.name` | string | `''` | The header, query parameter or cookie that carries the credential. Empty is the name the API declares. |
| `auth.prefix` | string | `'Bearer'` | The scheme word sent before the credential, such as `Bearer`. Empty sends the credential alone. |
| `base` | string | `'http://localhost:8902/api/{account_id}'` | The base URL every request path is joined to. |
| `path.prefix` | string | `''` | A path added before every request path. |
| `path.suffix` | string | `''` | A path added after every request path. |
| `server.name` | string \| nil | none | The name of a declared server. A non-empty base URL option wins. |
| `server.variable` | map | `{account_id: ''}` | **Required.** Values for the variables in the base URL, keyed by variable name. The base URL's variables: `account_id`. |
| `headers` | map | `{content-type: 'application/json'}` | Headers sent with every request, keyed by header name. |
| `params` | map | none | Default values for path and query parameters, keyed by parameter name. A value given on the call or the entity wins, and an operation never receives a parameter it does not declare. |
| `limit.buffer` | number \| nil | none | The most bytes a response body read into memory may hold. Unset, the client allows 16 MiB. |
| `system.fetch` | any | none | A transport function the client sends every request through, in place of its own. |
| `test.active` | boolean | `false` | Whether the client is in test mode, answered by the test feature's mock transport. |
| `tls.ca` | string | `''` | A PEM certificate authority, trusted in place of the system's. |
| `tls.fingerprint` | string | `''` | The SHA-256 fingerprint of the one server certificate to trust. |
| `allow.method` | list | `['GET', 'PUT', 'POST', 'PATCH', 'DELETE', 'OPTIONS']` | The HTTP methods the client may send. |
| `allow.op` | list | `['create', 'update', 'patch', 'load', 'list', 'remove', 'command', 'direct', 'graphql']` | The operations the client may call, each an operation key such as `load` or `<entity>.<op>`. |
| `clean.active` | boolean | `true` | Whether the client masks credentials in everything it emits. |
| `clean.hint` | integer | `0` | How many trailing characters of a masked value stay visible. |
| `clean.keys` | list | `['key', 'secret', 'token', 'refresh', 'password', 'passwd', 'authorization', 'cookie', 'credential', 'signature']` | Field names whose values are masked, matched by containment ignoring case, `-` and `_`. |
| `clean.mask` | string | `'[redacted]'` | The text that replaces a masked value. |
| `clean.min` | integer | `4` | The length of the shortest value the client registers for masking. |
| `clean.values` | list | `[]` | Further values to mask wherever they appear. |
| `extend` | list \| nil | none | Feature instances to add to the client, beside those its options switch on. |
| `feature` | map | none | Settings per feature, keyed by feature name. Each feature lists its own options. |
| `utility` | map | none | Utilities to use in place of the client's own, keyed by utility name. |


---

## Features

| Feature | Version | Description |
| --- | --- | --- |
| `debug` | 0.0.1 | Debug capture |
| `elementcard` | 0.1.0 | ASCII periodic-table tile for element-shaped results |
| `idempotency` | 0.0.1 | Idempotency |
| `metrics` | 0.0.1 | Metrics |
| `paging` | 0.0.1 | Paging |
| `ratelimit` | 0.0.1 | Rate limiting |
| `retry` | 0.0.1 | Retry |
| `secrets` | 0.1.0 | Secrets |
| `test` | 0.0.1 | Test transport |
| `timeout` | 0.0.1 | Timeout |


Features are activated via the `feature` option:

```python
client = ElementdemoSDK({
    "feature": {
        "debug": {"active": True},
        "elementcard": {"active": True},
        "idempotency": {"active": True},
        "metrics": {"active": True},
        "paging": {"active": True},
        "ratelimit": {"active": True},
        "retry": {"active": True},
        "secrets": {"active": True},
        "test": {"active": True},
        "timeout": {"active": True},
    },
})
```


### Configuring features

Each feature is inactive until switched on, and an SDK with no feature
configured does no feature work at all.
Every option below keeps its default unless you name it.
A dotted name is a key inside a block, so `param.cursor` is the
`cursor` key of `param`.

The array form of `feature` is significant: several features wrap the
transport, and the order you list them in is the order they nest.

#### Ordering

`ratelimit`, `retry`, `secrets`, `timeout` wrap the transport. Each
wraps whatever is already installed, so **activation order is nesting order**:
a feature activated later sits OUTSIDE one activated earlier, and sees the call
first.

That decides behaviour, not just sequence: a feature that short-circuits the
call stops every feature nested inside it from
ever seeing that call.

`debug`, `elementcard`, `idempotency`, `metrics`, `paging` attach to pipeline hooks
rather than the transport, so their order does not affect what they observe.

#### `debug`

Debug capture.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.debug.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `elementcard`

ASCII periodic-table tile for element-shaped results.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `print` | `false` |

**Usage**

Set `feature.elementcard.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `idempotency`

Idempotency.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `header` | `'Idempotency-Key'` |
| `methods` | `['POST', 'PUT', 'PATCH', 'DELETE']` |
| `ops` | `['create', 'update', 'remove']` |

| Option | Type |
|---|---|
| `keygen` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.idempotency.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `metrics`

Metrics.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |

| Option | Type |
|---|---|
| `now` | function |
| `sink` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.metrics.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `paging`

Paging.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.paging.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Attaches to pipeline hooks, not the transport, so activation order does
  not change what it observes.
- Inactive by default: leaving it out costs nothing at runtime.

#### `ratelimit`

Rate limiting.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `rate` | `5` |

| Option | Type |
|---|---|
| `burst` | number |
| `now` | function |
| `sleep` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.ratelimit.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Inactive by default: leaving it out costs nothing at runtime.

#### `retry`

Retry.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.retry.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Inactive by default: leaving it out costs nothing at runtime.

#### `secrets`

Secrets.

**Configuration**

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

**Usage**

Set `feature.secrets.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Also attaches to pipeline hooks.
- Inactive by default: leaving it out costs nothing at runtime.

#### `test`

Test transport.

**Configuration**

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

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.test.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Installs the BASE transport that the wrapping features wrap, so it must be
  activated before them.
- Also attaches to pipeline hooks.
- Inactive by default: leaving it out costs nothing at runtime.

#### `timeout`

Timeout.

**Configuration**

| Option | Default |
|---|---|
| `active` | `false` |
| `ms` | `30000` |

| Option | Type |
|---|---|
| `now` | function |
| `timer.clear` | function |
| `timer.set` | function |

These take no default: the feature behaves one way when you supply them and
another when you do not.

**Usage**

Set `feature.timeout.active` to true in the client options, and override any option above in the same entry. Every option keeps
its default unless you name it.

**Considerations**

- Wraps the transport: its place in the activation order decides what it
  sees. See [Ordering](#ordering) above.
- Inactive by default: leaving it out costs nothing at runtime.

