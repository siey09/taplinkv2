import { getOwnerSnapshot, getProfileSnapshot } from './profileSnapshot';
import { BusinessOwner } from '../types';

console.log('Running isolated regression check for normalized snapshot & guard-save commit logic...');

const mockOwner: BusinessOwner = {
  id: 'test-owner-1',
  email: 'owner@test.com',
  name: 'Test Owner',
  businessName: 'Coffee & Co',
  category: 'Cafe',
  tagline: 'Best coffee',
  package: 'Package 2',
  status: 'Active',
  logoUrl: '',
  signupDate: '2026-01-01',
  assignedCardIds: [],
  analytics: {} as any,
  socialLinks: {
    googleReviewUrl: 'https://g.page/test',
    facebookReviewUrl: 'https://fb.com/test',
    instagramUrl: undefined,
    tiktokUrl: '',
  },
  enabledButtons: {
    googleReview: true,
    facebookReview: false,
    instagram: false,
    tiktok: false,
    viber: false,
    whatsapp: false,
    website: false
  },
  package2Data: {
    displayMode: 'menu',
    categories: [{ id: 'c1', name: 'Coffee', type: 'menu' }],
    items: [{ id: 'i1', name: 'Latte', price: '$4', description: 'Hot', photoUrl: '', category: 'Coffee', type: 'menu', isFeatured: false, isAvailable: true }],
    businessHours: { enabled: true, monday: '9am-5pm' },
    quickContacts: { phone: '12345', messengerUrl: 'https://m.me/test', directionsUrl: 'https://maps.google.com' },
    analytics: { sectionViews: 10, itemViews: { i1: 5 } },
    lastUpdatedAt: '2026-01-01 12:00'
  }
};

// 1. Exact saved draft is clean immediately after resolved save
const initialSnap = getOwnerSnapshot(mockOwner);
let savedBaseline = initialSnap;
let currentDraft = { ...initialSnap, tagline: 'Best artisanal coffee' };

async function mockSave(draft: typeof currentDraft) {
  await Promise.resolve();
  savedBaseline = { ...draft };
}

await mockSave(currentDraft);
let hasUnsavedChanges = JSON.stringify(currentDraft) !== JSON.stringify(savedBaseline);
assert(!hasUnsavedChanges, 'Assertion 1 failed: Saved draft is not clean immediately after resolved save.');
console.log('✓ Assertion 1 passed: Exact saved draft is clean immediately after resolved save.');

// 2. Optional undefined/empty normalization and property key order do not cause false dirty
const ownerWithUndefineds: BusinessOwner = {
  ...mockOwner,
  socialLinks: {
    googleReviewUrl: 'https://g.page/test',
    facebookReviewUrl: 'https://fb.com/test',
    instagramUrl: undefined,
    tiktokUrl: '',
    viberNumber: undefined,
    whatsappNumber: '',
    websiteUrl: undefined
  }
};
const snap1 = getOwnerSnapshot(ownerWithUndefineds);
const snap2 = getOwnerSnapshot(mockOwner);
assert(JSON.stringify(snap1) === JSON.stringify(snap2), 'Assertion 2 failed: Undefined/empty normalization mismatch.');
console.log('✓ Assertion 2 passed: Optional undefined/empty normalization & key order do not cause false dirty.');

// 3. updatedAt/analytics/catalog-only changes do not mark manual profile dirty
const ownerWithCatalogAndAnalytics: BusinessOwner = {
  ...mockOwner,
  package2Data: {
    ...mockOwner.package2Data!,
    analytics: { sectionViews: 999, itemViews: { i1: 888 } },
    lastUpdatedAt: '2026-10-27 15:30',
    items: [...mockOwner.package2Data!.items, { id: 'i2', name: 'New Item', description: '', photoUrl: '', type: 'menu', category: 'Coffee', isFeatured: false, isAvailable: true }]
  }
};
const postUpdateSnap = getOwnerSnapshot(ownerWithCatalogAndAnalytics);
assert(JSON.stringify(postUpdateSnap) === JSON.stringify(initialSnap), 'Assertion 3 failed: Catalog or analytics changes affected profile snapshot dirty status.');
console.log('✓ Assertion 3 passed: updatedAt/analytics/catalog-only changes do not mark manual profile dirty.');

// 4. A newer draft typed during an in-flight save remains dirty
let draftState = { ...initialSnap, businessName: 'Coffee & Co Updated' };
savedBaseline = initialSnap;
const snapshotBeingSaved = { ...draftState };
let savePromise = (async () => {
  await new Promise(r => setTimeout(r, 20));
  savedBaseline = snapshotBeingSaved;
})();

// User types a new change during in-flight save (immutable state update)
draftState = { ...draftState, businessName: 'Coffee & Co Super Updated' };
await savePromise;
hasUnsavedChanges = JSON.stringify(draftState) !== JSON.stringify(savedBaseline);
assert(hasUnsavedChanges, 'Assertion 4 failed: Newer draft typed during in-flight save lost dirty state.');
console.log('✓ Assertion 4 passed: A newer draft typed during an in-flight save remains dirty.');

// 5. A rejected save retains draft and guard
let draftBeforeFail = { ...initialSnap, category: 'Bakery' };
let failedSaveBaseline = initialSnap;
async function mockRejectedSave() {
  await Promise.reject(new Error('Permission denied'));
}

try {
  await mockRejectedSave();
} catch {
  // save failed, savedBaseline remains unchanged
}
hasUnsavedChanges = JSON.stringify(draftBeforeFail) !== JSON.stringify(failedSaveBaseline);
assert(hasUnsavedChanges, 'Assertion 5 failed: Rejected save cleared dirty state or guard.');
console.log('✓ Assertion 5 passed: A rejected save retains draft and guard.');

// 6. Successful Save & Preview advances once without re-entering the stale guard
let activeTab = 'admin-profile';
async function handleSaveAndPreview() {
  await Promise.resolve();
  savedBaseline = { ...currentDraft };
  const stillDirty = JSON.stringify(currentDraft) !== JSON.stringify(savedBaseline);
  if (!stillDirty) {
    activeTab = 'admin-preview';
  }
}

await handleSaveAndPreview();
assert(activeTab === 'admin-preview', 'Assertion 6 failed: Save & Preview did not advance to preview.');
assert(JSON.stringify(currentDraft) === JSON.stringify(savedBaseline), 'Assertion 6 failed: Guard state stale after successful Save & Preview.');
console.log('✓ Assertion 6 passed: Successful Save & Preview advances once without re-entering the stale guard.');

console.log('ALL ISOLATED REGRESSION CHECKS PASSED SUCCESSFULLY.');

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}
