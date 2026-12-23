const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict'), esbuild = require('esbuild');
const source = fs.readFileSync('src/sincordplugins/fakeProfile/extras.tsx', 'utf8');
const user = { id: 'me', username: 'User' }, role = { id: 'local-role', hoist: true, position: 100, name: 'Local' };
const higherRole = { id: 'higher-role', hoist: true, position: 101, name: 'Higher' };
let enabled = true, joined = true, member = null;
const rolesOf = () => [higherRole, role];
const stores = { GuildMemberStore: { getMember: () => member, getSelfMember: () => null }, UserStore: { getCurrentUser: () => user, getUser: () => user },
    GuildStore: { getGuild: () => joined ? { id: 'guild' } : null }, PresenceStore: { getStatus: () => 'online', getActivities: () => [] } };
const ctx = vm.createContext({ ...stores, boostFor: () => enabled ? { roles: [role.id] } : null, rolesOf, fakeMember: (_guild, row) => row });
const code = source.slice(source.indexOf('const listCache ='), source.indexOf('// Visual ownership:'));
vm.runInContext(esbuild.transformSync(code, { loader: 'ts' }).code, ctx);
const original = { rows: [{ type: 'GROUP', id: 'online' }, { type: 'MEMBER', userId: 'other' }], groups: [{ id: 'online', count: 2 }] };
const result = ctx.regroupMemberList('guild', original);
assert.notEqual(result, original);
assert.equal(result.rows.filter(row => row.userId === 'me').length, 1, 'an unloaded own row is reconstructed');
assert.equal(result.rows[0].id, role.id);
assert.equal(result.rows[1].userId, 'me');
assert.equal(result.groups.find(group => group.id === 'online').count, 1);
assert.equal(original.rows.length, 2, 'native rows remain untouched');
assert.equal(ctx.regroupMemberList('guild', original), result, 'repeat reads do not destabilize the member list');
joined = false;
const unavailable = { ...original }; assert.equal(ctx.regroupMemberList('guild', unavailable), unavailable);
joined = true; enabled = false; assert.equal(ctx.regroupMemberList('guild', original), original);
enabled = true;
const workflow = fs.readFileSync('../../.github/workflows/cloudcord.yml', 'utf8');
const start = workflow.indexOf('          function selfMemberRow(');
const mobile = workflow.slice(start, workflow.indexOf('          // ---- Visual roles:', start)).replace(/^          /gm, '');
const phone = vm.createContext({ findByStoreName: name => stores[name] });
vm.runInContext(esbuild.transformSync(mobile, { loader: 'ts' }).code, phone);
assert.equal(phone.selfMemberRow('guild', 'me').userId, 'me');
joined = false; assert.equal(phone.selfMemberRow('guild', 'me'), null);
joined = true;
Object.assign(phone, { currentUserId: user.id, boostFor: ctx.boostFor, rolesOf, fakeMember: ctx.fakeMember });
const mobileGrouping = workflow.slice(workflow.indexOf('          const listCache ='), workflow.indexOf('          // Visual ownership:')).replace(/^          /gm, '');
vm.runInContext(esbuild.transformSync(mobileGrouping, { loader: 'ts' }).code, phone);

// The member already has the local role in its metadata. Its rendered row
// still belongs to Online and must move into the existing role section.
for (const runtime of [ctx, phone]) {
    const nested = Object.freeze({ user: user, roles: Object.freeze([role.id]), hoistRoleId: role.id });
    const ownRow = Object.freeze({ type: 'MEMBER', member: nested, hoistRoleId: role.id });
    const otherRoleMember = { type: 'MEMBER', userId: 'role-member' };
    const otherOnlineMember = { type: 'MEMBER', userId: 'online-member' };
    const roleHeader = { type: 'GROUP', id: role.id };
    const onlineHeader = { type: 'GROUP', id: 'online' };
    const group = Object.freeze({ id: role.id, count: 1, title: role.name });
    const snapshot = Object.freeze({
        rows: Object.freeze([roleHeader, otherRoleMember, onlineHeader, ownRow, otherOnlineMember]),
        groups: Object.freeze([group, { id: 'online', count: 2 }]),
        version: 1
    });
    const regrouped = runtime.regroupMemberList('guild', snapshot);
    assert.equal(regrouped.rows[0], roleHeader);
    assert.equal(regrouped.rows[1].member.user.id, user.id);
    assert.equal(regrouped.rows[1].member.hoistRoleId, role.id);
    assert.equal(regrouped.rows[2], otherRoleMember);
    assert.equal(regrouped.rows[3], onlineHeader);
    assert.equal(regrouped.rows[4], otherOnlineMember);
    assert.equal(regrouped.groups[0].count, 2);
    assert.equal(regrouped.groups[0].title, role.name);
    assert.equal(regrouped.groups[1].count, 1);
    assert.equal(snapshot.rows[3], ownRow);
    assert.equal(runtime.regroupMemberList('guild', snapshot), regrouped);
    assert.equal(runtime.regroupMemberList('guild', regrouped), regrouped);

    const newGroup = runtime.regroupMemberList('guild', {
        rows: [onlineHeader, ownRow],
        groups: [{ id: 'online', count: 1 }]
    });
    assert.deepEqual(Array.from(newGroup.groups, group => [group.id, group.count]), [[role.id, 1]]);
    assert.equal(newGroup.rows[1].member.user.id, user.id);

    const higherGroup = { rows: [{ type: 'GROUP', id: higherRole.id }, ownRow] };
    assert.equal(runtime.regroupMemberList('guild', higherGroup), higherGroup);
}
console.log('PASS desktop/mobile unloaded self rows, local role grouping, native immutability and stable snapshots');
