# Elementdemo SDK utility: feature_hook

from __future__ import annotations
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from elementdemo_sdk.core.context import ElementdemoContext


def feature_hook_util(ctx: ElementdemoContext, name: str) -> None:
    client = ctx.client
    if client is None:
        return
    features = client.features
    if features is None:
        return

    for f in features:
        method = getattr(f, name, None)
        if callable(method):
            method(ctx)
