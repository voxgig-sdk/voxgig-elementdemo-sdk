# Elementdemo SDK utility: prepare_auth

from __future__ import annotations
from typing import TYPE_CHECKING, Any
from elementdemo_sdk.utility.voxgig_struct import voxgig_struct as vs
from elementdemo_sdk.utility.option import (
    OPTION, declared_set, feature_option, held_option, option, option_at, secrets_active, slot_id)
from elementdemo_sdk.utility.param import call_args

if TYPE_CHECKING:
    from elementdemo_sdk.core.context import ElementdemoContext
    from elementdemo_sdk.core.spec import ElementdemoSpec


def _placement(ctx: ElementdemoContext, scheme: Any, lone: bool) -> dict[str, str]:
    """Where a scheme sends its credential, and under what name. A set of one
    scheme takes the client's auth.name and auth.prefix options, beneath which
    make_options sets the scheme's own."""
    auth = scheme.get("auth") if isinstance(scheme, dict) else None
    auth = auth if isinstance(auth, dict) else {}
    where = str(auth.get("in")) if auth.get("in") is not None else "header"

    def fold(name: str) -> str:
        return name.lower() if "header" == where else name

    declared = fold(str(auth.get("name") if auth.get("name") is not None else ""))
    asked = option(ctx, OPTION["auth.name"]) if lone else None
    prefix = option(ctx, OPTION["auth.prefix"]) if lone else auth.get("prefix")
    return {
        "where": where, "declared": declared,
        "name": fold(asked) if isinstance(asked, str) and "" != asked else declared,
        "prefix": prefix if isinstance(prefix, str) else "",
    }


def _names(ctx: ElementdemoContext, scheme: Any, lone: bool) -> list[tuple[str, str]]:
    """The names a scheme's credential may sit under: the declared one and the
    client's own; a signature's header, which the hmac feature writes."""
    if "hmac" == vs.getprop(scheme, "kind"):
        name = vs.getprop(vs.getprop(scheme, "hmac"), "header")
        return [("header", name.lower())] if isinstance(name, str) and "" != name else []
    at = _placement(ctx, scheme, lone)
    return [(at["where"], at["declared"]), (at["where"], at["name"])]


def _place(ctx: ElementdemoContext, where: str, name: str, value: Any) -> None:
    """Sets the credential under a name, or with none removes it."""
    spec: Any = ctx.spec

    if value is None:
        spec.headers.pop(name, None)
    else:
        spec.headers[name] = value


def _credential(ctx: ElementdemoContext, scheme: Any) -> Any:
    """What a scheme sends: the secrets feature's value for its record, else the option's."""
    return held_option(ctx, slot_id(scheme))


def _header_names(ctx: ElementdemoContext, schemes: list[Any]) -> list[str]:
    """The header names of a set's schemes, declared and the client's own."""
    return [name for scheme in schemes for where, name in _names(ctx, scheme, 1 == len(schemes))
            if "header" == where]


def _own_headers(ctx: ElementdemoContext, schemes: list[Any]) -> list[str]:
    """A call's own header under a scheme's name is the caller's credential: each
    is registered, since a redirect to another origin drops what the registry knows."""
    named = _header_names(ctx, schemes)
    own: list[str] = []

    def keep(name: str, val: Any) -> None:
        if val is not None and name in named:
            own.append(name)
            ctx.utility.clean_add(ctx, vs.stringify(val))

    for _name, wire, val in call_args(ctx, "header"):
        keep(wire.lower(), val)
    call = getattr(getattr(ctx, "ctrl", None), "headers", None)
    if isinstance(call, dict):
        for key, val in call.items():
            keep(str(key).lower(), val)
    return own


def _carried_headers(ctx: ElementdemoContext) -> list[str]:
    """The header names the request carries before this step places a
    credential: a caller's header under a scheme's name in another case is not
    cleared, and goes out."""
    headers = getattr(ctx.spec, "headers", None)
    return [str(key).lower() for key in headers] if isinstance(headers, dict) else []


