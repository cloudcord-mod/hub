const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const { sharedProfileColorsEnabled } = require('./load-profile-appearance.cjs');
const workflow = fs.readFileSync('.github/workflows/cloudcord.yml', 'utf8');
const source = workflow.split("cat > src/core/ui/settings/pages/FakeProfile/index.tsx <<'TSX'")[1].split('\n          TSX')[0].replace(/^          /gm, '');
const compile = text => esbuild.transformSync(text, { loader: 'tsx' }).code;
let nitroState = { premiumTypeActual: 0, premiumTypeOverride: 2 }, nitroOwner = 'a', nitroEmits = 0;
const mobileExtras = { fakeNitro: false };
const nitro = vm.createContext({ extrasState: () => mobileExtras, findByStoreName: name => name === 'UserStore'
    ? { getCurrentUser: () => ({ id: nitroOwner }) }
    : { getState: () => nitroState, emitChange: () => nitroEmits++ } });
vm.runInContext(compile(source.slice(source.indexOf('let ownedNitroOverride:'), source.indexOf('function newGiftCode('))), nitro);
nitro.applyFakeNitro();
assert.equal(nitroState.premiumTypeOverride, 2, 'mobile off switch cannot erase another plugin override');
nitroState = { premiumTypeActual: 1, premiumTypeOverride: undefined };
mobileExtras.fakeNitro = true; nitro.applyFakeNitro(); nitro.applyFakeNitro();
assert.equal(nitroEmits, 1, 'unchanged mobile Nitro state does not create refresh loops');
mobileExtras.fakeNitro = false; nitro.applyFakeNitro();
assert.equal(nitroState.premiumTypeOverride, undefined, 'mobile switch restores its own prior state');
mobileExtras.fakeNitro = true; nitro.applyFakeNitro(); nitroState.premiumTypeActual = 2; nitro.applyFakeNitro();
assert.equal(nitroState.premiumTypeOverride, undefined, 'real Nitro acquisition removes the cosmetic mobile override');
nitroState = { premiumTypeActual: 0, premiumTypeOverride: 1 }; nitro.applyFakeNitro();
nitroOwner = 'b'; nitro.applyFakeNitro(); mobileExtras.fakeNitro = false; nitro.applyFakeNitro();
assert.equal(nitroState.premiumTypeOverride, undefined, 'account changes do not restore another account override');
const badgeHelper = source.slice(source.indexOf('function badgeLayoutKey('), source.indexOf('function applyBadgeLayout'));
const renderer = source.slice(source.indexOf('after("default", useBadgesModule'), source.indexOf('diagnostics.patches += 1;', source.indexOf('function connectBadgeRenderer')));
let callback;
let remote = false;
let enabled = true;
const context = vm.createContext({
    after: (_name, _module, fn) => { callback = fn; }, useBadgesModule: {},
    nativeBadgeRows: new Map(), refreshPublishedBadges() {},
    isRealProfileView: () => false,
    isCurrentUser: () => !remote, requestSharedProfile() {},
    getProfileOverride: () => ({ nitro: enabled, nitroLevel: 1, giftLevel: -1 }),
    cloudCordStaffBadge: () => null, shouldReplaceSharedBadges: () => false,
    shouldReplaceLocalBadges: () => false, remoteNitroEnabled: data => data?.nitro,
    localBadgesHidden: () => false, badgesHiddenFor: () => false, addOfficialBadge() {},
    preview: { enabled: true, nitroEnabled: true, nitroMonths: 12, giftLevel: -1 },
    NITRO_DURATIONS: [0, 12], NITRO_ICONS: [], BADGES: [], GIFT_LEVELS: [],
    nitroBadgeId: months => `premium_tenure_${months}_month_v2`,
    nitroSubscriberLabel: () => 'Nitro', milestoneIcon: () => 'icon',
    addRenderedBadge: (rows, id) => { if (id.startsWith('premium_tenure_')) rows.push({ id }); },
    serverBoostingLabel: () => '', boosterIcon: () => null,
    appendPublishedBadges: rows => rows
});
vm.runInContext(compile(badgeHelper + renderer), context);
const native = [{ id: 'premium' }, { id: 'premium_tenure_1_month_v2' }, { id: 'premium_early_supporter' }, { id: 'active_developer' }];
for (remote of [false, true]) {
    const result = callback([{ id: '123456789012345' }], native);
    // Fake badges now arrive in Discord's own profile data; the renderer leaves them as they are.
    assert.deepEqual(Array.from(result, row => row.id), native.map(row => row.id));
    assert.equal(result[0].profileUserId, undefined, 'Discord owns badge navigation for every account');
}
enabled = false;
context.preview.nitroEnabled = false;
for (remote of [false, true]) {
    assert.deepEqual(Array.from(callback([{ id: '123456789012345' }], native), row => row.id), native.map(row => row.id));
}
assert.equal(native.length, 4, 'Discord source badge arrays stay unchanged');
remote = false;
context.preview.nitroEnabled = true;
context.localBadgesHidden = () => true;
assert.deepEqual(Array.from(callback([{ id: '123456789012345' }], native), row => row.id), native.map(row => row.id), 'hiding device-only cosmetics must retain the real badge list');

