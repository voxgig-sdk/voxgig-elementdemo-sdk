# Elementdemo SDK utility: make_context

from __future__ import annotations
from typing import Any

from projectname_sdk.core.context import ElementdemoContext


def make_context_util(ctxmap: dict[str, Any] | None,
                      basectx: ElementdemoContext | None) -> ElementdemoContext:
    return ElementdemoContext(ctxmap, basectx)
