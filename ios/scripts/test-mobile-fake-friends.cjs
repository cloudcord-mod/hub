const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const esbuild = require("esbuild");

const workflow = fs.readFileSync(".github/workflows/cloudcord.yml", "utf8").replace(/\r/g, "");
const source = workflow.slice(workflow.indexOf("          type FakeRequest"), workflow.indexOf("          function savedFakeRequests"));
const compile = code => esbuild.transformSync(code, { loader: "ts", format: "cjs" }).code;

const me = "100000000000000001";
const otherAccount = "100000000000000002";
const target = "100000000000000003";
const realFriend = "100000000000000004";
const users = new Map([[target, { id: target, username: "test-user" }]]);
const relationships = new Map([[realFriend, 1]]);
let owner = me, writes = 0, read;
const rest = {
    get: () => new Promise(resolve => { read = resolve; }),
    put: async () => { writes++; },
    del: async () => { writes++; },
};
const events = [];
const context = {
    module: { exports: {} },
    settings: {},
    safeStore: name => name === "UserStore"
        ? { getCurrentUser: () => ({ id: owner }), getUser: id => users.get(id) }
        : { getRelationshipType: id => relationships.get(id) },
    extrasHttp: () => rest,
    initializeFakeProfile: async () => {},
    withTimeout: promise => promise,
    FluxDispatcher: { dispatch: event => {
        events.push(event);
        const { id, type } = event.relationship;
        if (event.type === "RELATIONSHIP_ADD") {
            assert.equal(event.cloudcordFakeFriend, true);
            assert.equal(event.shouldNotify, false);
            relationships.set(id, type);
        } else relationships.delete(id);
    } },
};
vm.createContext(context);
vm.runInContext(compile(source), context);
const { addFakeFriendById, removeFakeFriendById, savedFakeFriends } = context.module.exports;
const guard = { module: { exports: {} } };
vm.runInNewContext(compile(fs.readFileSync("desktop/client/src/utils/localRelationshipActions.ts", "utf8")), guard);
context.localRequestActions = guard.module.exports.installLocalRelationshipActions(rest,
    id => vm.runInContext("localFriendOwners", context).get(id) === owner && relationships.get(id) === 1,
    removeFakeFriendById);

(async () => {
    await assert.rejects(addFakeFriendById("not an ID"), /digits only/);
    await assert.rejects(addFakeFriendById(me), /someone else/);
    await assert.rejects(addFakeFriendById(realFriend), /already have a relationship/);
    await addFakeFriendById(target);
    assert.equal(savedFakeFriends()[0].id, target);
    assert.equal(relationships.get(target), 1);
    await assert.rejects(addFakeFriendById(target), /already/);
    assert.equal(events.length, 1);
    owner = otherAccount;
    assert.equal(savedFakeFriends().length, 0);
    const reading = addFakeFriendById("100000000000000005");
    await new Promise(resolve => setImmediate(resolve));
    owner = me;
    read({ body: { id: "100000000000000005" } });
    await assert.rejects(reading, /account changed/);
    relationships.delete(target);
    vm.runInContext("localFriendOwners.clear(); restoreFakeFriends()", context);
    assert.equal(relationships.get(target), 1);
    await assert.rejects(rest.put({ url: "/users/@me/relationships/" + target }), /device-only/);
    await rest.del({ url: "/users/@me/relationships/" + target });
    assert.equal(savedFakeFriends().length, 0);
    assert.equal(relationships.has(target), false);
    assert.equal(writes, 0);
    await rest.del({ url: "/users/@me/relationships/" + realFriend });
    assert.equal(writes, 1);
    console.log("Mobile FakeFriends: ID validation, local add and remove, account isolation and restart passed");
})().catch(error => { console.error(error); process.exitCode = 1; });