def _credential_mark(ctx: ElementdemoContext, authset: Any, lacking: list[Any], carried: list[str],
                     feature: str | None = None) -> None:
    """Whether the set's credential went onto this request, kept on the call's
    context for the error a 401 or 403 becomes, with the feature it needed and
    lacked. A scheme this step did not place counts as sent where the caller's
    own header carries it, and with every one so carried there is no mark. None
    where the secrets or station feature places the credential, later and
    perhaps on another thread."""
    if not isinstance(getattr(ctx, "out", None), dict) or secrets_active(ctx):
        return
    schemes = vs.getprop(authset, "scheme")
    lone = 1 == (len(schemes) if isinstance(schemes, list) else 0)
    missing = [scheme for scheme in lacking if not any(
        "header" == where and name in carried for where, name in _names(ctx, scheme, lone))]
    if 0 == len(missing):
        if 0 == len(lacking):
            ctx.out["credential"] = {"sent": True}
        return

    def path(id: Any) -> Any:
        entry = OPTION.get(id) if isinstance(id, str) else None
        return entry["path"] if entry is not None else id

    ids = vs.getprop(authset, "option")
    needs = [path(id) for id in ids] if isinstance(ids, list) else []
    theirs = [path(id) for scheme in missing
              for id in (vs.getprop(scheme, "slot") or {}).values()]
    mark: dict[str, Any] = {
        "sent": False, "off": option(ctx, OPTION["auth.active"]) is False, "needs": needs,
        "unset": [need for need in needs if need in theirs and
                  (not isinstance(option_at(ctx, need), str) or "" == option_at(ctx, need))],
    }
    if feature is not None:
        mark["feature"] = feature
    ctx.out["credential"] = mark


def prepare_auth_util(ctx: ElementdemoContext) -> tuple[ElementdemoSpec | None, Any]:
    spec = ctx.spec
    if spec is None:
        return None, ctx.make_error("auth_no_spec",
            "Expected context spec property to be defined.")

    authset = declared_set(ctx)
    schemes = vs.getprop(authset, "scheme")
    schemes = schemes if isinstance(schemes, list) else []
    lone = 1 == len(schemes)
    off = option(ctx, OPTION["auth.active"]) is False
    own: list[str] = _own_headers(ctx, schemes)

    # Every name the API's first set and this set send under is this step's,
    # and what it does not send there goes: a credential left under one would
    # travel beside the set's.
    sets = vs.getprop(ctx.config, "sets")
    first = vs.getprop(sets[0], "scheme") if isinstance(sets, list) and sets else None
    for scheme in (first if isinstance(first, list) else []) + schemes:
        for where, name in _names(ctx, scheme, lone and any(scheme is s for s in schemes)):
            if not ("header" == where and name in own):
                _place(ctx, where, name, None)

    carried: list[str] = _carried_headers(ctx)

    def own_carries(scheme: Any) -> bool:
        """A call's own header under the scheme's name is its credential."""
        return any("header" == where and name in own for where, name in _names(ctx, scheme, lone))

    # A client with auth switched off sends no credential, and is marked
    # before its set is read.
    marked = off
    lacking = [scheme for scheme in schemes if not own_carries(scheme)] if off else []
    feature: str | None = None
    for scheme in [] if off else schemes:
        if own_carries(scheme):
            marked = True
            continue

        # The hmac feature writes the signature on each attempt, after this step.
        if "hmac" == vs.getprop(scheme, "kind"):
            if feature_option(ctx, "hmac", "active") is not True:
                marked = True
                lacking.append(scheme)
                feature = feature or "hmac"
            continue

        marked = True
        at = _placement(ctx, scheme, lone)
        cred = _credential(ctx, scheme)
        if cred is None or "" == cred:
            lacking.append(scheme)
            # A token is bought by the secrets feature where the caller holds none.
            if feature is None and "secrets" == vs.getprop(scheme, "feature"):
                feature = "secrets"
        else:
            # A raw credential (empty prefix, e.g. an apiKey scheme) goes in as-is;
            # only a non-empty prefix (Bearer/Basic/OAuth) is space-joined.
            _place(ctx, at["where"], at["name"],
                   at["prefix"] + " " + str(cred) if "header" == at["where"] and "" != at["prefix"]
                   else cred)

    if marked:
        _credential_mark(ctx, authset, lacking, carried, feature)
    return spec, None
