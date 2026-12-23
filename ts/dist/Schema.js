"use strict";
// Elementdemo TypeScript SDK: generated schemas. Do not edit.
//
// Generated from the model: `main.kit.optspec` and each feature's
// `config.options` for OPTSPEC; the option records for OPTION; entity
// `fields{}.type` for ENTITYSPEC.
Object.defineProperty(exports, "__esModule", { value: true });
exports.OPTION = exports.ENTITYSPEC = exports.OPTSPEC = void 0;
const OPTSPEC = {
    "access": {
        "token": ""
    },
    "allow": {
        "method": [
            "`$CHILD`",
            "`$STRING`"
        ],
        "op": [
            "`$CHILD`",
            "`$STRING`"
        ]
    },
    "auth": {
        "active": true,
        "name": "",
        "prefix": "",
        "scheme": ""
    },
    "base": "http://localhost:8000",
    "clean": {
        "active": true,
        "hint": "`$INTEGER`",
        "keys": [
            "`$CHILD`",
            "`$STRING`"
        ],
        "mask": "[redacted]",
        "min": "`$INTEGER`",
        "values": [
            "`$CHILD`",
            "`$STRING`"
        ]
    },
    "client": {
        "id": "",
        "scope": "",
        "secret": ""
    },
    "extend": [
        "`$NOF`",
        {
            "min": 1
        },
        "`$LIST`",
        "`$NIL`"
    ],
    "headers": {
        "`$CHILD`": "`$STRING`"
    },
    "limit": {
        "buffer": [
            "`$NOF`",
            {
                "min": 1
            },
            "`$NUMBER`",
            "`$NIL`"
        ]
    },
    "params": {
        "`$CHILD`": [
            "`$NOF`",
            {
                "min": 1
            },
            "`$STRING`",
            "`$NUMBER`"
        ]
    },
    "path": {
        "prefix": "",
        "suffix": ""
    },
    "refresh": "",
    "server": {
        "name": [
            "`$NOF`",
            {
                "min": 1
            },
            "`$STRING`",
            "`$NIL`"
        ],
        "variable": {
            "`$CHILD`": ""
        }
    },
    "system": {
        "fetch": "`$ANY`",
        "nonce": [
            "`$NOF`",
            {
                "min": 1
            },
            "`$STRING`",
            "`$NIL`"
        ],
        "now": [
            "`$NOF`",
            {
                "min": 1
            },
            "`$NUMBER`",
            "`$NIL`"
        ]
    },
    "test": {
        "active": false
    },
    "tls": {
        "ca": "",
        "fingerprint": ""
    },
    "utility": {},
    "feature": {
        "`$CHILD`": {
            "`$OPEN`": true,
            "active": [
                "`$NOF`",
                {
                    "min": 1
                },
                "`$BOOLEAN`",
                "`$NIL`"
            ]
        },
        "debug": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "max": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "redact": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$LIST`",
                    "`$NIL`"
                ],
                "trace": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "now": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ],
                "sink": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "elementcard": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "print": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "idempotency": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "header": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$STRING`",
                    [
                        "`$EXACT`",
                        ""
                    ],
                    "`$NIL`"
                ],
                "methods": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$LIST`",
                    "`$NIL`"
                ],
                "ops": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$LIST`",
                    "`$NIL`"
                ],
                "keygen": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "metrics": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "now": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ],
                "sink": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "paging": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "variable": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    {
                        "after": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "first": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ]
                    },
                    "`$NIL`"
                ],
                "param": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    {
                        "cursor": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "limit": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "page": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ]
                    },
                    "`$NIL`"
                ],
                "next": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$STRING`",
                    [
                        "`$EXACT`",
                        ""
                    ],
                    "`$NIL`"
                ],
                "ops": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$LIST`",
                    "`$NIL`"
                ],
                "start": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "limit": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "ratelimit": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "rate": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "burst": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "now": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ],
                "sleep": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "retry": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "factor": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "delay": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    {
                        "max": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$NUMBER`",
                            "`$NIL`"
                        ],
                        "min": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$NUMBER`",
                            "`$NIL`"
                        ]
                    },
                    "`$NIL`"
                ],
                "count": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "statuses": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$LIST`",
                    "`$NIL`"
                ],
                "jitter": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "sleep": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "secrets": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "cache": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "exchange": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    {
                        "active": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$BOOLEAN`",
                            "`$NIL`"
                        ],
                        "grant": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "method": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "path": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "redirect": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "request": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "response": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$STRING`",
                            [
                                "`$EXACT`",
                                ""
                            ],
                            "`$NIL`"
                        ],
                        "retries": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$NUMBER`",
                            "`$NIL`"
                        ],
                        "statuses": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$LIST`",
                            "`$NIL`"
                        ],
                        "url": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            [
                                "`$EXACT`",
                                ""
                            ],
                            [
                                "`$LIKE`",
                                "^[Hh][Tt][Tt][Pp][Ss]?://[^/?#]"
                            ],
                            "`$NIL`",
                            "`$NIL`"
                        ]
                    },
                    "`$NIL`"
                ],
                "name": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$STRING`",
                    [
                        "`$EXACT`",
                        ""
                    ],
                    "`$NIL`"
                ],
                "providers": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$LIST`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "test": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "binary": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$MAP`",
                    "`$NIL`"
                ],
                "entity": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$MAP`",
                    "`$NIL`"
                ],
                "net": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    {
                        "body": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$MAP`",
                            "`$NIL`"
                        ],
                        "error": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            {
                                "times": [
                                    "`$NOF`",
                                    {
                                        "min": 1
                                    },
                                    "`$NUMBER`",
                                    "`$NIL`"
                                ]
                            },
                            "`$NIL`"
                        ],
                        "fail": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            {
                                "status": [
                                    "`$NOF`",
                                    {
                                        "min": 1
                                    },
                                    "`$NUMBER`",
                                    "`$NIL`"
                                ],
                                "times": [
                                    "`$NOF`",
                                    {
                                        "min": 1
                                    },
                                    "`$NUMBER`",
                                    "`$NIL`"
                                ]
                            },
                            "`$NIL`"
                        ],
                        "latency": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            {
                                "max": [
                                    "`$NOF`",
                                    {
                                        "min": 1
                                    },
                                    "`$NUMBER`",
                                    "`$NIL`"
                                ],
                                "min": [
                                    "`$NOF`",
                                    {
                                        "min": 1
                                    },
                                    "`$NUMBER`",
                                    "`$NIL`"
                                ]
                            },
                            "`$NIL`"
                        ],
                        "offline": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$BOOLEAN`",
                            "`$NIL`"
                        ],
                        "sleep": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$FUNCTION`",
                            "`$NIL`"
                        ]
                    },
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ],
        "timeout": [
            "`$NOF`",
            {
                "min": 1
            },
            {
                "active": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$BOOLEAN`",
                    "`$NIL`"
                ],
                "ms": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$NUMBER`",
                    "`$NIL`"
                ],
                "timer": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    {
                        "clear": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$FUNCTION`",
                            "`$NIL`"
                        ],
                        "set": [
                            "`$NOF`",
                            {
                                "min": 1
                            },
                            "`$FUNCTION`",
                            "`$NIL`"
                        ]
                    },
                    "`$NIL`"
                ],
                "now": [
                    "`$NOF`",
                    {
                        "min": 1
                    },
                    "`$FUNCTION`",
                    "`$NIL`"
                ]
            },
            "`$NIL`"
        ]
    }
};
exports.OPTSPEC = OPTSPEC;
const ENTITYSPEC = {};
exports.ENTITYSPEC = ENTITYSPEC;
// Each option by id: its slot in the table make-options builds, the path a
// caller sets it at, the earlier paths a caller is refused at, and its flags.
const OPTION = {
    "allow.method": { "slot": 0, "path": "allow.method", "was": [], "active": true, "required": false, "secret": false, "default": ["GET", "PUT", "POST", "PATCH", "DELETE", "OPTIONS"], "earlier": { "at": "allow.method", "from": "string", "code": "option_retyped", "text": "is a list now: pass ['GET', 'POST'] in place of 'GET,POST'" } },
    "allow.op": { "slot": 1, "path": "allow.op", "was": [], "active": true, "required": false, "secret": false, "default": ["create", "update", "patch", "load", "list", "remove", "command", "direct", "graphql"], "earlier": { "at": "allow.op", "from": "string", "code": "option_retyped", "text": "is a list now: pass ['load', 'list'] in place of 'load,list'" } },
    "apikey": { "slot": 2, "path": "apikey", "was": [], "active": false, "required": false, "secret": true, "unused": "this API's credential is set with the access.token option", "default": "" },
    "auth": { "slot": 3, "path": "auth", "was": [], "active": true, "required": false, "secret": false, "earlier": { "at": "auth", "from": "null", "code": "option_retyped", "text": "is a map now: pass { active: false } in place of null" } },
    "auth.active": { "slot": 4, "path": "auth.active", "was": [], "active": true, "required": false, "secret": false },
    "auth.basic": { "slot": 5, "path": "auth.basic", "was": [], "active": false, "required": false, "secret": false, "retired": "the API definition decides whether a scheme is HTTP Basic", "default": false },
    "auth.in": { "slot": 6, "path": "auth.in", "was": [], "active": false, "required": false, "secret": false, "retired": "the API definition decides where the credential is sent", "default": "" },
    "auth.name": { "slot": 7, "path": "auth.name", "was": [], "active": true, "required": false, "secret": false },
    "auth.prefix": { "slot": 8, "path": "auth.prefix", "was": [], "active": true, "required": false, "secret": false },
    "auth.scheme": { "slot": 9, "path": "auth.scheme", "was": [], "active": true, "required": false, "secret": false },
    "base": { "slot": 10, "path": "base", "was": [], "active": true, "required": false, "secret": false },
    "clean.active": { "slot": 11, "path": "clean.active", "was": [], "active": true, "required": false, "secret": false },
    "clean.hint": { "slot": 12, "path": "clean.hint", "was": [], "active": true, "required": false, "secret": false, "default": 0, "earlier": { "at": "clean.hint", "from": "string", "code": "option_retyped", "text": "is an integer now: pass 2 in place of '2'" } },
    "clean.keys": { "slot": 13, "path": "clean.keys", "was": [], "active": true, "required": false, "secret": false, "default": ["key", "secret", "token", "refresh", "password", "passwd", "authorization", "cookie", "credential", "signature"], "earlier": { "at": "clean.keys", "from": "string", "code": "option_retyped", "text": "is a list now: pass ['key', 'secret'] in place of 'key,secret'" } },
    "clean.mask": { "slot": 14, "path": "clean.mask", "was": [], "active": true, "required": false, "secret": false },
    "clean.min": { "slot": 15, "path": "clean.min", "was": [], "active": true, "required": false, "secret": false, "default": 4, "earlier": { "at": "clean.min", "from": "string", "code": "option_retyped", "text": "is an integer now: pass 4 in place of '4'" } },
    "clean.values": { "slot": 16, "path": "clean.values", "was": [], "active": true, "required": false, "secret": false, "default": [], "earlier": { "at": "clean.values", "from": "string", "code": "option_retyped", "text": "is a list now: pass ['one', 'two'] in place of 'one,two'" } },
    "client.id": { "slot": 17, "path": "client.id", "was": ["feature.secrets.exchange.clientid"], "active": true, "required": false, "secret": true, "feature": "secrets", "key": "exchange.clientid" },
    "client.scope": { "slot": 18, "path": "client.scope", "was": ["feature.secrets.exchange.scope"], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.scope" },
    "client.secret": { "slot": 19, "path": "client.secret", "was": ["feature.secrets.exchange.clientsecret"], "active": true, "required": false, "secret": true, "feature": "secrets", "key": "exchange.clientsecret" },
    "entity": { "slot": 20, "path": "entity", "was": [], "active": false, "required": false, "secret": false, "retired": "no client reads it" },
    "extend": { "slot": 21, "path": "extend", "was": [], "active": true, "required": false, "secret": false },
    "feature": { "slot": 22, "path": "feature", "was": [], "active": true, "required": false, "secret": false },
    "feature.debug.active": { "slot": 23, "path": "feature.debug.active", "was": [], "active": true, "required": false, "secret": false, "feature": "debug", "key": "active" },
    "feature.debug.max": { "slot": 24, "path": "feature.debug.max", "was": [], "active": true, "required": false, "secret": false, "feature": "debug", "key": "max" },
    "feature.debug.now": { "slot": 25, "path": "feature.debug.now", "was": [], "active": true, "required": false, "secret": false, "feature": "debug", "key": "now" },
    "feature.debug.redact": { "slot": 26, "path": "feature.debug.redact", "was": [], "active": true, "required": false, "secret": false, "feature": "debug", "key": "redact" },
    "feature.debug.sink": { "slot": 27, "path": "feature.debug.sink", "was": ["feature.debug.onEntry"], "active": true, "required": false, "secret": false, "feature": "debug", "key": "onEntry" },
    "feature.debug.trace": { "slot": 28, "path": "feature.debug.trace", "was": [], "active": true, "required": false, "secret": false, "feature": "debug", "key": "trace" },
    "feature.elementcard.active": { "slot": 29, "path": "feature.elementcard.active", "was": [], "active": true, "required": false, "secret": false, "feature": "elementcard", "key": "active" },
    "feature.elementcard.print": { "slot": 30, "path": "feature.elementcard.print", "was": [], "active": true, "required": false, "secret": false, "feature": "elementcard", "key": "print" },
    "feature.idempotency.active": { "slot": 31, "path": "feature.idempotency.active", "was": [], "active": true, "required": false, "secret": false, "feature": "idempotency", "key": "active" },
    "feature.idempotency.header": { "slot": 32, "path": "feature.idempotency.header", "was": [], "active": true, "required": false, "secret": false, "feature": "idempotency", "key": "header" },
    "feature.idempotency.keygen": { "slot": 33, "path": "feature.idempotency.keygen", "was": [], "active": true, "required": false, "secret": false, "feature": "idempotency", "key": "keygen" },
    "feature.idempotency.methods": { "slot": 34, "path": "feature.idempotency.methods", "was": [], "active": true, "required": false, "secret": false, "feature": "idempotency", "key": "methods" },
    "feature.idempotency.ops": { "slot": 35, "path": "feature.idempotency.ops", "was": [], "active": true, "required": false, "secret": false, "feature": "idempotency", "key": "ops" },
    "feature.metrics.active": { "slot": 36, "path": "feature.metrics.active", "was": [], "active": true, "required": false, "secret": false, "feature": "metrics", "key": "active" },
    "feature.metrics.now": { "slot": 37, "path": "feature.metrics.now", "was": [], "active": true, "required": false, "secret": false, "feature": "metrics", "key": "now" },
    "feature.metrics.sink": { "slot": 38, "path": "feature.metrics.sink", "was": [], "active": true, "required": false, "secret": false, "feature": "metrics", "key": "sink" },
    "feature.paging.active": { "slot": 39, "path": "feature.paging.active", "was": [], "active": true, "required": false, "secret": false, "feature": "paging", "key": "active" },
    "feature.paging.limit": { "slot": 40, "path": "feature.paging.limit", "was": [], "active": true, "required": false, "secret": false, "feature": "paging", "key": "limit" },
    "feature.paging.next": { "slot": 41, "path": "feature.paging.next", "was": [], "active": true, "required": false, "secret": false, "feature": "paging", "key": "next" },
    "feature.paging.ops": { "slot": 42, "path": "feature.paging.ops", "was": [], "active": true, "required": false, "secret": false, "feature": "paging", "key": "ops" },
    "feature.paging.param.cursor": { "slot": 43, "path": "feature.paging.param.cursor", "was": ["feature.paging.cursorParam"], "active": true, "required": false, "secret": false, "feature": "paging", "key": "cursorParam" },
    "feature.paging.param.limit": { "slot": 44, "path": "feature.paging.param.limit", "was": ["feature.paging.limitParam"], "active": true, "required": false, "secret": false, "feature": "paging", "key": "limitParam" },
    "feature.paging.param.page": { "slot": 45, "path": "feature.paging.param.page", "was": ["feature.paging.pageParam"], "active": true, "required": false, "secret": false, "feature": "paging", "key": "pageParam" },
    "feature.paging.start": { "slot": 46, "path": "feature.paging.start", "was": ["feature.paging.startPage"], "active": true, "required": false, "secret": false, "feature": "paging", "key": "startPage" },
    "feature.paging.variable.after": { "slot": 47, "path": "feature.paging.variable.after", "was": ["feature.paging.afterVar"], "active": true, "required": false, "secret": false, "feature": "paging", "key": "afterVar" },
    "feature.paging.variable.first": { "slot": 48, "path": "feature.paging.variable.first", "was": ["feature.paging.firstVar"], "active": true, "required": false, "secret": false, "feature": "paging", "key": "firstVar" },
    "feature.ratelimit.active": { "slot": 49, "path": "feature.ratelimit.active", "was": [], "active": true, "required": false, "secret": false, "feature": "ratelimit", "key": "active" },
    "feature.ratelimit.burst": { "slot": 50, "path": "feature.ratelimit.burst", "was": [], "active": true, "required": false, "secret": false, "feature": "ratelimit", "key": "burst" },
    "feature.ratelimit.now": { "slot": 51, "path": "feature.ratelimit.now", "was": [], "active": true, "required": false, "secret": false, "feature": "ratelimit", "key": "now" },
    "feature.ratelimit.rate": { "slot": 52, "path": "feature.ratelimit.rate", "was": [], "active": true, "required": false, "secret": false, "feature": "ratelimit", "key": "rate" },
    "feature.ratelimit.sleep": { "slot": 53, "path": "feature.ratelimit.sleep", "was": [], "active": true, "required": false, "secret": false, "feature": "ratelimit", "key": "sleep" },
    "feature.retry.active": { "slot": 54, "path": "feature.retry.active", "was": [], "active": true, "required": false, "secret": false, "feature": "retry", "key": "active" },
    "feature.retry.count": { "slot": 55, "path": "feature.retry.count", "was": ["feature.retry.retries"], "active": true, "required": false, "secret": false, "feature": "retry", "key": "retries" },
    "feature.retry.delay.max": { "slot": 56, "path": "feature.retry.delay.max", "was": ["feature.retry.maxDelay"], "active": true, "required": false, "secret": false, "feature": "retry", "key": "maxDelay" },
    "feature.retry.delay.min": { "slot": 57, "path": "feature.retry.delay.min", "was": ["feature.retry.minDelay"], "active": true, "required": false, "secret": false, "feature": "retry", "key": "minDelay" },
    "feature.retry.factor": { "slot": 58, "path": "feature.retry.factor", "was": [], "active": true, "required": false, "secret": false, "feature": "retry", "key": "factor" },
    "feature.retry.jitter": { "slot": 59, "path": "feature.retry.jitter", "was": [], "active": true, "required": false, "secret": false, "feature": "retry", "key": "jitter" },
    "feature.retry.sleep": { "slot": 60, "path": "feature.retry.sleep", "was": [], "active": true, "required": false, "secret": false, "feature": "retry", "key": "sleep" },
    "feature.retry.statuses": { "slot": 61, "path": "feature.retry.statuses", "was": [], "active": true, "required": false, "secret": false, "feature": "retry", "key": "statuses" },
    "feature.secrets.active": { "slot": 62, "path": "feature.secrets.active", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "active" },
    "feature.secrets.cache": { "slot": 63, "path": "feature.secrets.cache", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "cache" },
    "feature.secrets.exchange.active": { "slot": 64, "path": "feature.secrets.exchange.active", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.active" },
    "feature.secrets.exchange.grant": { "slot": 65, "path": "feature.secrets.exchange.grant", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.grant" },
    "feature.secrets.exchange.method": { "slot": 66, "path": "feature.secrets.exchange.method", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.method" },
    "feature.secrets.exchange.path": { "slot": 67, "path": "feature.secrets.exchange.path", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.path" },
    "feature.secrets.exchange.redirect": { "slot": 68, "path": "feature.secrets.exchange.redirect", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.redirect" },
    "feature.secrets.exchange.request": { "slot": 69, "path": "feature.secrets.exchange.request", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.request" },
    "feature.secrets.exchange.response": { "slot": 70, "path": "feature.secrets.exchange.response", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.response" },
    "feature.secrets.exchange.retries": { "slot": 71, "path": "feature.secrets.exchange.retries", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.retries" },
    "feature.secrets.exchange.statuses": { "slot": 72, "path": "feature.secrets.exchange.statuses", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.statuses" },
    "feature.secrets.exchange.url": { "slot": 73, "path": "feature.secrets.exchange.url", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "exchange.url" },
    "feature.secrets.name": { "slot": 74, "path": "feature.secrets.name", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "name" },
    "feature.secrets.providers": { "slot": 75, "path": "feature.secrets.providers", "was": [], "active": true, "required": false, "secret": false, "feature": "secrets", "key": "providers" },
    "feature.test.active": { "slot": 76, "path": "feature.test.active", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "active" },
    "feature.test.binary": { "slot": 77, "path": "feature.test.binary", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "binary" },
    "feature.test.entity": { "slot": 78, "path": "feature.test.entity", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "entity" },
    "feature.test.net.body": { "slot": 79, "path": "feature.test.net.body", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.body" },
    "feature.test.net.error.times": { "slot": 80, "path": "feature.test.net.error.times", "was": ["feature.test.net.errorTimes"], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.errorTimes" },
    "feature.test.net.fail.status": { "slot": 81, "path": "feature.test.net.fail.status", "was": ["feature.test.net.failStatus"], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.failStatus" },
    "feature.test.net.fail.times": { "slot": 82, "path": "feature.test.net.fail.times", "was": ["feature.test.net.failTimes"], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.failTimes" },
    "feature.test.net.latency.max": { "slot": 83, "path": "feature.test.net.latency.max", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.latency.max" },
    "feature.test.net.latency.min": { "slot": 84, "path": "feature.test.net.latency.min", "was": [], "active": true, "required": false, "secret": false, "earlier": { "at": "feature.test.net.latency", "from": "number", "code": "option_retyped", "text": "is a map now: pass { min: 20, max: 20 } in place of 20" }, "feature": "test", "key": "net.latency.min" },
    "feature.test.net.offline": { "slot": 85, "path": "feature.test.net.offline", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.offline" },
    "feature.test.net.sleep": { "slot": 86, "path": "feature.test.net.sleep", "was": [], "active": true, "required": false, "secret": false, "feature": "test", "key": "net.sleep" },
    "feature.timeout.active": { "slot": 87, "path": "feature.timeout.active", "was": [], "active": true, "required": false, "secret": false, "feature": "timeout", "key": "active" },
    "feature.timeout.ms": { "slot": 88, "path": "feature.timeout.ms", "was": [], "active": true, "required": false, "secret": false, "feature": "timeout", "key": "ms" },
    "feature.timeout.now": { "slot": 89, "path": "feature.timeout.now", "was": [], "active": true, "required": false, "secret": false, "feature": "timeout", "key": "now" },
    "feature.timeout.timer.clear": { "slot": 90, "path": "feature.timeout.timer.clear", "was": ["feature.timeout.clearTimer"], "active": true, "required": false, "secret": false, "feature": "timeout", "key": "clearTimer" },
    "feature.timeout.timer.set": { "slot": 91, "path": "feature.timeout.timer.set", "was": ["feature.timeout.setTimer"], "active": true, "required": false, "secret": false, "feature": "timeout", "key": "setTimer" },
    "headers": { "slot": 92, "path": "headers", "was": [], "active": true, "required": false, "secret": false },
    "key.id": { "slot": 93, "path": "key.id", "was": ["apikey"], "active": false, "required": false, "secret": true, "unused": "this API's credential is set with the access.token option", "default": "" },
    "key.secret": { "slot": 94, "path": "key.secret", "was": ["secret"], "active": false, "required": false, "secret": true, "unused": "this API's credential is set with the access.token option", "default": "" },
    "limit.buffer": { "slot": 95, "path": "limit.buffer", "was": ["maxBuffer"], "active": true, "required": false, "secret": false },
    "params": { "slot": 96, "path": "params", "was": [], "active": true, "required": false, "secret": false },
    "password": { "slot": 97, "path": "password", "was": ["secret"], "active": false, "required": false, "secret": true, "unused": "this API's credential is set with the access.token option", "default": "" },
    "path.prefix": { "slot": 98, "path": "path.prefix", "was": ["prefix"], "active": true, "required": false, "secret": false },
    "path.suffix": { "slot": 99, "path": "path.suffix", "was": ["suffix"], "active": true, "required": false, "secret": false },
    "refresh": { "slot": 100, "path": "refresh", "was": ["feature.secrets.exchange.refresh"], "active": true, "required": false, "secret": true, "feature": "secrets", "key": "exchange.refresh" },
    "server.name": { "slot": 101, "path": "server.name", "was": [], "active": true, "required": false, "secret": false, "earlier": { "at": "server", "from": "string", "code": "option_moved", "text": "has moved: set server.name instead" } },
    "server.variable": { "slot": 102, "path": "server.variable", "was": [], "active": true, "required": false, "secret": false, "earlier": { "at": "server", "from": "map", "code": "option_moved", "text": "has moved: set server.variable instead" } },
    "system.fetch": { "slot": 103, "path": "system.fetch", "was": [], "active": true, "required": false, "secret": false },
    "system.nonce": { "slot": 104, "path": "system.nonce", "was": [], "active": true, "required": false, "secret": false },
    "system.now": { "slot": 105, "path": "system.now", "was": [], "active": true, "required": false, "secret": false },
    "test.active": { "slot": 106, "path": "test.active", "was": [], "active": true, "required": false, "secret": false },
    "test.entity": { "slot": 107, "path": "test.entity", "was": [], "active": false, "required": false, "secret": false, "retired": "no client reads it, and the test feature reads its own entity option" },
    "tls.ca": { "slot": 108, "path": "tls.ca", "was": [], "active": true, "required": false, "secret": false },
    "tls.fingerprint": { "slot": 109, "path": "tls.fingerprint", "was": [], "active": true, "required": false, "secret": false },
    "token": { "slot": 110, "path": "access.token", "home": "token", "was": ["apikey", "token"], "active": true, "required": false, "secret": true },
    "username": { "slot": 111, "path": "username", "was": ["apikey"], "active": false, "required": false, "secret": true, "unused": "this API's credential is set with the access.token option", "default": "" },
    "utility": { "slot": 112, "path": "utility", "was": [], "active": true, "required": false, "secret": false },
};
exports.OPTION = OPTION;
//# sourceMappingURL=Schema.js.map