import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BRAND_ASSETS,
  CORE_AVAILABLE_PRODUCT_IDS,
  INITIAL_ABOUT,
  INITIAL_CATEGORIES,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
  REMOVED_GRILL_CATEGORY_IDS,
  REMOVED_GRILL_OFFER_IDS,
  REMOVED_GRILL_PRODUCT_IDS,
} from '../data/seedData';
import type {
  AboutContent,
  AboutPillar,
  Category,
  ContactMessage,
  CustomerReview,
  Offer,
  Order,
  OrderItemSnapshot,
  OrderStatus,
  Product,
  ProductVariant,
  RestaurantSettings,
} from '../types/restaurant';
import { sanitizeUrl } from '../utils/commerce';
import {
  ADMIN_EMAILS,
  db,
  handleFirestoreError,
  isTransientOfflineError,
  OperationType,
} from './firebase';

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function cleanPrice(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0 || num > 100000) return null;
  return Math.round(num * 100) / 100;
}

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${randomPart}`;
}

function toIsoDate(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    try {
      return (value as Timestamp).toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (typeof value === 'string' && value.length > 0) return value;
  return new Date().toISOString();
}

function sanitizeVariants(raw?: ProductVariant[]): ProductVariant[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const out: ProductVariant[] = [];
  for (const v of raw.slice(0, 8)) {
    const label = cleanStr(v.label, 40);
    const price = cleanPrice(v.price);
    if (!label || price === null) continue;
    out.push({
      id: cleanStr(v.id, 40).replace(/[^a-zA-Z0-9_-]/g, '') || generateSafeId('var'),
      label,
      price,
    });
  }
  return out.length > 0 ? out : null;
}

export function buildCategoryPayload(cat: Category): Category {
  return {
    id: cleanStr(cat.id, 80).replace(/[^a-zA-Z0-9_-]/g, '') || generateSafeId('cat'),
    slug: cleanStr(cat.slug, 80) || `cat-${Date.now()}`,
    name: cleanStr(cat.name, 80),
    tagline: cleanStr(cat.tagline, 160),
    image: sanitizeUrl(cleanStr(cat.image, 500)) || BRAND_ASSETS.dishKoftaKebab,
    sortOrder: Number.isFinite(cat.sortOrder) ? Math.max(0, Math.min(1000, cat.sortOrder)) : 1,
  };
}

export function buildProductPayload(prod: Product) {
  const cleanVariants = sanitizeVariants(prod.variants);
  const base = {
    id: cleanStr(prod.id, 80).replace(/[^a-zA-Z0-9_-]/g, '') || generateSafeId('prod'),
    categoryId: cleanStr(prod.categoryId, 80).replace(/[^a-zA-Z0-9_-]/g, ''),
    name: cleanStr(prod.name, 120),
    description: cleanStr(prod.description, 400),
    price: cleanPrice(prod.price),
    image: sanitizeUrl(cleanStr(prod.image, 500)) || BRAND_ASSETS.dishKoftaKebab,
    isBestSeller: Boolean(prod.isBestSeller),
    isAvailable: Boolean(prod.isAvailable),
  };
  return cleanVariants ? { ...base, variants: cleanVariants } : base;
}

export function buildOfferPayload(offer: Offer): Offer {
  return {
    id: cleanStr(offer.id, 80).replace(/[^a-zA-Z0-9_-]/g, '') || generateSafeId('offer'),
    title: cleanStr(offer.title, 120),
    subtitle: cleanStr(offer.subtitle, 120),
    description: cleanStr(offer.description, 400),
    discountBadge: cleanStr(offer.discountBadge, 40),
    originalPrice: cleanPrice(offer.originalPrice),
    offerPrice: cleanPrice(offer.offerPrice),
    image: sanitizeUrl(cleanStr(offer.image, 500)) || BRAND_ASSETS.dishHawawshi,
    isActive: Boolean(offer.isActive),
    featured: Boolean(offer.featured),
  };
}

export function buildSettingsPayload(settings: RestaurantSettings): RestaurantSettings {
  return {
    brandName: cleanStr(settings.brandName, 80) || INITIAL_SETTINGS.brandName,
    slogan: cleanStr(settings.slogan, 140) || INITIAL_SETTINGS.slogan,
    managerName: cleanStr(settings.managerName, 100),
    whatsappNumber: cleanStr(settings.whatsappNumber, 30),
    phoneNumber: cleanStr(settings.phoneNumber, 30),
    walletNumber: cleanStr(settings.walletNumber, 30),
    address: cleanStr(settings.address, 240),
    mapsUrl: sanitizeUrl(cleanStr(settings.mapsUrl, 300)),
    deliveryFee: cleanPrice(settings.deliveryFee),
    workingHours: cleanStr(settings.workingHours, 120),
    facebookUrl: sanitizeUrl(cleanStr(settings.facebookUrl, 300)),
    instagramUrl: sanitizeUrl(cleanStr(settings.instagramUrl, 300)),
    tiktokUrl: sanitizeUrl(cleanStr(settings.tiktokUrl, 300)),
  };
}

export function buildAboutPayload(about: AboutContent): AboutContent {
  const pillars: AboutPillar[] = Array.isArray(about.pillars)
    ? about.pillars
        .slice(0, 6)
        .map((p) => ({
          title: cleanStr(p.title, 80),
          description: cleanStr(p.description, 260),
        }))
        .filter((p) => p.title.length > 0 && p.description.length > 0)
    : INITIAL_ABOUT.pillars;

  return {
    eyebrow: cleanStr(about.eyebrow, 120) || INITIAL_ABOUT.eyebrow,
    headline: cleanStr(about.headline, 160) || INITIAL_ABOUT.headline,
    homeSummary: cleanStr(about.homeSummary, 450) || INITIAL_ABOUT.homeSummary,
    story: cleanStr(about.story, 1200) || INITIAL_ABOUT.story,
    quote: cleanStr(about.quote, 220),
    heroImage: sanitizeUrl(cleanStr(about.heroImage, 500)) || BRAND_ASSETS.shopSignboard,
    valuesHeading: cleanStr(about.valuesHeading, 160) || INITIAL_ABOUT.valuesHeading,
    pillars: pillars.length > 0 ? pillars : INITIAL_ABOUT.pillars,
  };
}

// ---------------- Real-Time Public Subscriptions ----------------
export function subscribeCategories(
  onData: (categories: Category[]) => void,
  onEmpty: () => void,
): Unsubscribe {
  const path = 'categories';
  const q = query(collection(db, path), orderBy('sortOrder', 'asc'));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onEmpty();
        return;
      }
      const list = snap.docs.map((d) => d.data() as Category);
      onData(list);
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onEmpty: () => void,
): Unsubscribe {
  const path = 'products';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      if (snap.empty) {
        onEmpty();
        return;
      }
      const list = snap.docs.map((d) => d.data() as Product);
      onData(list);
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeOffers(
  onData: (offers: Offer[]) => void,
  onEmpty: () => void,
): Unsubscribe {
  const path = 'offers';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      if (snap.empty) {
        onEmpty();
        return;
      }
      const list = snap.docs.map((d) => d.data() as Offer);
      onData(list);
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeReviews(
  onData: (reviews: CustomerReview[]) => void,
  onEmpty: () => void,
): Unsubscribe {
  const path = 'reviews';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onEmpty();
        return;
      }
      const list: CustomerReview[] = snap.docs.map((d) => {
        const raw = d.data();
        return {
          id: String(raw.id ?? d.id),
          customerName: String(raw.customerName ?? ''),
          area: String(raw.area ?? ''),
          orderedItem: String(raw.orderedItem ?? ''),
          rating: Number(raw.rating ?? 5),
          comment: String(raw.comment ?? ''),
          createdAt: toIsoDate(raw.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeSettings(
  onData: (settings: RestaurantSettings) => void,
): Unsubscribe {
  const path = 'storefront/settings';
  return onSnapshot(
    doc(db, 'storefront', 'settings'),
    (snap) => {
      if (snap.exists()) {
        onData({ ...INITIAL_SETTINGS, ...(snap.data() as Partial<RestaurantSettings>) });
      }
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

export function subscribeAbout(
  onData: (about: AboutContent) => void,
): Unsubscribe {
  const path = 'storefront/about';
  return onSnapshot(
    doc(db, 'storefront', 'about'),
    (snap) => {
      if (snap.exists()) {
        const raw = snap.data() as Partial<AboutContent>;
        onData({
          ...INITIAL_ABOUT,
          ...raw,
          pillars:
            Array.isArray(raw.pillars) && raw.pillars.length > 0
              ? raw.pillars
              : INITIAL_ABOUT.pillars,
        });
      }
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.GET, path);
    },
  );
}

// ---------------- Admin-Only Real-Time Subscriptions ----------------
export function subscribeOrders(onData: (orders: Order[]) => void): Unsubscribe {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list: Order[] = snap.docs.map((d) => {
        const raw = d.data();
        return {
          id: String(raw.id ?? d.id),
          orderNumber: String(raw.orderNumber ?? ''),
          customerName: String(raw.customerName ?? ''),
          phone: String(raw.phone ?? ''),
          address: String(raw.address ?? ''),
          notes: String(raw.notes ?? ''),
          paymentMethod: 'cash_on_delivery',
          items: Array.isArray(raw.items) ? (raw.items as OrderItemSnapshot[]) : [],
          subtotal: Number(raw.subtotal ?? 0),
          deliveryFee: raw.deliveryFee === null ? null : Number(raw.deliveryFee ?? 0),
          total: Number(raw.total ?? 0),
          hasUnpricedItems: Boolean(raw.hasUnpricedItems),
          status: (raw.status as OrderStatus) || 'new',
          createdAt: toIsoDate(raw.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export function subscribeMessages(
  onData: (messages: ContactMessage[]) => void,
): Unsubscribe {
  const path = 'messages';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list: ContactMessage[] = snap.docs.map((d) => {
        const raw = d.data();
        return {
          id: String(raw.id ?? d.id),
          name: String(raw.name ?? ''),
          phone: String(raw.phone ?? ''),
          message: String(raw.message ?? ''),
          createdAt: toIsoDate(raw.createdAt),
        };
      });
      onData(list);
    },
    (error) => {
      if (isTransientOfflineError(error)) return;
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

// ---------------- Public Customer Writes ----------------
export async function submitReviewToFirestore(input: {
  customerName: string;
  area: string;
  orderedItem: string;
  rating: number;
  comment: string;
}): Promise<CustomerReview> {
  const id = generateSafeId('rev');
  const path = `reviews/${id}`;
  const customerName = cleanStr(input.customerName, 80);
  const area = cleanStr(input.area, 80) || 'الخارجة - الوادي الجديد';
  const orderedItem = cleanStr(input.orderedItem, 100) || 'طلب من دلع كرشك';
  const comment = cleanStr(input.comment, 400);
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));

  try {
    await setDoc(doc(db, 'reviews', id), {
      id,
      customerName,
      area,
      orderedItem,
      rating,
      comment,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    customerName,
    area,
    orderedItem,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };
}

export async function submitOrderToFirestore(input: {
  customerName: string;
  phone: string;
  address: string;
  notes: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  hasUnpricedItems: boolean;
}): Promise<Order> {
  const id = generateSafeId('ord');
  const orderNumber = `DK-${String(Date.now()).slice(-6)}`;
  const path = `orders/${id}`;

  const cleanItems: OrderItemSnapshot[] = input.items.slice(0, 50).map((item) => ({
    productId: cleanStr(item.productId, 80),
    name: cleanStr(item.name, 120),
    ...(item.variantLabel ? { variantLabel: cleanStr(item.variantLabel, 60) } : {}),
    unitPrice: cleanPrice(item.unitPrice),
    quantity: Math.max(1, Math.min(99, Math.floor(item.quantity))),
    lineTotal: cleanPrice(item.lineTotal),
    ...(item.extras && item.extras.length > 0
      ? { extras: item.extras.slice(0, 10).map((e) => cleanStr(e, 60)) }
      : {}),
    ...(item.notes ? { notes: cleanStr(item.notes, 200) } : {}),
  }));

  const payload = {
    id,
    orderNumber,
    customerName: cleanStr(input.customerName, 120),
    phone: cleanStr(input.phone, 32),
    address: cleanStr(input.address, 300),
    notes: cleanStr(input.notes, 400),
    paymentMethod: 'cash_on_delivery' as const,
    items: cleanItems,
    subtotal: Math.round(Math.max(0, input.subtotal) * 100) / 100,
    deliveryFee: cleanPrice(input.deliveryFee),
    total: Math.round(Math.max(0, input.total) * 100) / 100,
    hasUnpricedItems: Boolean(input.hasUnpricedItems),
    status: 'new' as const,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    ...payload,
    createdAt: new Date().toISOString(),
  };
}

export async function submitContactMessageToFirestore(input: {
  name: string;
  phone: string;
  message: string;
}): Promise<ContactMessage> {
  const id = generateSafeId('msg');
  const path = `messages/${id}`;
  const name = cleanStr(input.name, 100);
  const phone = cleanStr(input.phone, 32);
  const message = cleanStr(input.message, 1000);

  try {
    await setDoc(doc(db, 'messages', id), {
      id,
      name,
      phone,
      message,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id,
    name,
    phone,
    message,
    createdAt: new Date().toISOString(),
  };
}

// ---------------- Admin Firestore Mutations ----------------
export async function checkIsAdminUser(uid: string, email: string | null | undefined, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && ADMIN_EMAILS.includes(email.toLowerCase())) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function ensureInitialFirestoreSeed(): Promise<boolean> {
  try {
    const [catSnap, settingsSnap, aboutSnap, prodSnap, offerSnap, revSnap] =
      await Promise.all([
        getDocs(collection(db, 'categories')),
        getDoc(doc(db, 'storefront', 'settings')),
        getDoc(doc(db, 'storefront', 'about')),
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'offers')),
        getDocs(collection(db, 'reviews')),
      ]);

    const needsSeed =
      catSnap.empty ||
      !settingsSnap.exists() ||
      !aboutSnap.exists() ||
      prodSnap.empty;

    const existingCatIds = new Set(catSnap.docs.map((d) => d.id));
    const existingProdIds = new Set(prodSnap.docs.map((d) => d.id));
    const hasExistingOffers = !offerSnap.empty;

    const aboutHasLegacyGrills =
      aboutSnap.exists() &&
      /مشويات|كباب|شيش|الفحم/.test(JSON.stringify(aboutSnap.data()));

    const hasLegacyGrills =
      REMOVED_GRILL_CATEGORY_IDS.some((id) => existingCatIds.has(id)) ||
      REMOVED_GRILL_PRODUCT_IDS.some((id) => existingProdIds.has(id)) ||
      offerSnap.docs.some((d) =>
        (REMOVED_GRILL_OFFER_IDS as readonly string[]).includes(d.id),
      ) ||
      aboutHasLegacyGrills;

    if (!needsSeed && !hasLegacyGrills && !hasExistingOffers) return false;

    const batch = writeBatch(db);

    if (catSnap.empty) {
      for (const cat of INITIAL_CATEGORIES) {
        const clean = buildCategoryPayload(cat);
        batch.set(doc(db, 'categories', clean.id), clean);
      }
    }
    if (prodSnap.empty) {
      for (const prod of INITIAL_PRODUCTS) {
        const clean = buildProductPayload(prod);
        batch.set(doc(db, 'products', clean.id), clean);
      }
    }
    if (revSnap.empty) {
      for (const rev of INITIAL_REVIEWS) {
        batch.set(doc(db, 'reviews', rev.id), {
          id: rev.id,
          customerName: cleanStr(rev.customerName, 80),
          area: cleanStr(rev.area, 80),
          orderedItem: cleanStr(rev.orderedItem, 100),
          rating: Math.max(1, Math.min(5, Math.round(rev.rating))),
          comment: cleanStr(rev.comment, 400),
          createdAt: serverTimestamp(),
        });
      }
    }
    if (!settingsSnap.exists()) {
      batch.set(doc(db, 'storefront', 'settings'), buildSettingsPayload(INITIAL_SETTINGS));
    }
    if (!aboutSnap.exists()) {
      batch.set(doc(db, 'storefront', 'about'), buildAboutPayload(INITIAL_ABOUT));
    }

    // Delete all legacy offer documents since Offers feature has been removed
    if (hasExistingOffers) {
      for (const offerDoc of offerSnap.docs) {
        batch.delete(doc(db, 'offers', offerDoc.id));
      }
    }

    // One-time cleanup if Firestore was previously seeded with legacy grills catalog
    if (hasLegacyGrills) {
      for (const catId of REMOVED_GRILL_CATEGORY_IDS) {
        if (existingCatIds.has(catId)) {
          batch.delete(doc(db, 'categories', catId));
        }
      }
      for (const cat of INITIAL_CATEGORIES) {
        if (existingCatIds.has(cat.id)) {
          batch.set(doc(db, 'categories', cat.id), buildCategoryPayload(cat));
        }
      }
      for (const prodId of REMOVED_GRILL_PRODUCT_IDS) {
        if (existingProdIds.has(prodId)) {
          batch.delete(doc(db, 'products', prodId));
        }
      }
      const coreSet = new Set(CORE_AVAILABLE_PRODUCT_IDS);
      for (const d of prodSnap.docs) {
        if ((REMOVED_GRILL_PRODUCT_IDS as readonly string[]).includes(d.id)) {
          continue;
        }
        const current = d.data() as Product;
        const shouldBeAvailable = coreSet.has(d.id);
        const shouldBeBestSeller = coreSet.has(d.id);
        const needsBbqClean =
          d.id === 'prod-extra-bbq' && /الفحم|الشواء/.test(current.description ?? '');
        if (
          current.isAvailable !== shouldBeAvailable ||
          current.isBestSeller !== shouldBeBestSeller ||
          needsBbqClean
        ) {
          batch.update(doc(db, 'products', d.id), {
            isAvailable: shouldBeAvailable,
            isBestSeller: shouldBeBestSeller,
            ...(needsBbqClean
              ? { description: 'صوص باربيكيو مدخن غني ولذيذ للسندوتشات والبطاطس.' }
              : {}),
          });
        }
      }
      if (aboutHasLegacyGrills) {
        batch.set(doc(db, 'storefront', 'about'), buildAboutPayload(INITIAL_ABOUT));
      }
      const rev1 = revSnap.docs.find((d) => d.id === 'rev-1');
      if (rev1) {
        const rev1Data = rev1.data() as Partial<CustomerReview>;
        if (
          String(rev1Data.orderedItem ?? '').includes('مشويات') ||
          String(rev1Data.comment ?? '').includes('المشويات')
        ) {
          const cleanRev1 = INITIAL_REVIEWS[0];
          batch.update(doc(db, 'reviews', 'rev-1'), {
            customerName: cleanRev1.customerName,
            area: cleanRev1.area,
            orderedItem: cleanRev1.orderedItem,
            rating: cleanRev1.rating,
            comment: cleanRev1.comment,
          });
        }
      }
    }

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'initial-seed');
  }
}

export async function saveProductToFirestore(
  product: Omit<Product, 'id'> & { id?: string },
): Promise<Product> {
  const id = product.id
    ? cleanStr(product.id, 80).replace(/[^a-zA-Z0-9_-]/g, '')
    : generateSafeId('prod');
  const payload = buildProductPayload({ ...product, id });
  const path = `products/${id}`;
  try {
    await setDoc(doc(db, 'products', id), payload);
  } catch (error) {
    handleFirestoreError(error, product.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
  return payload;
}

export async function updateProductAvailabilityInFirestore(
  id: string,
  isAvailable: boolean,
): Promise<void> {
  const safeId = cleanStr(id, 80).replace(/[^a-zA-Z0-9_-]/g, '');
  const path = `products/${safeId}`;
  try {
    await updateDoc(doc(db, 'products', safeId), { isAvailable: Boolean(isAvailable) });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProductFromFirestore(id: string): Promise<void> {
  const path = `products/${id}`;
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCategoryToFirestore(
  category: Omit<Category, 'id' | 'slug'> & { id?: string; slug?: string },
): Promise<Category> {
  const id = category.id
    ? cleanStr(category.id, 80).replace(/[^a-zA-Z0-9_-]/g, '')
    : generateSafeId('cat');
  const payload = buildCategoryPayload({
    ...category,
    id,
    slug: category.slug || `cat-${Date.now()}`,
  });
  const path = `categories/${id}`;
  try {
    await setDoc(doc(db, 'categories', id), payload);
  } catch (error) {
    handleFirestoreError(error, category.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
  return payload;
}

export async function deleteCategoryFromFirestore(id: string): Promise<void> {
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, 'categories', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveOfferToFirestore(
  offer: Omit<Offer, 'id'> & { id?: string },
): Promise<Offer> {
  const id = offer.id
    ? cleanStr(offer.id, 80).replace(/[^a-zA-Z0-9_-]/g, '')
    : generateSafeId('offer');
  const payload = buildOfferPayload({ ...offer, id });
  const path = `offers/${id}`;
  try {
    await setDoc(doc(db, 'offers', id), payload);
  } catch (error) {
    handleFirestoreError(error, offer.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
  return payload;
}

export async function deleteOfferFromFirestore(id: string): Promise<void> {
  const path = `offers/${id}`;
  try {
    await deleteDoc(doc(db, 'offers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSettingsToFirestore(
  settings: RestaurantSettings,
): Promise<RestaurantSettings> {
  const payload = buildSettingsPayload(settings);
  const path = 'storefront/settings';
  try {
    await setDoc(doc(db, 'storefront', 'settings'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return payload;
}

export async function saveAboutToFirestore(
  about: AboutContent,
  currentSettings: RestaurantSettings,
  managerName?: string,
): Promise<AboutContent> {
  const payload = buildAboutPayload(about);
  const path = 'storefront/about';
  try {
    await setDoc(doc(db, 'storefront', 'about'), payload);
    if (typeof managerName === 'string') {
      await setDoc(
        doc(db, 'storefront', 'settings'),
        buildSettingsPayload({ ...currentSettings, managerName }),
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
  return payload;
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
