import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  CORE_AVAILABLE_PRODUCT_IDS,
  INITIAL_ABOUT,
  INITIAL_CATEGORIES,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from './src/data/seedData';
import { isTransientOfflineError } from './src/lib/firebase';
import {
  buildAboutPayload,
  buildCategoryPayload,
  buildOfferPayload,
  buildProductPayload,
  buildSettingsPayload,
} from './src/lib/firestoreStore';

describe('Firestore Security Rules & Payload Invariants', () => {
  const rulesText = fs.readFileSync(
    path.resolve(process.cwd(), 'firestore.rules'),
    'utf-8',
  );

  it('enforces global default-deny and verified email admin checks', () => {
    assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
    assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
    assert.match(rulesText, /request\.auth\.token\.email == 'gnfofn9gr12@gmail\.com'/);
    assert.match(rulesText, /request\.auth\.token\.email == 'dala3kershak@gmail\.com'/);
  });

  it('locks PII collections (orders and messages) to admin-only reads and server-time creation', () => {
    assert.match(rulesText, /match \/orders\/\{orderId\}[\s\S]*?allow list: if isAdmin\(\);/);
    assert.match(rulesText, /match \/orders\/\{orderId\}[\s\S]*?incoming\(\)\.status == 'new'/);
    assert.match(rulesText, /match \/orders\/\{orderId\}[\s\S]*?incoming\(\)\.createdAt == request\.time;/);
    assert.match(rulesText, /match \/messages\/\{messageId\}[\s\S]*?allow list: if isAdmin\(\);/);
    assert.match(rulesText, /match \/messages\/\{messageId\}[\s\S]*?allow update: if false;/);
    assert.match(rulesText, /match \/reviews\/\{reviewId\}[\s\S]*?incoming\(\)\.createdAt == request\.time;/);
  });

  it('sanitizes all initial seed categories, products, offers, settings, and about payloads within schema limits', () => {
    const idRegex = /^[a-zA-Z0-9_-]+$/;

    for (const cat of INITIAL_CATEGORIES) {
      const payload = buildCategoryPayload(cat);
      assert.match(payload.id, idRegex);
      assert.ok(payload.name.length >= 1 && payload.name.length <= 80);
      assert.ok(payload.image.length >= 1 && payload.image.length <= 500);
      assert.ok(payload.sortOrder >= 0 && payload.sortOrder <= 1000);
    }

    for (const prod of INITIAL_PRODUCTS) {
      const payload = buildProductPayload(prod);
      assert.match(payload.id, idRegex);
      assert.match(payload.categoryId, idRegex);
      assert.ok(payload.name.length >= 1 && payload.name.length <= 120);
      assert.ok(payload.description.length <= 400);
      assert.ok(payload.price === null || (payload.price >= 0 && payload.price <= 100000));
      assert.ok(payload.image.length >= 1 && payload.image.length <= 500);
    }

    for (const offer of INITIAL_OFFERS) {
      const payload = buildOfferPayload(offer);
      assert.match(payload.id, idRegex);
      assert.ok(payload.title.length >= 1 && payload.title.length <= 120);
      assert.ok(payload.description.length <= 400);
    }

    const settingsPayload = buildSettingsPayload(INITIAL_SETTINGS);
    assert.ok(settingsPayload.brandName.length >= 1 && settingsPayload.brandName.length <= 80);
    assert.ok(settingsPayload.slogan.length >= 1 && settingsPayload.slogan.length <= 140);

    const aboutPayload = buildAboutPayload(INITIAL_ABOUT);
    assert.ok(aboutPayload.headline.length >= 3 && aboutPayload.headline.length <= 160);
    assert.ok(aboutPayload.homeSummary.length >= 10 && aboutPayload.homeSummary.length <= 450);
    assert.ok(aboutPayload.story.length >= 15 && aboutPayload.story.length <= 1200);
    assert.ok(aboutPayload.pillars.length >= 1 && aboutPayload.pillars.length <= 6);
  });

  it('rejects unsafe URLs and caps overly long strings in payload builders', () => {
    const prod = buildProductPayload({
      id: 'prod/bad..id',
      categoryId: 'cat-popular',
      name: 'أ'.repeat(200),
      description: 'ب'.repeat(600),
      price: -50,
      image: 'javascript:alert(1)',
      isAvailable: true,
    });
    assert.match(prod.id, /^[a-zA-Z0-9_-]+$/);
    assert.equal(prod.name.length, 120);
    assert.equal(prod.description.length, 400);
    assert.equal(prod.price, null);
    assert.ok(!prod.image.startsWith('javascript:'));
  });

  it('removes all grill items/copy and marks only kebda, mokh, kofta, and hawawshi available by default', () => {
    const grillPattern = /مشويات|كباب|شيش|الفحم|cat-grills/;

    assert.equal(
      INITIAL_CATEGORIES.some((c) => c.id === 'cat-grills' || grillPattern.test(c.name + c.tagline)),
      false,
    );
    assert.equal(
      INITIAL_PRODUCTS.some(
        (p) => p.categoryId === 'cat-grills' || grillPattern.test(p.name + p.description),
      ),
      false,
    );
    assert.equal(
      INITIAL_OFFERS.some((o) => grillPattern.test(o.title + o.subtitle + o.description)),
      false,
    );
    assert.equal(
      INITIAL_REVIEWS.some((r) => grillPattern.test(r.comment)),
      false,
    );
    assert.equal(
      grillPattern.test(
        INITIAL_ABOUT.headline +
          INITIAL_ABOUT.homeSummary +
          INITIAL_ABOUT.story +
          INITIAL_ABOUT.pillars.map((p) => p.title + p.description).join(' '),
      ),
      false,
    );

    const availableIds = INITIAL_PRODUCTS.filter((p) => p.isAvailable)
      .map((p) => p.id)
      .sort();
    const expectedIds = [...CORE_AVAILABLE_PRODUCT_IDS].sort();
    assert.equal(INITIAL_OFFERS.length, 0);
    assert.deepEqual(availableIds, expectedIds);
    assert.ok(availableIds.length > 0);
    assert.ok(INITIAL_PRODUCTS.some((p) => !p.isAvailable));
  });

  it('distinguishes transient Firestore offline errors from permission-denied errors', () => {
    assert.equal(isTransientOfflineError({ code: 'unavailable' }), true);
    assert.equal(
      isTransientOfflineError(new Error('Could not reach Cloud Firestore backend.')),
      true,
    );
    assert.equal(
      isTransientOfflineError(new Error('Failed to get document because the client is offline.')),
      true,
    );
    assert.equal(
      isTransientOfflineError({ code: 'permission-denied', message: 'Missing or insufficient permissions.' }),
      false,
    );
  });
});
