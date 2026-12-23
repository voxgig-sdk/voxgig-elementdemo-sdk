# Elementdemo SDK utility: prepare_auth

from __future__ import annotations
from typing import TYPE_CHECKING, Any
from elementdemo_sdk.utility.voxgig_struct import voxgig_struct as vs
from elementdemo_sdk.utility.option import (
    OPTION, auth_scheme, option, option_at, secrets_active, slot_option)
from elementdemo_sdk.utility.param import call_args

if TYPE_CHECKING:
    from elementdemo_sdk.core.context import ElementdemoContext
    from elementdemo_sdk.core.spec import ElementdemoSpec


HEADER_AUTH = "authorization"


def _auth_name(ctx: ElementdemoContext) -> str:
    name = option(ctx, OPTION["auth.name"])
    if isinstance(name, str) and name != "":
        return name.lower()
    return HEADER_AUTH


def _credential(ctx: ElementdemoContext, scheme: Any) -> Any:
    """What the secrets feature resolved or bought, else what the caller set."""
    secrets = getattr(ctx.client, "_secrets", None)
    held = None if secrets is None else secrets.credential()
    if isinstance(held, str) and "" != held:
        return held
    return slot_option(ctx, scheme)


# A header the caller set under the scheme's name in another case is not
# cleared, and goes out.
def _own_spelled(ctx: ElementdemoContext, headers: Any) -> bool:
    named = (HEADER_AUTH, _auth_name(ctx))
    return isinstance(headers, dict) and any(str(key).lower() in named for key in headers)


def _credential_mark(ctx: ElementdemoContext, sent: bool) -> None:
    if not isinstance(getattr(ctx, "out", None), dict) or secrets_active(ctx):
        return
    if not sent and _own_spelled(ctx, getattr(ctx.spec, "headers", None)):
        return
    if sent:
        ctx.out["credential"] = {"sent": True}
        return
    needs = vs.getprop(auth_scheme(ctx), "needs")
    if not isinstance(needs, list):
        needs = vs.getprop(ctx.config, "needs")
    needs = list(needs) if isinstance(needs, list) else []
    unset = [need for need in needs
             if not isinstance(option_at(ctx, need), str) or "" == option_at(ctx, need)]
    ctx.out["credential"] = {"sent": False, "off": option(ctx, OPTION["auth.active"]) is False,
                             "needs": needs, "unset": unset}


def prepare_auth_util(ctx: ElementdemoContext) -> tuple[ElementdemoSpec | None, Any]:
    spec = ctx.spec
    if spec is None:
        return None, ctx.make_error("auth_no_spec",
            "Expected context spec property to be defined.")

    headers = spec.headers

    # A call passing the credential header as an argument its operation
    # declares sends that value, under the declared or the run-time name.
    named = (HEADER_AUTH, _auth_name(ctx))
    own = [val for _name, orig, val in call_args(ctx, "header")
           if val is not None and orig.lower() in named]
    # A call's own header of that name is the caller's credential too.
    call = getattr(getattr(ctx, "ctrl", None), "headers", None)
    if isinstance(call, dict):
        own += [val for key, val in call.items() if val is not None and str(key).lower() in named]
    if own:
        # A redirect to another origin drops what the registry knows.
        for val in own:
            ctx.utility.clean_add(ctx, vs.stringify(val))
        _credential_mark(ctx, True)
        return spec, None

    # A client with auth switched off sends no credential.
    if option(ctx, OPTION["auth.active"]) is False:
        headers.pop(HEADER_AUTH, None)
        _credential_mark(ctx, False)
        return spec, None

    scheme = auth_scheme(ctx)

    name = _auth_name(ctx)

    # A credential left under the declared name would travel beside the renamed one.
    if name != HEADER_AUTH:
        headers.pop(HEADER_AUTH, None)

    cred = _credential(ctx, scheme)

    sent = not (cred is None or cred == "")
    if sent:
        auth_prefix = ""
        ap = option(ctx, OPTION["auth.prefix"])
        if isinstance(ap, str):
            auth_prefix = ap
        cred_val = ""
        if isinstance(cred, str):
            cred_val = cred
        # Empty prefix (raw apiKey credential) must not add a leading space.
        headers[name] = (
            auth_prefix + " " + cred_val if auth_prefix else cred_val
        )
    else:
        headers.pop(name, None)

    _credential_mark(ctx, sent)
    return spec, None
