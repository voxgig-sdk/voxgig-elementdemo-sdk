package core

import (
	"encoding/json"
	"math"
	"sync"
)

// The API model, emitted as data rather than as a composite literal: see
// sdkgen rung L1. Parsed by MakeConfig, and parsed once by SharedConfig.
const configJSON = "{\"main\":{\"name\":\"Elementdemo\",\"slug\":\"elementdemo\",\"version\":\"0.1.0\",\"target\":\"go\"},\"feature\":{\"debug\":{\"options\":{\"active\":false,\"max\":100,\"redact\":[\"authorization\",\"cookie\",\"set-cookie\",\"api-key\",\"apikey\",\"x-api-key\",\"idempotency-key\"],\"trace\":false},\"optspec\":{\"now\":\"`$FUNCTION`\",\"onEntry\":\"`$FUNCTION`\"},\"strict\":true,\"transport\":\"none\"},\"elementcard\":{\"options\":{\"active\":false,\"print\":false},\"optspec\":{},\"strict\":true,\"transport\":\"none\"},\"idempotency\":{\"options\":{\"active\":false,\"header\":\"Idempotency-Key\",\"methods\":[\"POST\",\"PUT\",\"PATCH\",\"DELETE\"],\"ops\":[\"create\",\"update\",\"remove\"]},\"optspec\":{\"keygen\":\"`$FUNCTION`\"},\"strict\":true,\"transport\":\"none\"},\"metrics\":{\"options\":{\"active\":false},\"optspec\":{\"now\":\"`$FUNCTION`\",\"sink\":\"`$FUNCTION`\"},\"strict\":true,\"transport\":\"none\"},\"paging\":{\"options\":{\"active\":false,\"next\":\"auto\",\"ops\":[\"list\"],\"variable\":{\"after\":\"after\",\"first\":\"first\"},\"param\":{\"cursor\":\"cursor\",\"limit\":\"limit\",\"page\":\"page\"},\"start\":1},\"optspec\":{\"limit\":\"`$NUMBER`\",\"ops\":\"`$LIST`\"},\"strict\":true,\"transport\":\"none\"},\"ratelimit\":{\"options\":{\"active\":false,\"rate\":5},\"optspec\":{\"burst\":\"`$NUMBER`\",\"now\":\"`$FUNCTION`\",\"sleep\":\"`$FUNCTION`\"},\"strict\":true,\"transport\":\"wrap\"},\"retry\":{\"options\":{\"active\":false,\"factor\":2,\"statuses\":[408,425,429,500,502,503,504],\"delay\":{\"max\":2000,\"min\":50},\"count\":2},\"optspec\":{\"jitter\":\"`$BOOLEAN`\",\"sleep\":\"`$FUNCTION`\"},\"strict\":true,\"transport\":\"wrap\"},\"secrets\":{\"options\":{\"active\":false,\"cache\":true,\"exchange\":{\"active\":false,\"grant\":\"refresh_token\",\"method\":\"POST\",\"path\":\"auth/token\",\"redirect\":\"refuse\",\"request\":\"refresh_token\",\"response\":\"access_token\",\"retries\":1,\"statuses\":[401],\"url\":\"\"},\"name\":\"\",\"providers\":[]},\"optspec\":{\"exchange\":{\"url\":[\"`$NOF`\",{\"min\":1},[\"`$EXACT`\",\"\"],[\"`$LIKE`\",\"^[Hh][Tt][Tt][Pp][Ss]?://[^/?#]\"],\"`$NIL`\"]}},\"strict\":true,\"transport\":\"wrap\"},\"test\":{\"options\":{\"active\":false},\"optspec\":{\"binary\":\"`$MAP`\",\"entity\":\"`$MAP`\",\"net\":{\"body\":\"`$MAP`\",\"errorTimes\":\"`$NUMBER`\",\"failStatus\":\"`$NUMBER`\",\"failTimes\":\"`$NUMBER`\",\"latency\":{\"max\":\"`$NUMBER`\",\"min\":\"`$NUMBER`\"},\"offline\":\"`$BOOLEAN`\",\"sleep\":\"`$FUNCTION`\"}},\"strict\":true,\"transport\":\"base\"},\"timeout\":{\"options\":{\"active\":false,\"ms\":30000},\"optspec\":{\"clearTimer\":\"`$FUNCTION`\",\"now\":\"`$FUNCTION`\",\"setTimer\":\"`$FUNCTION`\"},\"strict\":true,\"transport\":\"wrap\"}},\"options\":{\"base\":\"http://localhost:8902/api/{account_id}\",\"server\":{\"variable\":{\"account_id\":\"\"}},\"auth\":{\"prefix\":\"Bearer\"},\"headers\":{\"content-type\":\"application/json\"}},\"entity\":{\"element\":{\"fields\":[{\"name\":\"block\",\"title\":\"Block\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Orbital block, one of s, p, d, f.\"},{\"name\":\"discovered\",\"title\":\"Discovered\",\"type\":\"`$INTEGER`\",\"short\":\"Year of discovery, absent for elements known since antiquity.\"},{\"name\":\"group\",\"title\":\"Group\",\"type\":\"`$INTEGER`\",\"short\":\"Periodic table column, 1 to 18, absent for the f-block.\"},{\"name\":\"id\",\"title\":\"Id\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Element identifier, the lowercase symbol.\"},{\"name\":\"mass\",\"title\":\"Mass\",\"type\":\"`$NUMBER`\",\"req\":true,\"short\":\"Standard atomic weight in daltons.\",\"format\":\"float\"},{\"name\":\"name\",\"title\":\"Name\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Element name.\"},{\"name\":\"number\",\"title\":\"Number\",\"type\":\"`$INTEGER`\",\"req\":true,\"short\":\"Atomic number.\"},{\"name\":\"period\",\"title\":\"Period\",\"type\":\"`$INTEGER`\",\"req\":true,\"short\":\"Periodic table row, 1 to 7.\"},{\"name\":\"phase\",\"title\":\"Phase\",\"type\":\"`$STRING`\",\"short\":\"Phase at standard temperature and pressure.\"},{\"name\":\"series_id\",\"title\":\"Series Id\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Chemical series this element belongs to.\"},{\"name\":\"symbol\",\"title\":\"Symbol\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Chemical symbol.\"}],\"id\":{\"field\":\"id\",\"name\":\"id\"},\"name\":\"element\",\"op\":{\"create\":{\"input\":\"data\",\"name\":\"create\",\"points\":[{\"kind\":\"http\",\"method\":\"POST\",\"orig\":\"/element/{element_id}/ionize\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"id\"},{\"lit\":\"ionize\"}],\"parts\":[\"element\",\"{id}\",\"ionize\"],\"rename\":{\"param\":{\"element_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}],\"path\":[{\"name\":\"id\"}]},\"select\":{\"$action\":\"ionize\",\"exist\":[\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}},{\"kind\":\"http\",\"method\":\"POST\",\"orig\":\"/element\",\"segments\":[{\"lit\":\"element\"}],\"parts\":[\"element\"],\"rename\":{},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{},\"select\":{},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"list\":{\"input\":\"data\",\"name\":\"list\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/element\",\"segments\":[{\"lit\":\"element\"}],\"parts\":[\"element\"],\"rename\":{},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{},\"select\":{},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"load\":{\"input\":\"data\",\"name\":\"load\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/element/{element_id}\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"id\"}],\"parts\":[\"element\",\"{id}\"],\"rename\":{\"param\":{\"element_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"remove\":{\"input\":\"data\",\"name\":\"remove\",\"points\":[{\"kind\":\"http\",\"method\":\"DELETE\",\"orig\":\"/element/{element_id}\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"id\"}],\"parts\":[\"element\",\"{id}\"],\"rename\":{\"param\":{\"element_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"id\"]},\"credential\":\"required\"}]},\"update\":{\"input\":\"data\",\"name\":\"update\",\"points\":[{\"kind\":\"http\",\"method\":\"PUT\",\"orig\":\"/element/{element_id}\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"id\"}],\"parts\":[\"element\",\"{id}\"],\"rename\":{\"param\":{\"element_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]}},\"relations\":{\"ancestors\":[[{\"entity\":\"$.main.kit.entity.series\",\"kind\":\"body\",\"via\":\"series_id\"}]]}},\"group\":{\"fields\":[{\"name\":\"cas\",\"title\":\"Cas\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"CAS group designation.\"},{\"name\":\"id\",\"title\":\"Id\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Group identifier, g1 to g18.\"},{\"name\":\"name\",\"title\":\"Name\",\"type\":\"`$STRING`\",\"short\":\"Trivial name, where one exists.\"},{\"name\":\"number\",\"title\":\"Number\",\"type\":\"`$INTEGER`\",\"req\":true,\"short\":\"Group number, 1 to 18.\"}],\"id\":{\"field\":\"id\",\"name\":\"id\"},\"name\":\"group\",\"op\":{\"list\":{\"input\":\"data\",\"name\":\"list\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/group\",\"segments\":[{\"lit\":\"group\"}],\"parts\":[\"group\"],\"rename\":{},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{},\"select\":{},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"load\":{\"input\":\"data\",\"name\":\"load\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/group/{group_id}\",\"segments\":[{\"lit\":\"group\"},{\"var\":\"id\"}],\"parts\":[\"group\",\"{id}\"],\"rename\":{\"param\":{\"group_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"id\",\"orig\":\"group_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]}},\"relations\":{\"ancestors\":[]}},\"isotope\":{\"fields\":[{\"name\":\"abundance\",\"title\":\"Abundance\",\"type\":\"`$NUMBER`\",\"short\":\"Natural abundance as a fraction, absent for synthetic isotopes.\",\"format\":\"float\"},{\"name\":\"element_id\",\"title\":\"Element Id\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Parent element identifier.\"},{\"name\":\"halflife\",\"title\":\"Halflife\",\"type\":\"`$STRING`\",\"short\":\"Half-life, absent for stable isotopes.\"},{\"name\":\"id\",\"title\":\"Id\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Isotope identifier, symbol dash mass number.\"},{\"name\":\"mass\",\"title\":\"Mass\",\"type\":\"`$NUMBER`\",\"req\":true,\"short\":\"Isotopic mass in daltons.\",\"format\":\"float\"},{\"name\":\"mass_number\",\"title\":\"Mass Number\",\"type\":\"`$INTEGER`\",\"req\":true,\"short\":\"Total protons and neutrons.\"},{\"name\":\"mode\",\"title\":\"Mode\",\"type\":\"`$STRING`\",\"short\":\"Primary decay mode, absent for stable isotopes.\"},{\"name\":\"name\",\"title\":\"Name\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Isotope name.\"},{\"name\":\"product\",\"title\":\"Product\",\"type\":\"`$STRING`\",\"short\":\"Primary decay product isotope, absent for stable isotopes.\"},{\"name\":\"stable\",\"title\":\"Stable\",\"type\":\"`$BOOLEAN`\",\"req\":true,\"short\":\"True if the isotope is stable.\"}],\"id\":{\"field\":\"id\",\"name\":\"id\"},\"name\":\"isotope\",\"op\":{\"create\":{\"input\":\"data\",\"name\":\"create\",\"points\":[{\"kind\":\"http\",\"method\":\"POST\",\"orig\":\"/element/{element_id}/isotope/{isotope_id}/decay\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"},{\"lit\":\"decay\"}],\"parts\":[\"element\",\"{element_id}\",\"isotope\",\"{id}\",\"decay\"],\"rename\":{\"param\":{\"isotope_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"element_id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true},{\"name\":\"id\",\"orig\":\"isotope_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}],\"path\":[{\"name\":\"element_id\"},{\"name\":\"id\"}]},\"select\":{\"$action\":\"decay\",\"exist\":[\"element_id\",\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}},{\"kind\":\"http\",\"method\":\"POST\",\"orig\":\"/element/{element_id}/isotope\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"}],\"parts\":[\"element\",\"{element_id}\",\"isotope\"],\"rename\":{},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"element_id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"element_id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"list\":{\"input\":\"data\",\"name\":\"list\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/element/{element_id}/isotope\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"}],\"parts\":[\"element\",\"{element_id}\",\"isotope\"],\"rename\":{},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"element_id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"element_id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"load\":{\"input\":\"data\",\"name\":\"load\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/element/{element_id}/isotope/{isotope_id}\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"}],\"parts\":[\"element\",\"{element_id}\",\"isotope\",\"{id}\"],\"rename\":{\"param\":{\"isotope_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"element_id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true},{\"name\":\"id\",\"orig\":\"isotope_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"element_id\",\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"remove\":{\"input\":\"data\",\"name\":\"remove\",\"points\":[{\"kind\":\"http\",\"method\":\"DELETE\",\"orig\":\"/element/{element_id}/isotope/{isotope_id}\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"}],\"parts\":[\"element\",\"{element_id}\",\"isotope\",\"{id}\"],\"rename\":{\"param\":{\"isotope_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"element_id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true},{\"name\":\"id\",\"orig\":\"isotope_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"element_id\",\"id\"]},\"credential\":\"required\"}]},\"update\":{\"input\":\"data\",\"name\":\"update\",\"points\":[{\"kind\":\"http\",\"method\":\"PUT\",\"orig\":\"/element/{element_id}/isotope/{isotope_id}\",\"segments\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"}],\"parts\":[\"element\",\"{element_id}\",\"isotope\",\"{id}\"],\"rename\":{\"param\":{\"isotope_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"element_id\",\"orig\":\"element_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true},{\"name\":\"id\",\"orig\":\"isotope_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"element_id\",\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]}},\"relations\":{\"ancestors\":[[{\"entity\":\"$.main.kit.entity.element\",\"kind\":\"param\"}]]}},\"series\":{\"fields\":[{\"name\":\"color\",\"title\":\"Color\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Display color used by the element card renderer.\"},{\"name\":\"description\",\"title\":\"Description\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"One-line description of the series.\"},{\"name\":\"id\",\"title\":\"Id\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Series identifier.\"},{\"name\":\"name\",\"title\":\"Name\",\"type\":\"`$STRING`\",\"req\":true,\"short\":\"Series name.\"}],\"id\":{\"field\":\"id\",\"name\":\"id\"},\"name\":\"series\",\"op\":{\"list\":{\"input\":\"data\",\"name\":\"list\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/series\",\"segments\":[{\"lit\":\"series\"}],\"parts\":[\"series\"],\"rename\":{},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{},\"select\":{},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]},\"load\":{\"input\":\"data\",\"name\":\"load\",\"points\":[{\"kind\":\"http\",\"method\":\"GET\",\"orig\":\"/series/{series_id}\",\"segments\":[{\"lit\":\"series\"},{\"var\":\"id\"}],\"parts\":[\"series\",\"{id}\"],\"rename\":{\"param\":{\"series_id\":\"id\"}},\"transform\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"},\"args\":{\"params\":[{\"name\":\"id\",\"orig\":\"series_id\",\"type\":\"`$STRING`\",\"kind\":\"param\",\"reqd\":true}]},\"select\":{\"exist\":[\"id\"]},\"credential\":\"required\",\"response\":{\"kind\":\"json\",\"media\":\"application/json\"}}]}},\"relations\":{\"ancestors\":[]}}},\"servers\":[{\"name\":\"0\",\"url\":\"http://localhost:8902/api/{account_id}\",\"variables\":{\"account_id\":\"\"}}],\"needs\":[\"access.token\"],\"schemes\":[{\"name\":\"bearerAuth\",\"kind\":\"bearer\",\"slot\":{\"token\":\"token\"},\"credential\":[],\"needs\":[\"access.token\"],\"auth\":{\"prefix\":\"Bearer\"}}],\"sets\":[{\"name\":\"bearerAuth\",\"scheme\":[{\"name\":\"bearerAuth\",\"kind\":\"bearer\",\"slot\":{\"token\":\"token\"},\"auth\":{\"prefix\":\"Bearer\",\"in\":\"header\",\"name\":\"Authorization\"},\"exchange\":{\"method\":\"POST\",\"path\":\"auth/token\",\"request\":\"refresh_token\",\"response\":\"access_token\"}}],\"option\":[\"token\"],\"credential\":[]}]}"

