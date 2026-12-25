"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prepareAuth = prepareAuth;
const ParamUtility_1 = require("./ParamUtility");
const OptionUtility_1 = require("./OptionUtility");
// Where a scheme sends its credential, and under what name. A set of one
// scheme takes the client's auth.name and auth.prefix options, beneath which
// make-options sets the scheme's own.
function placement(ctx, scheme, lone) {
    const where = scheme?.auth?.in ?? 'header';
    const fold = (name) => 'header' === where ? name.toLowerCase() : name;
    const declared = fold(String(scheme?.auth?.name ?? ''));
    const asked = lone ? (0, OptionUtility_1.option)(ctx, OptionUtility_1.OPTION['auth.name']) : undefined;
    const prefix = lone ? (0, OptionUtility_1.option)(ctx, OptionUtility_1.OPTION['auth.prefix']) : scheme?.auth?.prefix;
    return {
        where, declared,
        name: 'string' === typeof asked && '' !== asked ? fold(asked) : declared,
        prefix: 'string' === typeof prefix ? prefix : '',
    };
}
// The names a scheme's credential may sit under: the declared one and the
// client's own; a signature's header, which the hmac feature writes.
function names(ctx, scheme, lone) {
    if ('hmac' === scheme?.kind) {
        const name = scheme.hmac?.header;
        return 'string' === typeof name && '' !== name ? [{ where: 'header', name: name.toLowerCase() }] : [];
    }
    const at = placement(ctx, scheme, lone);
    return [{ where: at.where, name: at.declared }, { where: at.where, name: at.name }];
}
// Sets the credential under a name, or with none removes it.
function place(ctx, where, name, value) {
    const struct = ctx.utility.struct;
    const spec = ctx.spec;
    if (null == value) {
        struct.delprop(spec.headers, name);
    }
    else {
        struct.setprop(spec.headers, name, value);
    }
}
// What a scheme sends: the secrets feature's value for its record, else the option's.
function credential(ctx, scheme) {
    return (0, OptionUtility_1.heldOption)(ctx, (0, OptionUtility_1.slotId)(scheme));
}
// The header names of a set's schemes, declared and the client's own.
function headerNames(ctx, schemes) {
    return schemes.flatMap((scheme) => names(ctx, scheme, 1 === schemes.length))
        .filter((at) => 'header' === at.where).map((at) => at.name);
}
// A call's own header under a scheme's name is the caller's credential: each
// is registered, since a redirect to another origin drops what the registry knows.
function ownHeaders(ctx, schemes) {
    const named = headerNames(ctx, schemes);
    const own = [];
    const keep = (name, val) => {
        if (null != val && named.includes(name)) {
            own.push(name);
            ctx.utility.cleanAdd(ctx, ctx.utility.struct.stringify(val));
        }
    };
    for (const arg of (0, ParamUtility_1.callArgs)(ctx, 'header'))
        keep(arg.wire.toLowerCase(), arg.val);
    const call = ctx.ctrl?.headers;
    for (const key of Object.keys(call ?? {}))
        keep(key.toLowerCase(), call[key]);
    return own;
}
// The header names the request carries before this step places a credential:
// a caller's header under a scheme's name in another case is not cleared, and
// goes out.
function carriedHeaders(ctx) {
    return Object.keys(ctx.spec?.headers ?? {}).map((key) => key.toLowerCase());
}
// Whether the set's credential went onto this request, kept on the call's
// context for the error a 401 or 403 becomes, with the feature it needed and
// lacked. A scheme this step did not place counts as sent where the caller's
// own header carries it, and with every one so carried there is no mark. None
// where the secrets or station feature places the credential, later and
// perhaps on another thread.
function credentialMark(ctx, set, lacking, carried, feature) {
    if (null == ctx.out || (0, OptionUtility_1.secretsActive)(ctx)) {
        return;
    }
    const lone = 1 === (Array.isArray(set?.scheme) ? set.scheme.length : 0);
    const missing = lacking.filter((scheme) => !names(ctx, scheme, lone)
        .some((at) => 'header' === at.where && carried.includes(at.name)));
    if (0 === missing.length) {
        if (0 === lacking.length) {
            ctx.out.credential = { sent: true };
        }
        return;
    }
    const path = (id) => OptionUtility_1.OPTION[id]?.path ?? id;
    const needs = (Array.isArray(set?.option) ? set.option : []).map(path);
    const theirs = missing.flatMap((scheme) => Object.values(scheme?.slot ?? {}).map(path));
    ctx.out.credential = {
        sent: false, off: false === (0, OptionUtility_1.option)(ctx, OptionUtility_1.OPTION['auth.active']), needs,
        unset: needs.filter((need) => theirs.includes(need) &&
            ('string' !== typeof (0, OptionUtility_1.optionAt)(ctx, need) || '' === (0, OptionUtility_1.optionAt)(ctx, need))),
        ...(null == feature ? {} : { feature }),
    };
}
function prepareAuth(ctx) {
    const spec = ctx.spec;
    if (null == spec) {
        return ctx.error('auth_no_spec', 'Expected context spec property to be defined.');
    }
    const set = (0, OptionUtility_1.declaredSet)(ctx);
    const schemes = Array.isArray(set?.scheme) ? set.scheme : [];
    const lone = 1 === schemes.length;
    const off = false === (0, OptionUtility_1.option)(ctx, OptionUtility_1.OPTION['auth.active']);
    const own = ownHeaders(ctx, schemes);
    // Every name the API's first set and this set send under is this step's,
    // and what it does not send there goes: a credential left under one would
    // travel beside the set's.
    for (const scheme of [...(ctx.config?.sets?.[0]?.scheme ?? []), ...schemes]) {
        for (const at of names(ctx, scheme, lone && schemes.includes(scheme))) {
            if (!('header' === at.where && own.includes(at.name))) {
                place(ctx, at.where, at.name, undefined);
            }
        }
    }
    const carried = carriedHeaders(ctx);
    // A call's own header under the scheme's name is its credential.
    const ownCarries = (scheme) => names(ctx, scheme, lone).some((at) => 'header' === at.where && own.includes(at.name));
    // A client with auth switched off sends no credential, and is marked
    // before its set is read.
    let marked = off;
    const lacking = off ? schemes.filter((scheme) => !ownCarries(scheme)) : [];
    let feature = undefined;
    for (const scheme of off ? [] : schemes) {
        if (ownCarries(scheme)) {
            marked = true;
            continue;
        }
        // The hmac feature writes the signature on each attempt, after this step.
        if ('hmac' === scheme.kind) {
            if (true !== (0, OptionUtility_1.featureOption)(ctx, 'hmac', 'active')) {
                marked = true;
                lacking.push(scheme);
                feature = feature ?? 'hmac';
            }
            continue;
        }
        marked = true;
        const at = placement(ctx, scheme, lone);
        const cred = credential(ctx, scheme);
        if (null == cred || '' === cred) {
            lacking.push(scheme);
            // A token is bought by the secrets feature where the caller holds none.
            feature = feature ?? ('secrets' === scheme.feature ? 'secrets' : undefined);
        }
        else {
            // A raw credential (empty prefix, e.g. an apiKey scheme) goes in as-is;
            // only a non-empty prefix (Bearer/Basic/OAuth) is space-joined.
            place(ctx, at.where, at.name, 'header' === at.where && '' !== at.prefix ? at.prefix + ' ' + cred : cred);
        }
    }
    if (marked) {
        credentialMark(ctx, set, lacking, carried, feature);
    }
    return spec;
}
//# sourceMappingURL=PrepareAuthUtility.js.map