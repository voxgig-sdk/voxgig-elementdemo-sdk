# Isotope direct test

import json
import os
import pytest

from elementdemo_sdk.utility.voxgig_struct import voxgig_struct as vs
from elementdemo_sdk import ElementdemoSDK
from elementdemo_sdk.core import helpers
from test import runner


# main.kit.test.live.strict is true (the default is true): a live
# request that fails, or a live test missing an input it needs,
# fails the test.
# An account with no record for a test to read skips it either way.
LIVE_STRICT = True


def _live_ok(result):
    status = helpers.to_int(result.get("status"))
    return result.get("err") is None and bool(result.get("ok")) and 200 <= status < 300


class TestIsotopeDirect:

    def test_should_direct_list_isotope(self):
        setup = _isotope_direct_setup([
            {"id": "direct01"},
            {"id": "direct02"},
        ])
        _skip, _reason = runner.is_control_skipped("direct", "direct-list-isotope", "live" if setup["live"] else "unit")
        if _skip:
            pytest.skip(_reason or "skipped via sdk-test-control.json")
            return
        if setup["live"]:
            for _live_key in ["element01"]:
                if setup["idmap"].get(_live_key) is None:
                    runner.live_miss(LIVE_STRICT, f"Live test blocked: needs {_live_key} via ELEMENTDEMO_TEST_ISOTOPE_ENTID")

        if setup["live"]:
            runner.live_pace()
        client = setup["client"]

        params = {}
        query = {}
        if setup["live"]:
            params["element_id"] = setup["idmap"].get("element01")
        else:
            params["element_id"] = "direct01"

        result = client.direct({
            "path": "element/{element_id}/isotope",
            "method": "GET",
            "params": params,
            "query": query,
        })
        if setup["live"]:
            if not _live_ok(result):
                runner.live_miss(LIVE_STRICT, "Live list failed: " + runner.live_describe(result))
            if runner.live_list(result.get("data")) is None:
                runner.live_miss(LIVE_STRICT, "Live list returned no list: " + runner.live_describe(result))
        else:
            assert result["ok"] is True
            assert helpers.to_int(result["status"]) == 200
            assert isinstance(result["data"], list)
            assert len(result["data"]) == 2
            assert result["text"] == setup["body"]
            assert len(setup["calls"]) == 1

    def test_should_direct_load_isotope(self):
        setup = _isotope_direct_setup({"id": "direct01"})
        _skip, _reason = runner.is_control_skipped("direct", "direct-load-isotope", "live" if setup["live"] else "unit")
        if _skip:
            pytest.skip(_reason or "skipped via sdk-test-control.json")
            return
        if setup["live"]:
            for _live_key in ["element01"]:
                if setup["idmap"].get(_live_key) is None:
                    runner.live_miss(LIVE_STRICT, f"Live test blocked: needs {_live_key} via ELEMENTDEMO_TEST_ISOTOPE_ENTID")

        if setup["live"]:
            runner.live_pace()
        client = setup["client"]

        params = {}
        query = {}
        if setup["live"]:
            list_result = client.direct({
                "path": "element/{element_id}/isotope",
                "method": "GET",
                "params": {"element_id": setup["idmap"].get("element01")},
            })
            if not _live_ok(list_result):
                runner.live_miss(LIVE_STRICT, "Live list discovery failed: " + runner.live_describe(list_result))
            records = runner.live_list(list_result.get("data"))
            if records is None:
                runner.live_miss(LIVE_STRICT, "Live list discovery returned no list: " + runner.live_describe(list_result))
            if 0 == len(records):
                runner.live_empty("The account has no isotope record to load")
            first = records[0] if isinstance(records[0], dict) else {}
            if first.get("id") is None:
                runner.live_miss(LIVE_STRICT, "Live load blocked: discovery returned no usable identity")
            params["id"] = first.get("id")
            params["element_id"] = setup["idmap"].get("element01")
            pass
        else:
            params["element_id"] = "direct01"
            params["id"] = "direct02"
            pass

        result = client.direct({
            "path": "element/{element_id}/isotope/{id}",
            "method": "GET",
            "params": params,
            "query": query,
        })
        if setup["live"]:
            if not _live_ok(result):
                runner.live_miss(LIVE_STRICT, "Live load failed: " + runner.live_describe(result))
            if result.get("data") is None:
                runner.live_miss(LIVE_STRICT, "Live load returned no data: " + runner.live_describe(result))
        else:
            assert result["ok"] is True
            assert helpers.to_int(result["status"]) == 200
            assert result["data"] is not None
            if isinstance(result["data"], dict):
                assert result["data"]["id"] == "direct01"
            assert result["text"] == setup["body"]
            assert len(setup["calls"]) == 1



def _isotope_direct_setup(mockres):
    runner.load_env_local()

    calls = []

    env = runner.env_override({
        "ELEMENTDEMO_TEST_ISOTOPE_ENTID": {},
        "ELEMENTDEMO_TEST_LIVE": "FALSE",
        "ELEMENTDEMO_APIKEY": "",
        "ELEMENTDEMO_SERVER_ACCOUNT_ID": "",
    })

    live = env.get("ELEMENTDEMO_TEST_LIVE") == "TRUE"

    if live:
        # sdk-test-control.json's test.client.options seeds the live
        # client; the generated fields below overwrite anything they name.
        merged_opts = dict(runner.live_client_options())
        merged_opts.update({
            **runner.credential(env.get("ELEMENTDEMO_APIKEY")),
            "server": {"variable": {
                "account_id": env.get("ELEMENTDEMO_SERVER_ACCOUNT_ID"),
            }},
        })
        client = ElementdemoSDK(runner.at_path(merged_opts))
        idmap = env.get("ELEMENTDEMO_TEST_ISOTOPE_ENTID")
        return {
            "client": client,
            "calls": calls,
            "live": True,
            "idmap": idmap if isinstance(idmap, dict) else {},
        }

    if mockres is None:
        mockres = {"id": "direct01"}
    body = json.dumps(mockres)

    def mock_fetch(url, init):
        calls.append({"url": url, "init": init})
        return {
            "status": 200,
            "statusText": "OK",
            "headers": {},
            "json": lambda: mockres,
            "body": body,
        }, None

    client = ElementdemoSDK(runner.at_path({
        "auth": {"active": False},
        "base": "http://localhost:8080",
        "system": {
            "fetch": mock_fetch,
        },
    }))

    return {
        "client": client,
        "calls": calls,
        "live": False,
        "idmap": {},
        "body": body,
    }
