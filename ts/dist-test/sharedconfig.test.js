"use strict";
// Elementdemo SDK: the shared config after test-mode operations.
//
// Every client reads one config, so an operation that writes into it changes
// what each client after it reads. This file calls each operation at each
// endpoint, with every path and query parameter given, then compares.
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const node_assert_1 = require("node:assert");
const __1 = require("..");
(0, node_test_1.describe)('shared config', () => {
    (0, node_test_1.test)('test-mode operations leave it as built', async (t) => {
        const client = __1.ElementdemoSDK.test();
        const config = client._rootctx.config;
        const entities = new config.constructor().entity || {};
        if (0 === Object.keys(entities).length) {
            return t.skip('this SDK has no entity');
        }
        const accessor = {};
        for (const m of Object.getOwnPropertyNames(Object.getPrototypeOf(client))) {
            if (!/^[A-Z]/.test(m) || 'function' !== typeof client[m]) {
                continue;
            }
            let inst;
            try {
                inst = client[m]();
            }
            catch (e) {
                continue;
            }
            if (null != inst && 'string' === typeof inst.name) {
                accessor[inst.name] = m;
            }
        }
        let calls = 0;
        for (const name of Object.keys(entities).sort()) {
            if (null == accessor[name]) {
                continue;
            }
            for (const [opname, op] of Object.entries(entities[name].op || {})) {
                for (const point of op.points || []) {
                    const ent = client[accessor[name]]();
                    if ('function' !== typeof ent[opname]) {
                        continue;
                    }
                    const args = {};
                    for (const kind of ['params', 'query']) {
                        for (const arg of point.args?.[kind] || []) {
                            args[arg.name] = 'p1';
                        }
                    }
                    try {
                        await ent[opname](args);
                    }
                    catch (e) { }
                    calls++;
                }
            }
        }
        (0, node_assert_1.ok)(0 < calls, 'no operation was called');
        (0, node_assert_1.deepStrictEqual)(config, new config.constructor(), 'a test-mode operation changed the config every client shares');
    });
});
//# sourceMappingURL=sharedconfig.test.js.map