// json.Unmarshal decodes EVERY JSON number as float64, but the literal
// representation emits an integer token as an untyped constant that lands in
// map[string]any as an int. MakeConfig is public API and consumers type-assert
// against it, so the two representations must not disagree about the type of
// a whole number just because the model crossed a size threshold.
//
// Whole values become int; anything fractional, or too large to be exact in a
// float64, stays float64 - which is what the literal branch does too.
func configNormalise(val any) any {
	switch v := val.(type) {
	case map[string]any:
		for k, c := range v {
			v[k] = configNormalise(c)
		}
		return v
	case []any:
		for i, c := range v {
			v[i] = configNormalise(c)
		}
		return v
	case float64:
		if v == math.Trunc(v) && math.Abs(v) <= 1<<53 {
			return int(v)
		}
		return v
	}
	return val
}

// MakeConfig parses a fresh, fully materialised config map. Every call
// re-parses, so prefer SharedConfig unless you need a private copy you
// intend to mutate.
func MakeConfig() map[string]any {
	var out map[string]any
	if err := json.Unmarshal([]byte(configJSON), &out); err != nil {
		// Unreachable: the constant is generated by json.Marshal's
		// counterpart and never edited by hand. Panic rather than return a
		// silently empty config, which would fail far from the cause.
		panic("Elementdemo: embedded config is not valid JSON: " + err.Error())
	}
	out, _ = configNormalise(out).(map[string]any)
	return out
}

