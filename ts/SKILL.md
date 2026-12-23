---
name: voxgig-elementdemo-sdk-ts
description: "Call the Periodic Table API through its generated SDK for TypeScript: build a client, test offline with the mock client, and use its entities (Element, Group, Isotope, Series). Use when writing or changing code that calls this API."
---

# Elementdemo SDK for TypeScript

The Periodic Table API.

## Set up

- TypeScript: install it from the release tag at https://github.com/voxgig-sdk/voxgig-elementdemo-sdk/tags. The test client is `ElementdemoSDK.test()`.

## Rules

- Every entity operation returns the entity, not plain data: `list`
  returns one entity per record, and the record is read through the
  entity's data accessor.
- The test client answers from an in-memory mock, with no network and no
  credentials, so a first test needs neither.
- The client's direct method sends a request to a route no entity
  covers, and its prepare method builds the request without sending it.

## Entities

### Element

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/element` |
| `load` | GET | `/element/{element_id}` |
| `create` | POST | `/element` |
| `update` | PUT | `/element/{element_id}` |
| `remove` | DELETE | `/element/{element_id}` |

### Group

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/group` |
| `load` | GET | `/group/{group_id}` |

### Isotope

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/element/{element_id}/isotope` |
| `load` | GET | `/element/{element_id}/isotope/{isotope_id}` |
| `create` | POST | `/element/{element_id}/isotope` |
| `update` | PUT | `/element/{element_id}/isotope/{isotope_id}` |
| `remove` | DELETE | `/element/{element_id}/isotope/{isotope_id}` |

### Series

| Operation | Method | Route |
| --- | --- | --- |
| `list` | GET | `/series` |
| `load` | GET | `/series/{series_id}` |

## Reference

README.md and REFERENCE.md beside this file give every signature and example.