const descriptionSource = fs.readFileSync('ios/runtime/src/lib/utils/badgeDescriptions.ts', 'utf8');
const badgeUtilities = { exports: {} };
vm.runInNewContext(esbuild.transformSync(descriptionSource, { loader: 'ts', format: 'cjs' }).code, {
    module: badgeUtilities, exports: badgeUtilities.exports
});
const { badgeDescriptionPreview, createBadgeDescriptionCache } = badgeUtilities.exports;
const badgeDetails = vm.createContext({
    rootSettings: { cloudcordBadgeInfo: { 9: '  ' } }, DIRECTORY_ONLY_BADGES: new Set(),
    badgeDescriptionPreview
});
vm.runInContext(compile(source.slice(source.indexOf('const KNOWN_BADGE_INFO:'), source.indexOf('// Save Discord'))), badgeDetails);
const goldBugHunter = { badge_id: 9, name: 'Golden Bug Hunter' };
const selectedBadge = new Map([[9, { description: 'Golden Bug Hunter' }]]);
const nextBadge = entry => badgeDetails.fakeDirectoryEntry(entry, { hidden: [9] }, selectedBadge);
assert.equal(nextBadge(goldBugHunter).info_label, 'Golden Bug Hunter', 'a cold cache still has badge text');
assert.equal(nextBadge({ ...goldBugHunter, badge_id: '9', info_label: '   ' }).hidden, true);
assert.equal(nextBadge({ ...goldBugHunter, info_label: '   ' }).info_label, 'Golden Bug Hunter');
badgeDetails.learnBadgeInfo([{ ...goldBugHunter, owned: true, info_label: ' Description fournie par Discord ' }]);
badgeDetails.learnBadgeInfo([{ ...goldBugHunter, owned: true, info_label: '   ' }]);
assert.equal(nextBadge(goldBugHunter).info_label, 'Description fournie par Discord', 'blank labels cannot overwrite a learned description');
assert.equal(nextBadge({ ...goldBugHunter, info_label: 'Description de cette fiche' }).info_label, 'Description de cette fiche');
const unrelated = { badge_id: 8, owned: true, info_label: 'Native description' };
assert.equal(nextBadge(unrelated), unrelated, 'genuine badges are unchanged');
assert.equal(nextBadge(goldBugHunter).description, 'Cosmetic badge\nRecognized for exceptional bug reporting.');
assert.equal(nextBadge({ ...goldBugHunter, owned: true }).description, undefined, 'real badges never get cosmetic fallback text');
assert.equal(nextBadge({ ...goldBugHunter, description: 'Localized native unlock criteria' }).description, 'Localized native unlock criteria');
for (const badgeId of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 22]) {
    const entry = badgeDetails.fakeDirectoryEntry({ badge_id: badgeId }, { hidden: [] }, new Map([[badgeId, { description: 'Subtitle' }]]));
    assert.match(entry.description, /^Cosmetic badge\n/);
}
assert.equal(badgeDescriptionPreview(100), undefined, 'badges without known criteria get no synthetic detail card');

const descriptionCache = createBadgeDescriptionCache();
const earned = Object.freeze({ badge_id: 11, description: '  Discord-supplied unlock text  ', info_label: 'Subtitle', is_earnable: false });
const sparse = Object.freeze({ badge_id: '11', description: '   ', info_label: 'New subtitle' });
descriptionCache.remember('viewer', 'owner', [earned]);
descriptionCache.remember('viewer', 'owner', [sparse]);
const restored = descriptionCache.restore('viewer', 'owner', sparse);
assert.equal(restored.description, earned.description);
assert.equal(restored.info_label, sparse.info_label, 'the lower card does not replace the subtitle');
assert.equal(restored.is_earnable, false, 'sparse responses retain Discord’s legacy state');
assert.equal(descriptionCache.restore('viewer', 'owner', { ...sparse, is_earnable: true }).is_earnable, true, 'an explicit native earnable state takes priority');
assert.equal(restored.badge_id, 11, 'the native Legacy and CTA lookups receive the numeric badge ID');
assert.equal(descriptionCache.restore('viewer', 'other', sparse).is_earnable, false, 'known catalog earnability also applies to other profiles');
assert.equal(descriptionCache.restore('viewer', 'other', { badge_id: 100 }).is_earnable, undefined, 'the cache does not add an unverified flag');
const openStaffCta = () => {};
const nativeCtas = new Map([[22, openStaffCta]]);
const staffEntry = descriptionCache.restore('viewer', 'owner', { badge_id: '22', description: 'Native staff criteria' });
assert.equal(nativeCtas.get(staffEntry.badge_id), openStaffCta);
assert.equal(nativeCtas.get(restored.badge_id), undefined, 'normalization does not add buttons to badges without one');
assert.equal(descriptionCache.restore('viewer', 'owner', { badge_id: 'cloudcord-custom', description: 'Custom' }).badge_id, 'cloudcord-custom');
descriptionCache.remember('viewer', 'owner', [{ badge_id: 11, is_earnable: true }]);
assert.equal(descriptionCache.restore('viewer', 'owner', sparse).is_earnable, true);
assert.equal(descriptionCache.restore('viewer', 'owner', sparse).description, earned.description);
assert.equal(sparse.description, '   ', 'native inputs are left intact');
assert.equal(descriptionCache.restore('viewer', 'other', sparse).description, undefined);
assert.equal(descriptionCache.restore('other-viewer', 'owner', sparse).description, undefined);
descriptionCache.remember('other-viewer', 'other', []);
assert.equal(descriptionCache.restore('viewer', 'owner', sparse).description, undefined, 'account changes discard cached details');


