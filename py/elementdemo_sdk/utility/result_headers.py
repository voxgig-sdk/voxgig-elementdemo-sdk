# Elementdemo SDK utility: result_headers

from __future__ import annotations
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from elementdemo_sdk.core.context import ElementdemoContext
    from elementdemo_sdk.core.result import ElementdemoResult


def result_headers_util(ctx: ElementdemoContext) -> ElementdemoResult | None:
    response = ctx.response
    result = ctx.result

    if result is not None:
        if response is not None and response.headers is not None:
            if isinstance(response.headers, dict):
                result.headers = response.headers
            else:
                result.headers = {}
        else:
            result.headers = {}

    return result
