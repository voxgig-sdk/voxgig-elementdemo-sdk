

import Path from 'node:path'
import * as Fs from 'node:fs'
import { createHash } from 'node:crypto'

import { test, describe, afterEach } from 'node:test'
import assert from 'node:assert'
import { createLiveTransport } from '../../live-runner'
import { runLiveEntity } from '../../live-entity'


import { ElementdemoSDK, BaseFeature, config, stdutil } from '../../..'

import {
  envOverride,
  fileContent,
  liveClientOptions,
  liveDelay,
  loadEnvLocal,
  makeCtrl,
  makeMatch,
  makeReqdata,
  makeStepData,
  makeValid,
  maybeSkipControl,
} from '../../utility'
import { atPath, credential, extendedClient } from '../../utility/index'


loadEnvLocal(__dirname + '/../../../../.env.local')


describe('IsotopeEntity', async () => {

  // Per-test live pacing. Delay is read from sdk-test-control.json's
  // `test.live.delayMs`; only sleeps when ELEMENTDEMO_TEST_LIVE=TRUE.
  afterEach(liveDelay('ELEMENTDEMO_TEST_LIVE'))

  test('instance', async () => {
    const testsdk = ElementdemoSDK.test()
    const ent = testsdk.Isotope()
    assert(null != ent)
  })


  test('validate', async (t) => {
    if (null == (config as any).feature?.validate) {
      t.skip('feature not present in this SDK: validate')
      return
    }
    const client = ElementdemoSDK.test(undefined, atPath({ feature: { validate: { active: true } } }))
    await assert.rejects(client.Isotope().list({"element_id":1} as any),
      (err: any) => 'validate_failed' === err.code)
  })

  test('create-route', async () => {
    const client = ElementdemoSDK.test()
    const given: any = { element_id: "route101" }
    const dflt = ElementdemoSDK.test(undefined, atPath({ params: given }))
    for (const [ent, data] of [[client.Isotope(given), {}], [client.Isotope(), given], [dflt.Isotope(), {}]] as any[]) {
      const explain: any = {}
      await ent.create({ ...data }, { explain })
      for (const val of Object.values(given)) {
        assert(String(explain.fetchdef?.url).includes(String(val)), String(explain.fetchdef?.url))
      }
    }
  })

  test('direct-route', async () => {
    const given = { element_id: "route101" }
    const fetchdef: any = await ElementdemoSDK.test(undefined, atPath({ params: given }))
      .prepare({ path: "/element/{element_id}/isotope", method: 'GET' })
    for (const val of Object.values(given)) {
      assert(String(fetchdef?.url).includes(String(val)), String(fetchdef?.url ?? fetchdef))
    }
  })



  test('basic', async (t) => {

    const live = 'TRUE' === process.env.ELEMENTDEMO_TEST_LIVE
    for (const op of ['create', 'list', 'update', 'load', 'remove']) {
      if (!live && maybeSkipControl(t, 'entityOp', 'isotope.' + op, live)) return
    }

    
    const setup = basicSetup()
    if (setup.live) {
      return runLiveEntity(setup, JSON.parse("{\"active\":true,\"alias\":{\"field\":{}},\"fields\":{\"abundance\":{\"a\":true,\"fo\":\"float\",\"h\":\"Abundance\",\"n\":\"abundance\",\"r\":false,\"sh\":\"Natural abundance as a fraction, absent for synthetic isotopes.\",\"t\":\"`$NUMBER`\"},\"element_id\":{\"a\":true,\"h\":\"Element Id\",\"n\":\"element_id\",\"r\":true,\"sh\":\"Parent element identifier.\",\"t\":\"`$STRING`\"},\"halflife\":{\"a\":true,\"h\":\"Halflife\",\"n\":\"halflife\",\"r\":false,\"sh\":\"Half-life, absent for stable isotopes.\",\"t\":\"`$STRING`\"},\"id\":{\"a\":true,\"h\":\"Id\",\"n\":\"id\",\"r\":true,\"sh\":\"Isotope identifier, symbol dash mass number.\",\"t\":\"`$STRING`\"},\"mass\":{\"a\":true,\"fo\":\"float\",\"h\":\"Mass\",\"n\":\"mass\",\"r\":true,\"sh\":\"Isotopic mass in daltons.\",\"t\":\"`$NUMBER`\"},\"mass_number\":{\"a\":true,\"h\":\"Mass Number\",\"n\":\"mass_number\",\"r\":true,\"sh\":\"Total protons and neutrons.\",\"t\":\"`$INTEGER`\"},\"mode\":{\"a\":true,\"h\":\"Mode\",\"n\":\"mode\",\"r\":false,\"sh\":\"Primary decay mode, absent for stable isotopes.\",\"t\":\"`$STRING`\"},\"name\":{\"a\":true,\"h\":\"Name\",\"n\":\"name\",\"r\":true,\"sh\":\"Isotope name.\",\"t\":\"`$STRING`\"},\"product\":{\"a\":true,\"h\":\"Product\",\"n\":\"product\",\"r\":false,\"sh\":\"Primary decay product isotope, absent for stable isotopes.\",\"t\":\"`$STRING`\"},\"stable\":{\"a\":true,\"h\":\"Stable\",\"n\":\"stable\",\"r\":true,\"sh\":\"True if the isotope is stable.\",\"t\":\"`$BOOLEAN`\"}},\"id\":{\"field\":\"id\",\"name\":\"id\"},\"name\":\"isotope\",\"op\":{\"create\":{\"input\":\"data\",\"name\":\"create\",\"points\":[{\"a\":true,\"bf\":[\"steps\"],\"co\":{\"id\":\"POST /element/{element_id}/isotope/{isotope_id}/decay\",\"source\":\"openapi3\",\"version\":2},\"cr\":\"required\",\"g\":{\"params\":[{\"a\":true,\"k\":\"param\",\"n\":\"element_id\",\"or\":\"element_id\",\"r\":true,\"t\":\"`$STRING`\"},{\"a\":true,\"k\":\"param\",\"n\":\"id\",\"or\":\"isotope_id\",\"r\":true,\"t\":\"`$STRING`\"}]},\"k\":\"http\",\"m\":\"POST\",\"o\":\"/element/{element_id}/isotope/{isotope_id}/decay\",\"q\":{\"$action\":\"decay\",\"exist\":[\"element_id\",\"id\"]},\"r\":{\"param\":{\"isotope_id\":\"id\"}},\"rs\":{\"kind\":\"json\",\"media\":\"application/json\"},\"s\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"},{\"lit\":\"decay\"}],\"t\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"}},{\"a\":true,\"bf\":[\"abundance\",\"element_id\",\"halflife\",\"id\",\"mass\",\"mass_number\",\"mode\",\"name\",\"product\",\"stable\"],\"co\":{\"id\":\"POST /element/{element_id}/isotope\",\"source\":\"openapi3\",\"version\":2},\"cr\":\"required\",\"g\":{\"params\":[{\"a\":true,\"k\":\"param\",\"n\":\"element_id\",\"or\":\"element_id\",\"r\":true,\"t\":\"`$STRING`\"}]},\"k\":\"http\",\"m\":\"POST\",\"o\":\"/element/{element_id}/isotope\",\"q\":{\"exist\":[\"element_id\"]},\"r\":{},\"rs\":{\"kind\":\"json\",\"media\":\"application/json\"},\"s\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"}],\"t\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"}}]},\"list\":{\"input\":\"data\",\"name\":\"list\",\"points\":[{\"a\":true,\"co\":{\"id\":\"GET /element/{element_id}/isotope\",\"source\":\"openapi3\",\"version\":2},\"cr\":\"required\",\"g\":{\"params\":[{\"a\":true,\"k\":\"param\",\"n\":\"element_id\",\"or\":\"element_id\",\"r\":true,\"t\":\"`$STRING`\"}]},\"k\":\"http\",\"m\":\"GET\",\"o\":\"/element/{element_id}/isotope\",\"q\":{\"exist\":[\"element_id\"]},\"r\":{},\"rs\":{\"kind\":\"json\",\"media\":\"application/json\"},\"s\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"}],\"t\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"}}]},\"load\":{\"input\":\"data\",\"name\":\"load\",\"points\":[{\"a\":true,\"co\":{\"id\":\"GET /element/{element_id}/isotope/{isotope_id}\",\"source\":\"openapi3\",\"version\":2},\"cr\":\"required\",\"g\":{\"params\":[{\"a\":true,\"k\":\"param\",\"n\":\"element_id\",\"or\":\"element_id\",\"r\":true,\"t\":\"`$STRING`\"},{\"a\":true,\"k\":\"param\",\"n\":\"id\",\"or\":\"isotope_id\",\"r\":true,\"t\":\"`$STRING`\"}]},\"k\":\"http\",\"m\":\"GET\",\"o\":\"/element/{element_id}/isotope/{isotope_id}\",\"q\":{\"exist\":[\"element_id\",\"id\"]},\"r\":{\"param\":{\"isotope_id\":\"id\"}},\"rs\":{\"kind\":\"json\",\"media\":\"application/json\"},\"s\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"}],\"t\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"}}]},\"remove\":{\"input\":\"data\",\"name\":\"remove\",\"points\":[{\"a\":true,\"co\":{\"id\":\"DELETE /element/{element_id}/isotope/{isotope_id}\",\"source\":\"openapi3\",\"version\":2},\"cr\":\"required\",\"g\":{\"params\":[{\"a\":true,\"k\":\"param\",\"n\":\"element_id\",\"or\":\"element_id\",\"r\":true,\"t\":\"`$STRING`\"},{\"a\":true,\"k\":\"param\",\"n\":\"id\",\"or\":\"isotope_id\",\"r\":true,\"t\":\"`$STRING`\"}]},\"k\":\"http\",\"m\":\"DELETE\",\"o\":\"/element/{element_id}/isotope/{isotope_id}\",\"q\":{\"exist\":[\"element_id\",\"id\"]},\"r\":{\"param\":{\"isotope_id\":\"id\"}},\"s\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"}],\"t\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"}}]},\"update\":{\"input\":\"data\",\"name\":\"update\",\"points\":[{\"a\":true,\"bf\":[\"abundance\",\"element_id\",\"halflife\",\"id\",\"mass\",\"mass_number\",\"mode\",\"name\",\"product\",\"stable\"],\"co\":{\"id\":\"PUT /element/{element_id}/isotope/{isotope_id}\",\"source\":\"openapi3\",\"version\":2},\"cr\":\"required\",\"g\":{\"params\":[{\"a\":true,\"k\":\"param\",\"n\":\"element_id\",\"or\":\"element_id\",\"r\":true,\"t\":\"`$STRING`\"},{\"a\":true,\"k\":\"param\",\"n\":\"id\",\"or\":\"isotope_id\",\"r\":true,\"t\":\"`$STRING`\"}]},\"k\":\"http\",\"m\":\"PUT\",\"o\":\"/element/{element_id}/isotope/{isotope_id}\",\"q\":{\"exist\":[\"element_id\",\"id\"]},\"r\":{\"param\":{\"isotope_id\":\"id\"}},\"rs\":{\"kind\":\"json\",\"media\":\"application/json\"},\"s\":[{\"lit\":\"element\"},{\"var\":\"element_id\"},{\"lit\":\"isotope\"},{\"var\":\"id\"}],\"t\":{\"req\":\"`reqdata`\",\"res\":\"`body`\"}}]}},\"relations\":{\"ancestors\":[[{\"entity\":\"$.main.kit.entity.element\",\"kind\":\"param\"}]]},\"fact\":{\"desc\":{\"cell\":\"\",\"code\":\"\",\"codecell\":\"\",\"flat\":\"\",\"inline\":\"\",\"label\":\"\",\"link\":\"\",\"raw\":\"\",\"text\":\"\",\"vendor\":true}},\"name__orig\":\"isotope\",\"Name\":\"Isotope\",\"name_\":\"isotope\",\"name-\":\"isotope\",\"NAME\":\"ISOTOPE\"}"), JSON.parse("{\"active\":true,\"entity\":\"isotope\",\"kind\":\"basic\",\"name\":\"BasicIsotopeFlow\",\"param\":{},\"step\":[{\"a\":true,\"d\":{},\"i\":{\"ref\":\"isotope_ref01\"},\"m\":{\"element_id\":\"element01\"},\"o\":\"create\",\"s\":[],\"v\":[]},{\"a\":true,\"d\":{},\"i\":{},\"m\":{\"element_id\":\"element01\"},\"o\":\"list\",\"s\":[],\"v\":[{\"apply\":\"ItemExists\",\"def\":{\"ref\":\"isotope_ref01\"}}]},{\"a\":true,\"d\":{\"element_id\":\"element01\"},\"i\":{\"ref\":\"isotope_ref01\",\"srcdatavar\":\"isotope_ref01_data\",\"suffix\":\"_up0\",\"textfield\":\"halflife\"},\"m\":{},\"o\":\"update\",\"s\":[{\"apply\":\"TextFieldMark\",\"def\":{\"mark\":\"Mark01-isotope_ref01\"}}],\"v\":[]},{\"a\":true,\"d\":{},\"i\":{\"ref\":\"isotope_ref01\",\"srcdatavar\":\"isotope_ref01_data\",\"suffix\":\"_dt0\"},\"m\":{\"element_id\":\"element01\",\"id\":\"isotope01\"},\"o\":\"load\",\"s\":[],\"v\":[{\"apply\":\"TextFieldMark\",\"def\":{\"mark\":\"Mark01-isotope_ref01\"}}],\"route\":\"GET /element/{element_id}/isotope/{isotope_id}\",\"record\":{\"element_id\":\"element_id\"}},{\"a\":true,\"d\":{},\"i\":{\"ref\":\"isotope_ref01\",\"suffix\":\"_rm0\"},\"m\":{\"element_id\":\"element01\",\"id\":\"isotope01\"},\"o\":\"remove\",\"s\":[],\"v\":[]},{\"a\":true,\"d\":{},\"i\":{\"suffix\":\"_rt0\"},\"m\":{\"element_id\":\"element01\"},\"o\":\"list\",\"s\":[],\"v\":[{\"apply\":\"ItemNotExists\",\"def\":{\"ref\":\"isotope_ref01\"}}]}]}"), 'Isotope', JSON.parse("{\"POST /element/{element_id}/isotope/{isotope_id}/decay\":{\"protocol\":\"http\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"properties\":{\"steps\":{\"type\":\"integer\"}}}}}},\"parameters\":[{\"name\":\"element_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}},{\"name\":\"isotope_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}]},\"POST /element/{element_id}/isotope\":{\"protocol\":\"http\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"required\":[\"id\",\"element_id\",\"name\",\"mass_number\",\"mass\",\"stable\"],\"properties\":{\"id\":{\"type\":\"string\",\"description\":\"Isotope identifier, symbol dash mass number.\"},\"element_id\":{\"type\":\"string\",\"description\":\"Parent element identifier.\"},\"name\":{\"type\":\"string\",\"description\":\"Isotope name.\"},\"mass_number\":{\"type\":\"integer\",\"description\":\"Total protons and neutrons.\"},\"mass\":{\"type\":\"number\",\"format\":\"float\",\"description\":\"Isotopic mass in daltons.\"},\"stable\":{\"type\":\"boolean\",\"description\":\"True if the isotope is stable.\"},\"abundance\":{\"type\":\"number\",\"format\":\"float\",\"description\":\"Natural abundance as a fraction, absent for synthetic isotopes.\"},\"halflife\":{\"type\":\"string\",\"description\":\"Half-life, absent for stable isotopes.\"},\"mode\":{\"type\":\"string\",\"description\":\"Primary decay mode, absent for stable isotopes.\"},\"product\":{\"type\":\"string\",\"description\":\"Primary decay product isotope, absent for stable isotopes.\"}},\"x-ref\":\"#/components/schemas/Isotope\"}}}},\"parameters\":[{\"name\":\"element_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}]},\"GET /element/{element_id}/isotope\":{\"protocol\":\"http\",\"parameters\":[{\"name\":\"element_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}]},\"GET /element/{element_id}/isotope/{isotope_id}\":{\"protocol\":\"http\",\"parameters\":[{\"name\":\"element_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}},{\"name\":\"isotope_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}]},\"DELETE /element/{element_id}/isotope/{isotope_id}\":{\"protocol\":\"http\",\"parameters\":[{\"name\":\"element_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}},{\"name\":\"isotope_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}]},\"PUT /element/{element_id}/isotope/{isotope_id}\":{\"protocol\":\"http\",\"requestBody\":{\"required\":true,\"content\":{\"application/json\":{\"schema\":{\"type\":\"object\",\"required\":[\"id\",\"element_id\",\"name\",\"mass_number\",\"mass\",\"stable\"],\"properties\":{\"id\":{\"type\":\"string\",\"description\":\"Isotope identifier, symbol dash mass number.\"},\"element_id\":{\"type\":\"string\",\"description\":\"Parent element identifier.\"},\"name\":{\"type\":\"string\",\"description\":\"Isotope name.\"},\"mass_number\":{\"type\":\"integer\",\"description\":\"Total protons and neutrons.\"},\"mass\":{\"type\":\"number\",\"format\":\"float\",\"description\":\"Isotopic mass in daltons.\"},\"stable\":{\"type\":\"boolean\",\"description\":\"True if the isotope is stable.\"},\"abundance\":{\"type\":\"number\",\"format\":\"float\",\"description\":\"Natural abundance as a fraction, absent for synthetic isotopes.\"},\"halflife\":{\"type\":\"string\",\"description\":\"Half-life, absent for stable isotopes.\"},\"mode\":{\"type\":\"string\",\"description\":\"Primary decay mode, absent for stable isotopes.\"},\"product\":{\"type\":\"string\",\"description\":\"Primary decay product isotope, absent for stable isotopes.\"}},\"x-ref\":\"#/components/schemas/Isotope\"}}}},\"parameters\":[{\"name\":\"element_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}},{\"name\":\"isotope_id\",\"in\":\"path\",\"required\":true,\"schema\":{\"type\":\"string\"}}]}}"), { strict: LIVE_STRICT, t }, 'TRUE' === process.env.VOXGIG_GETONLY_GUARD ? {"isotope.create.0":"GET-only live run: needs POST /element/{element_id}/isotope/{isotope_id}/decay","isotope.update.2":"GET-only live run: needs PUT /element/{element_id}/isotope/{isotope_id}","isotope.remove.4":"GET-only live run: needs DELETE /element/{element_id}/isotope/{isotope_id}","isotope.list.5":"GET-only live run: checks a removal this run does not make"} : {})
    }
    const client = setup.client
    const struct = setup.struct

    const isempty = struct.isempty
    const select = struct.select


    // CREATE
    const isotope_ref01_ent = client.Isotope()
    let isotope_ref01_data = setup.data.new.isotope['isotope_ref01']
    isotope_ref01_data['element_id'] = setup.idmap['element01']

    isotope_ref01_data = (await isotope_ref01_ent.create(isotope_ref01_data)).data()
    assert(null != isotope_ref01_data.id)


    // LIST
    const isotope_ref01_match: any = {}
    isotope_ref01_match['element_id'] = setup.idmap['element01']

    const isotope_ref01_list = (await isotope_ref01_ent.list(isotope_ref01_match)).map((e: any) => e.data())

    assert(!isempty(select(isotope_ref01_list, { id: isotope_ref01_data.id })))


    // UPDATE
    const isotope_ref01_data_up0: any = {}
    isotope_ref01_data_up0.id = isotope_ref01_data.id
    isotope_ref01_data_up0['element_id'] = setup.idmap['element_id'] ?? setup.idmap['element01']

    const isotope_ref01_markdef_up0 = { name: 'halflife', value: 'Mark01-isotope_ref01_' + setup.now }
    ;(isotope_ref01_data_up0 as any)[isotope_ref01_markdef_up0.name] = isotope_ref01_markdef_up0.value

    const isotope_ref01_resdata_up0 = (await isotope_ref01_ent.update(isotope_ref01_data_up0)).data()
    assert(isotope_ref01_resdata_up0.id === isotope_ref01_data_up0.id)

    assert((isotope_ref01_resdata_up0 as any)[isotope_ref01_markdef_up0.name] === isotope_ref01_markdef_up0.value)


    // LOAD
    const isotope_ref01_match_dt0: any = {}
    isotope_ref01_match_dt0.id = isotope_ref01_data.id
    isotope_ref01_match_dt0['element_id'] = ['string', 'number', 'boolean'].includes(typeof isotope_ref01_data['element_id']) ?
      isotope_ref01_data['element_id'] : setup.idmap['element_id'] ?? setup.idmap['element01']
    const isotope_ref01_data_dt0 = (await isotope_ref01_ent.load(isotope_ref01_match_dt0)).data()
    assert(isotope_ref01_data_dt0.id === isotope_ref01_data.id)


    // REMOVE
    const isotope_ref01_match_rm0: any = { id: isotope_ref01_data.id }
    isotope_ref01_match_rm0['element_id'] = setup.idmap['element_id'] ?? setup.idmap['element01']
    if (!setup.live) {
      assert.strictEqual(((await isotope_ref01_ent.load(isotope_ref01_match_rm0)).data() as any).id, isotope_ref01_data.id)
    }
    await isotope_ref01_ent.remove(isotope_ref01_match_rm0)
    if (!setup.live) {
      await assert.rejects(isotope_ref01_ent.load(isotope_ref01_match_rm0), (err: any) => true === err.notFound)
    }
  

    // LIST
    const isotope_ref01_match_rt0: any = {}
    isotope_ref01_match_rt0['element_id'] = setup.idmap['element01']

    const isotope_ref01_list_rt0 = (await isotope_ref01_ent.list(isotope_ref01_match_rt0)).map((e: any) => e.data())

    assert(isempty(select(isotope_ref01_list_rt0, { id: isotope_ref01_data.id })))


  })

  // <[SLOT:file]>
})



