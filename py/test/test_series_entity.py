# Series entity test

import json
import os
import time

import pytest

from elementdemo_sdk.utility.voxgig_struct import voxgig_struct as vs
from elementdemo_sdk import ElementdemoSDK
from elementdemo_sdk.core import helpers
from elementdemo_sdk.config import shared_config
from elementdemo_sdk.feature.base_feature import ElementdemoBaseFeature

_TEST_DIR = os.path.dirname(os.path.abspath(__file__))
from test import runner


class _FailHook(ElementdemoBaseFeature):
    def __init__(self):
        super().__init__()
        self.name = "failhook"
        self.unexpected = 0

    def init(self, ctx, options):
        pass

    def PreSpec(self, ctx):
        raise RuntimeError("series hook failed")

    def PreUnexpected(self, ctx):
        self.unexpected += 1



# main.kit.test.live.strict is true (the default is true): a live
# request that fails, or a live test missing an input it needs,
# fails the test.
# An account with no record for a test to read skips it either way.
LIVE_STRICT = True


class TestSeriesEntity:

    def test_should_create_instance(self):
        testsdk = ElementdemoSDK.test(None, None)
        ent = testsdk.Series(None)
        assert ent is not None

    def test_should_stream(self):
        # The entity stream(action, ...) method runs the op
        # pipeline and yields result items. With the streaming feature active
        # it yields the feature's incremental output; otherwise it falls back
        # to the materialised list so stream always yields.
        seed = {
            "entity": {
                "series": {
                    "s1": {"id": "s1"},
                    "s2": {"id": "s2"},
                    "s3": {"id": "s3"},
                }
            }
        }

        # Fallback: streaming inactive -> yields the materialised list items.
        base = ElementdemoSDK.test(seed, None)
        seen = list(base.Series(None).stream("list", None, None))
        assert len(seen) == 3

        # Inbound: streaming active -> yields each item from the feature.
        from elementdemo_sdk.config import shared_config
        cfg = shared_config()
        if isinstance(cfg.get("feature"), dict) and "streaming" in cfg["feature"]:
            sdk = ElementdemoSDK.test(
                seed, runner.at_path({"feature": {"streaming": {"active": True}}}))
            got = []
            for item in sdk.Series(None).stream("list", None, None):
                if isinstance(item, list):
                    got.extend(item)
                else:
                    got.append(item)
            assert len(got) == 3

    def test_should_report_a_failed_stream(self):
        offline = {"net": {"offline": True}}
        with pytest.raises(Exception, match="offline"):
            list(ElementdemoSDK.test(offline, None).Series(None).stream("list", None, None))

        quiet = {"ctrl": {"throw": False}}
        list(ElementdemoSDK.test(offline, None).Series(None).stream("list", None, quiet))

        if "rbac" in (shared_config().get("feature") or {}):
            denied = ElementdemoSDK.test(
                None, runner.at_path({"feature": {"rbac": {"active": True, "deny": True}}}))
            with pytest.raises(Exception) as err:
                list(denied.Series(None).stream("list", None, None))
            assert "rbac_denied" == getattr(err.value, "code", None)

    def test_should_leave_the_callers_ctrl(self):
        explain = {}
        ctrl = {"explain": explain}
        list(ElementdemoSDK.test(None, None).Series(None).stream("list", None, {"ctrl": ctrl}))
        assert ["explain"] == list(ctrl.keys())
        assert explain is ctrl["explain"] and 0 < len(explain)

    def test_should_fire_pre_unexpected(self):
        hook = _FailHook()
        client = runner.extended_client({"feature": {"test": {"active": True}}, "extend": [hook]})
        with pytest.raises(Exception, match="hook failed"):
            client.Series(None).list(None, None)
        assert 0 < hook.unexpected

        fired = hook.unexpected
        assert client.Series(None).list(None, {"throw": False}) is None
        assert fired < hook.unexpected

    def test_should_validate_each_listed_record(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        opts = {"feature": {"validate": {"active": True, "request": False, "response": True}}}
        listed = ElementdemoSDK.test({"entity": {"series": {"v1": {"color": "x", "description": "x", "name": "x"}}}}, opts).Series(None).list(None, None)
        assert ["v1"] == [ent.data_get().get("id") for ent in listed]
        with pytest.raises(Exception) as err:
            ElementdemoSDK.test({"entity": {"series": {"v1": {"color": 1, "description": "x", "name": "x"}}}}, opts).Series(None).list(None, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_refuse_an_invalid_request(self):
        if "validate" not in (shared_config().get("feature") or {}):
            pytest.skip("feature not present in this SDK: validate")
        client = ElementdemoSDK.test(
            None, runner.at_path({"feature": {"validate": {"active": True}}}))
        with pytest.raises(Exception) as err:
            client.Series(None).list({"color": 1}, None)
        assert "validate_failed" == getattr(err.value, "code", None)

    def test_should_run_basic_flow(self):
        setup = _series_basic_setup(None)
        # Per-op sdk-test-control.json skip — basic test exercises a flow with
        # multiple ops; skipping any one skips the whole flow (steps depend
        # on each other).
        _live = setup.get("live", False)
        for _op in ["list", "load"]:
            _skip, _reason = runner.is_control_skipped("entityOp", "series." + _op, "live" if _live else "unit")
            if _skip:
                pytest.skip(_reason or "skipped via sdk-test-control.json")
                return
        client = setup["client"]
        if setup["live"]:
            _live_id = None if setup.get("synthetic_only") else setup["idmap"].get("series01")
            runner.live_pace()
            runner.live_existing(setup, LIVE_STRICT, "series",
                                 lambda: client.Series(None).list({}, None),
                                 "id", _live_id)

        # Bootstrap entity data from existing test data.
        series_ref01_data_raw = vs.items(helpers.to_map(
            vs.getpath(setup["data"], "existing.series")))
        series_ref01_data = None
        if len(series_ref01_data_raw) > 0:
            series_ref01_data = helpers.to_map(series_ref01_data_raw[0][1])

        if setup["live"]:
            runner.live_pace()
        # LIST
        series_ref01_ent = client.Series(None)
        series_ref01_match = {}

        series_ref01_list_result = series_ref01_ent.list(series_ref01_match, None)
        assert isinstance(series_ref01_list_result, list)

        if setup["live"]:
            runner.live_pace()
        # LOAD
        series_ref01_match_dt0 = {
            "id": series_ref01_data["id"],
        }
        series_ref01_data_dt0_loaded = series_ref01_ent.load(series_ref01_match_dt0, None)
        series_ref01_data_dt0_load_result = helpers.to_map(runner.entity_data(series_ref01_data_dt0_loaded))
        assert series_ref01_data_dt0_load_result is not None
        assert runner.live_same_id(series_ref01_data_dt0_load_result.get("id"), series_ref01_data["id"])



def _series_basic_setup(extra):
    runner.load_env_local()

    entity_data_file = os.path.join(_TEST_DIR, "../../.sdk/test/entity/series/SeriesTestData.json")
    with open(entity_data_file, "r", encoding="utf-8") as f:
        entity_data_source = f.read()

    entity_data = json.loads(entity_data_source)

    options = {}
    options["entity"] = entity_data.get("existing")

    client = ElementdemoSDK.test(options, runner.at_path(extra))

    # Generate idmap via transform.
    idmap = vs.transform(
        ["series01", "series02", "series03"],
        {
            "`$PACK`": ["", {
                "`$KEY`": "`$COPY`",
                "`$VAL`": ["`$FORMAT`", "upper", "`$COPY`"],
            }],
        }
    )

    # Whether *_ENTID supplied the idmap, read before env_override consumes
    # it: without it, the ids a live flow binds are the fixture's synthetic ones.
    _entid_env_raw = os.environ.get(
        "ELEMENTDEMO_TEST_SERIES_ENTID")
    _idmap_overridden = _entid_env_raw is not None and _entid_env_raw.strip().startswith("{")

    env = runner.env_override({
        "ELEMENTDEMO_TEST_SERIES_ENTID": idmap,
        "ELEMENTDEMO_TEST_LIVE": "FALSE",
        "ELEMENTDEMO_TEST_EXPLAIN": "FALSE",
        "ELEMENTDEMO_APIKEY": "",
        "ELEMENTDEMO_SERVER_ACCOUNT_ID": "",
    })

    idmap_resolved = helpers.to_map(
        env.get("ELEMENTDEMO_TEST_SERIES_ENTID"))
    if idmap_resolved is None:
        idmap_resolved = helpers.to_map(idmap)

    if env.get("ELEMENTDEMO_TEST_LIVE") == "TRUE":
        merged_opts = vs.merge([
            # FIRST, so the generated fields below win: sdk-test-control.json's
            # test.client.options adds to the live client, it does not
            # redirect it.
            runner.live_client_options(),
            {
                **runner.credential(env.get("ELEMENTDEMO_APIKEY")),
                "server": {"variable": {
                    "account_id": env.get("ELEMENTDEMO_SERVER_ACCOUNT_ID"),
                }},
            },
            extra or {},
        ])
        client = ElementdemoSDK(runner.at_path(helpers.to_map(merged_opts)))

    _live = env.get("ELEMENTDEMO_TEST_LIVE") == "TRUE"
    return {
        "client": client,
        "data": entity_data,
        "idmap": idmap_resolved,
        "env": env,
        "explain": env.get("ELEMENTDEMO_TEST_EXPLAIN") == "TRUE",
        "live": _live,
        "synthetic_only": _live and not _idmap_overridden,
        "now": int(time.time() * 1000),
    }