// The plugin definitions the model selected per feature, as []any so a
// feature package can consume them without core naming its types. Empty
// when no active feature declares active plugin groups for this target.
var featurePlugins = map[string][]any{
}

// FeaturePlugins is the definitions list for one feature's chain.
func FeaturePlugins(name string) []any {
	return featurePlugins[name]
}

var (
	sharedConfigOnce sync.Once
	sharedConfigVal  map[string]any
)

// SharedConfig returns the process-wide config, built once on first use.
// The SDK reads the config on every request and never writes to it, so one
// instance is shared by every client rather than rebuilt per client.
//
// The returned map is shared: treat it as read-only. Callers that need to
// mutate should use MakeConfig, which always returns a fresh copy.
func SharedConfig() map[string]any {
	sharedConfigOnce.Do(func() {
		sharedConfigVal = MakeConfig()
	})
	return sharedConfigVal
}

func makeFeature(name string) Feature {
	switch name {
	case "debug":
		if NewDebugFeatureFunc != nil {
			return NewDebugFeatureFunc()
		}
	case "elementcard":
		if NewElementcardFeatureFunc != nil {
			return NewElementcardFeatureFunc()
		}
	case "idempotency":
		if NewIdempotencyFeatureFunc != nil {
			return NewIdempotencyFeatureFunc()
		}
	case "metrics":
		if NewMetricsFeatureFunc != nil {
			return NewMetricsFeatureFunc()
		}
	case "paging":
		if NewPagingFeatureFunc != nil {
			return NewPagingFeatureFunc()
		}
	case "ratelimit":
		if NewRatelimitFeatureFunc != nil {
			return NewRatelimitFeatureFunc()
		}
	case "retry":
		if NewRetryFeatureFunc != nil {
			return NewRetryFeatureFunc()
		}
	case "secrets":
		if NewSecretsFeatureFunc != nil {
			return NewSecretsFeatureFunc()
		}
	case "test":
		if NewTestFeatureFunc != nil {
			return NewTestFeatureFunc()
		}
	case "timeout":
		if NewTimeoutFeatureFunc != nil {
			return NewTimeoutFeatureFunc()
		}
	default:
		if NewBaseFeatureFunc != nil {
			return NewBaseFeatureFunc()
		}
	}
	return nil
}