// main.kit.test.live.strict is true (the default is true): a live
// request that fails, or a live test missing an input it needs,
// fails the test.
// An account with no record for a test to read skips it either way.
const LIVE_STRICT = true

function basicSetup(extra?: any) {
  // TODO: fix test def options
  const options: any = {} // null

  // TODO: needs test utility to resolve path
  const entityDataFile =
    Path.resolve(__dirname, 
      '../../../../.sdk/test/entity/isotope/IsotopeTestData.json')

  // TODO: file ready util needed?
  const entityDataSource = Fs.readFileSync(entityDataFile).toString('utf8')

  // TODO: need a xlang JSON parse utility in voxgig/struct with better error msgs
  const entityData = JSON.parse(entityDataSource)

  options.entity = entityData.existing

  let client = ElementdemoSDK.test(options, atPath(extra))
  const struct = client.utility().struct
  const merge = struct.merge
  const transform = struct.transform

  let idmap = transform(
    ['isotope01','isotope02','isotope03','element01','element02','element03'],
    {
      '`$PACK`': ['', {
        '`$KEY`': '`$COPY`',
        '`$VAL`': ['`$FORMAT`', 'upper', '`$COPY`']
      }]
    })

  const env = envOverride({
    'ELEMENTDEMO_TEST_ISOTOPE_ENTID': idmap,
    'ELEMENTDEMO_TEST_LIVE': 'FALSE',
    'ELEMENTDEMO_TEST_EXPLAIN': 'FALSE',
    'ELEMENTDEMO_APIKEY': '',
    'ELEMENTDEMO_SERVER_ACCOUNT_ID': "",
  })

  idmap = env['ELEMENTDEMO_TEST_ISOTOPE_ENTID']

  const live = 'TRUE' === env.ELEMENTDEMO_TEST_LIVE

  const transport = createLiveTransport()
  if (live) {
    const rawIds = process.env['ELEMENTDEMO_TEST_ISOTOPE_ENTID']
    idmap = rawIds && rawIds.trim() ? JSON.parse(rawIds) : {}
    if (!idmap || Array.isArray(idmap) || typeof idmap !== 'object') {
      throw new Error('Live ENTID must be a JSON object')
    }
    client = new ElementdemoSDK(atPath(merge([
      // FIRST, so the generated fields below win: sdk-test-control.json's
      // test.client.options adds to the live client, it does not redirect it.
      liveClientOptions(),
      {
        ...credential(env.ELEMENTDEMO_APIKEY),
        server: { variable: {
          account_id: env.ELEMENTDEMO_SERVER_ACCOUNT_ID,
        } },
      },
      // 'extra || {}', not a bare 'extra': struct.merge returns UNDEFINED when the
      // last entry is undefined, and basicSetup is normally called with no
      // argument at all - so a bare 'extra' silently discarded the apikey
      // and server values above and handed the SDK undefined. Harmless
      // while there was nothing in that object; not harmless now.
      extra || {},
      { system: { fetch: transport.fetch } }
    ])))
  }

  const setup = {
    idmap,
    env,
    options,
    client,
    struct,
    data: entityData,
    explain: 'TRUE' === env.ELEMENTDEMO_TEST_EXPLAIN,
    live,
    transport,
    now: Date.now(),
  }

  return setup
}
  
