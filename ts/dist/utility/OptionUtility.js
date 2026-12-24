"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OPTION = exports.DERIVED = void 0;
exports.allowSet = allowSet;
exports.allows = allows;
exports.authScheme = authScheme;
exports.authSet = authSet;
exports.configOption = configOption;
exports.declaredScheme = declaredScheme;
exports.declaredSet = declaredSet;
exports.featureOption = featureOption;
exports.featureOptions = featureOptions;
exports.featurePath = featurePath;
exports.heldOption = heldOption;
exports.isMap = isMap;
exports.kindOf = kindOf;
exports.makeOptionTable = makeOptionTable;
exports.option = option;
exports.optionAt = optionAt;
exports.refusedOption = refusedOption;
exports.secretsActive = secretsActive;
exports.slotId = slotId;
exports.slotOption = slotOption;
const Schema_1 = require("../Schema");
Object.defineProperty(exports, "OPTION", { enumerable: true, get: function () { return Schema_1.OPTION; } });
const StructUtility_1 = require("./StructUtility");
// Each option in slot order, then what make-options derives, in the slots after.
const ENTRIES = Object.values(Schema_1.OPTION).sort((a, b) => a.slot - b.slot);
const SIZE = ENTRIES.length;
const DERIVED = {
    featureorder: { slot: SIZE },
    testmode: { slot: SIZE + 1 },
    set: { slot: SIZE + 2 },
    allowmethod: { slot: SIZE + 3,
        derive: (options) => allowSet(given(options, Schema_1.OPTION['allow.method'])) },
    allowop: { slot: SIZE + 4,
        derive: (options) => allowSet(given(options, Schema_1.OPTION['allow.op'])) },
};
exports.DERIVED = DERIVED;
// The slot carrying a kind's credential: Basic's `user`, a signing key's `id`.
const CREDENTIAL_SLOT = {
    apikey: 'key', bearer: 'token', basic: 'user', hmac: 'id', client: 'token', refresh: 'token',
};
// Each feature's options by the key its source reads.
const FEATURE = {};
for (const entry of ENTRIES) {
    if (null != entry.feature && null != entry.key) {
        (FEATURE[entry.feature] = FEATURE[entry.feature] || {})[entry.key] = entry;
    }
}
// The active options by the path a caller sets them at.
const AT = {};
for (const entry of ENTRIES) {
    if (entry.active) {
        AT[entry.path] = entry;
    }
}
// An option's value, from the table the client's context carries.
function option(ctx, entry) {
    const table = ctx.optable;
    return null == entry ? undefined : undefined !== table ? table[entry.slot] : untabled(ctx, entry);
}
// A hand-built context has no table: read as make-options would, else from its client.
function untabled(ctx, entry) {
    const client = ctx.client;
    if (null == ctx.options && undefined !== client?._rootctx?.optable) {
        return client._rootctx.optable[entry.slot];
    }
    const options = ctx.options ?? client?.options?.();
    return null != entry.derive ? entry.derive(options) :
        false === entry.active ? entry.default :
            null == entry.path ? undefined : given(options, entry);
}
// The value at an option's path, else the default make-options fills there.
function given(options, entry) {
    if (null == entry?.path) {
        return undefined;
    }
    const val = (0, StructUtility_1.getpath)(options, entry.path);
    return undefined === val && true === entry.active ? (0, StructUtility_1.clone)(entry.default) : val;
}
function configOption(ctx, entry) {
    return (0, StructUtility_1.getpath)(ctx.config?.options, entry.path);
}
// The option a caller sets at a path, as the config's `needs` names it.
function optionAt(ctx, path) {
    return option(ctx, AT[path]);
}
// A feature's option by the key its source reads. The feature need not be in
// this SDK: one supplied by `extend` has only its place in the feature map.
function featureOption(ctx, name, key) {
    const entry = FEATURE[name]?.[key];
    return null != entry ? option(ctx, entry) : option(ctx, Schema_1.OPTION.feature)?.[name]?.[key];
}
function featurePath(name, key) {
    return FEATURE[name]?.[key]?.path ?? Schema_1.OPTION.feature.path + '.' + name + '.' + key;
}
// One predicate for the constructor's credential check and the mark a call carries.
function secretsActive(ctx) {
    return true === featureOption(ctx, 'secrets', 'active') ||
        true === featureOption(ctx, 'station', 'active');
}
// A feature's options by the keys its source reads, a dotted key as a member.
function featureOptions(ctx, name) {
    const set = option(ctx, Schema_1.OPTION.feature)?.[name];
    let out = isMap(set) ? set : {};
    const own = FEATURE[name];
    if (null != own) {
        const prefix = Schema_1.OPTION.feature.path + '.' + name + '.';
        // Every path a key replaces goes before any key is placed: a key may be another's path.
        for (const key of Object.keys(own)) {
            const path = own[key].path;
            if (path.startsWith(prefix) && path !== prefix + key) {
                out = without(out, path.slice(prefix.length).split('.'));
            }
        }
        for (const key of Object.keys(own)) {
            const val = option(ctx, own[key]);
            if (undefined !== val) {
                out = within(out, key.split('.'), val);
            }
        }
    }
    return out === set ? { ...out } : out;
}
// A copy of a map without the value at a path, and without a map that held only it.
function without(map, keys) {
    const [key, ...rest] = keys;
    if (!isMap(map) || !(key in map)) {
        return map;
    }
    const out = { ...map };
    const inner = 0 === rest.length ? undefined : without(map[key], rest);
    if (undefined === inner || (isMap(inner) && 0 === Object.keys(inner).length)) {
        delete out[key];
    }
    else {
        out[key] = inner;
    }
    return out;
}
// A copy of a map with a value at a path, making the maps on the way.
function within(map, keys, val) {
    const [key, ...rest] = keys;
    const out = isMap(map) ? { ...map } : {};
    out[key] = 0 === rest.length ? val : within(out[key], rest, val);
    return out;
}
// Each option read once at its path, or its default where it is off, then the derived values.
function makeOptionTable(opts, derived) {
    const table = [];
    for (const entry of ENTRIES) {
        table.push(entry.active ? (0, StructUtility_1.getpath)(opts, entry.path) : (0, StructUtility_1.clone)(entry.default));
    }
    table.push(derived.featureorder, derived.testmode, derived.set, derived.allowmethod, derived.allowop);
    return table;
}
// The refusal for the deepest path a caller set in a former form or path, at
// all where retired, or as a credential no scheme reads, the first by id of
// paths as deep. A path an active option took over is refused as moved.
function refusedOption(opts) {
    let refused;
    const deeper = (at) => null == refused || depth(refused.at) < depth(at);
    for (const entry of ENTRIES) {
        const earlier = entry.earlier;
        if (null != earlier && deeper(earlier.at) &&
            former(walk(opts, earlier.at), earlier.at, earlier.from)) {
            refused = { code: earlier.code, at: earlier.at, text: earlier.text };
        }
        for (const at of entry.active ? entry.was : []) {
            if (deeper(at) && undefined !== walk(opts, at)) {
                refused = { code: 'option_moved', at, text: 'has moved: set ' + movedTo(at) + ' instead' };
            }
        }
        if (null != entry.retired && deeper(entry.path) && undefined !== walk(opts, entry.path)) {
            refused = { code: 'option_retired', at: entry.path, text: 'is retired: ' + entry.retired };
        }
        for (const at of null == entry.unused ? [] : [entry.path, ...entry.was]) {
            if (deeper(at) && undefined !== walk(opts, at) && '' === movedTo(at)) {
                refused = { code: 'option_unused', at, text: 'is not used: ' + entry.unused };
            }
        }
    }
    return refused;
}
function depth(path) {
    return path.split('.').length;
}
// The value at a path, null included.
function walk(map, path) {
    let node = map;
    for (const key of path.split('.')) {
        if (null == node || 'object' !== typeof node) {
            return undefined;
        }
        node = node[key];
    }
    return node;
}
// A value of the kind an option's former form took. A map where the options
// now sit beneath the same path is the former form only with a key of its own.
function former(val, at, from) {
    if (kindOf(val) !== from) {
        return false;
    }
    if ('map' !== from) {
        return true;
    }
    const keys = ENTRIES.filter((entry) => entry.active && entry.path.startsWith(at + '.'))
        .map((entry) => entry.path.slice(at.length + 1).split('.')[0]);
    return 0 === keys.length || Object.keys(val).some((key) => !keys.includes(key));
}
// Where an option set at a former path is set now: each option that names it.
function movedTo(at) {
    return ENTRIES.filter((entry) => entry.active && entry.was.includes(at))
        .map((entry) => entry.path).sort().join(' or ');
}
// A value's kind as the table's former forms name it.
function kindOf(val) {
    return null === val ? 'null' : Array.isArray(val) ? 'list' : isMap(val) ? 'map' :
        'string' === typeof val ? 'string' : 'number' === typeof val ? 'number' :
            'boolean' === typeof val ? 'boolean' : 'other';
}
function isMap(val) {
    if (null == val || 'object' !== typeof val || Array.isArray(val)) {
        return false;
    }
    const proto = Object.getPrototypeOf(val);
    return null === proto || Object.prototype === proto;
}
// The client's set of schemes, none where auth is off; `declaredSet` either way.
function authSet(ctx) {
    return false === option(ctx, Schema_1.OPTION['auth.active']) ? undefined : declaredSet(ctx);
}
function declaredSet(ctx) {
    return option(ctx, DERIVED.set) ?? ctx.config?.sets?.[0];
}
// A credential's value: what the secrets feature resolved, else the option's.
function heldOption(ctx, id) {
    if (null == id) {
        return undefined;
    }
    const held = ctx.client?._secrets?.credential?.(id);
    return 'string' === typeof held && '' !== held ? held : option(ctx, Schema_1.OPTION[id]);
}
// The id of the option a slot of a scheme reads; the credential's slot by default.
function slotId(scheme, slot) {
    const id = scheme?.slot?.[slot ?? CREDENTIAL_SLOT[scheme?.kind]];
    return 'string' === typeof id ? id : undefined;
}
// Unused here, kept for a project's own code: the set's first scheme, a slot's option.
function authScheme(ctx) {
    return false === option(ctx, Schema_1.OPTION['auth.active']) ? undefined : declaredScheme(ctx);
}
function declaredScheme(ctx) {
    const first = declaredSet(ctx)?.scheme?.[0];
    return ctx.config?.schemes?.find((s) => first?.name === s?.name) ?? first;
}
function slotOption(ctx, scheme, slot) {
    const id = slotId(scheme, slot);
    return null == id ? undefined : option(ctx, Schema_1.OPTION[id]);
}
// The names an allow option lists, upper-cased.
function allowSet(list) {
    return new Set(!Array.isArray(list) ? [] : list
        .filter((name) => 'string' === typeof name)
        .map((name) => name.trim().toUpperCase())
        .filter((name) => '' !== name));
}
function allows(set, item) {
    return 'string' === typeof item && null != set && set.has(item.toUpperCase());
}
//# sourceMappingURL=OptionUtility.js.map