let emits = 0;
let fetches = 0;
let payload = { badges: [] };
const app = { currentState: 'active' };
const refreshContext = vm.createContext({ AppState: app, Date, JSON,
    fetch: async () => { fetches++; return { ok: true, json: async () => payload }; },
    safeStore: () => ({ emitChange: () => emits++ }) });
refreshContext.fetchProfileResponse = (...args) => refreshContext.fetch(...args);
const publishedSource = source.slice(source.indexOf('let publishedBadges:'), source.indexOf('const nativeBadgeRows'));
vm.runInContext(compile(publishedSource), refreshContext);
(async () => {
    app.currentState = 'background';
    await refreshContext.refreshPublishedBadges(true);
    assert.equal(fetches, 0);
    app.currentState = 'active';
    payload = { badges: [{ id: 'test', userId: '123', name: 'Test', icon: 'https://getcloudcord.com/v1/custom-badges/test.png' }] };
    await refreshContext.refreshPublishedBadges(true);
    assert.equal(emits, 2);
    await refreshContext.refreshPublishedBadges();
    assert.equal(fetches, 1);
    await refreshContext.refreshPublishedBadges(true);
    assert.equal(emits, 2, 'unchanged badges must not trigger store refreshes');
    let clears = 0;
    const confirmations = [];
    let profile = { bio: 'saved', nitro: false, primaryColor: 0, accentColor: 0xffffff };
    const own = vm.createContext({
        rootSettings: {}, preview: { primaryColor: '#000000', accentColor: '#ffffff' },
        fakeProfileEditorOpen: false, suppressOwnPullUntil: 0,
        customSocialValidationErrors: () => [], currentUserId: '123456789012345',
        Date, JSON, SHARED_PROFILE_API: 'https://example.test', BADGES: [],
        fetch: async () => ({ ok: true, json: async () => ({ profile }) }),
        normalizeProfileAppearance: () => ({}), mediaClearPending: () => false, sharedProfileColorsEnabled,
        remoteNitroEnabled: data => data.nitro === true, remoteReplaceBadges: () => false,
        colorHex: (value, fallback) => value ?? fallback, diagnostics: {},
        clearCache: () => clears++,
        setProfileSyncFeedback: (owner, phase) => confirmations.push([owner, phase]),
    });
    own.fetchProfileResponse = (...args) => own.fetch(...args);
    vm.runInContext(compile(source.slice(source.indexOf('async function pullOwnSharedProfile('), source.indexOf('const sharedProfileSeenAt'))), own);
    await own.pullOwnSharedProfile();
    assert.equal(clears, 1);
    assert.equal(own.preview.profileColorsEnabled, true, 'older synced profiles infer their color setting');
    assert.deepEqual(confirmations.at(-1), [own.currentUserId, 'confirmed']);
    own.pullOwnSharedProfile.lastAttempt = 0;
    await own.pullOwnSharedProfile();
    assert.equal(clears, 1, 'identical own profile must not replace observed settings or clear caches');
    assert.equal(confirmations.length, 2, 'a matching server copy can confirm sync without refreshing the profile');
    profile = { ...profile, bio: 'updated', profileColorsEnabled: false };
    own.pullOwnSharedProfile.lastAttempt = 0;
    await own.pullOwnSharedProfile();
    assert.equal(clears, 2, 'actual own profile changes must still apply');
    assert.equal(own.preview.bio, 'updated');
    assert.equal(own.preview.profileColorsEnabled, false, 'an explicit off setting wins over retained color values');
    let finish;
    own.fetch = () => new Promise(resolve => { finish = () => resolve({ ok: true, json: async () => ({ profile: { bio: 'late response', syncRevision: 10 } }) }); });
    own.pullOwnSharedProfile.lastAttempt = 0;
    const pending = own.pullOwnSharedProfile();
    own.preview = { ...own.preview, bio: 'new local edit', syncRevision: 11 };
    finish(); await pending;
    assert.equal(own.preview.bio, 'new local edit', 'mobile in-flight polls cannot overwrite edits made after the request');
    assert.equal(clears, 2);
    assert.equal(confirmations.length, 3, 'an outdated response cannot confirm a newer local edit');
    console.log('PASS real Nitro replaced locally/remotely, real badges preserved when disabled, background refresh suppressed and unchanged badge snapshots do not rerender');
})().catch(error => { console.error(error); process.exitCode = 1; });
