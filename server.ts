import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_ABOUT,
  INITIAL_CATEGORIES,
  INITIAL_OFFERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SETTINGS,
} from './src/data/seedData';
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
} from './src/types/restaurant';
import {
  sanitizeUrl,
  validateCheckoutForm,
  validateReviewInput,
} from './src/utils/commerce';
import {
  buildSocialMetaBlock,
  injectSocialMetaIntoHtml,
  resolvePublicOrigin,
} from './src/utils/seo';

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface DatabaseSchema {
  categories: Category[];
  products: Product[];
  offers: Offer[];
  reviews: CustomerReview[];
  about: AboutContent;
  orders: Order[];
  messages: ContactMessage[];
  settings: RestaurantSettings;
  orderSequence: number;
  adminCredential: AdminCredentialRecord | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function createInitialDb(): DatabaseSchema {
  return {
    categories: structuredClone(INITIAL_CATEGORIES),
    products: structuredClone(INITIAL_PRODUCTS),
    offers: structuredClone(INITIAL_OFFERS),
    reviews: structuredClone(INITIAL_REVIEWS),
    about: structuredClone(INITIAL_ABOUT),
    orders: [],
    messages: [],
    settings: structuredClone(INITIAL_SETTINGS),
    orderSequence: 1000,
    adminCredential: null,
  };
}

function loadDb(): DatabaseSchema {
  ensureDirectories();
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const initial = createInitialDb();
    const parsedAbout = parsed.about as Partial<AboutContent> | undefined;
    const about: AboutContent = {
      ...initial.about,
      ...(parsedAbout ?? {}),
      pillars:
        Array.isArray(parsedAbout?.pillars) && parsedAbout.pillars.length > 0
          ? parsedAbout.pillars
          : initial.about.pillars,
    };
    return {
      categories: Array.isArray(parsed.categories)
        ? parsed.categories
        : initial.categories,
      products: Array.isArray(parsed.products)
        ? parsed.products
        : initial.products,
      offers: Array.isArray(parsed.offers) ? parsed.offers : initial.offers,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : initial.reviews,
      about,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      settings: {
        ...initial.settings,
        ...(parsed.settings ?? {}),
      },
      orderSequence:
        typeof parsed.orderSequence === 'number' && parsed.orderSequence >= 1000
          ? parsed.orderSequence
          : 1000,
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    const fallback = createInitialDb();
    saveDb(fallback);
    return fallback;
  }
}

function saveDb(db: DatabaseSchema): void {
  ensureDirectories();
  const tempFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}

let db: DatabaseSchema = loadDb();

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyAdminPassword(candidate: string): boolean {
  const envPasscode = getEnvAdminPasscode();
  if (envPasscode.length > 0) {
    return timingSafeTextEqual(candidate, envPasscode);
  }
  if (!db.adminCredential) return false;
  const computed = hashPassword(candidate, db.adminCredential.salt).hash;
  return timingSafeTextEqual(computed, db.adminCredential.hash);
}

function issueAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(12).toString('hex'),
    }),
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!timingSafeTextEqual(signature, expectedSig)) return false;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8'),
    ) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

const ADMIN_EMAILS = new Set([
  'gnfofn9gr12@gmail.com',
  'dala3kershak@gmail.com',
]);
const FIREBASE_CONFIG_FILE = path.resolve(process.cwd(), 'firebase-applet-config.json');

function loadFirebaseWebConfig(): { apiKey?: string; projectId?: string; firestoreDatabaseId?: string } {
  try {
    if (!fs.existsSync(FIREBASE_CONFIG_FILE)) return {};
    return JSON.parse(fs.readFileSync(FIREBASE_CONFIG_FILE, 'utf-8')) as {
      apiKey?: string;
      projectId?: string;
      firestoreDatabaseId?: string;
    };
  } catch {
    return {};
  }
}

async function verifyFirebaseAdminIdToken(idToken: string): Promise<boolean> {
  const fbCfg = loadFirebaseWebConfig();
  if (!fbCfg.apiKey) return false;
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(fbCfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!resp.ok) return false;
    const data = (await resp.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user || user.emailVerified !== true) return false;
    if (user.email && ADMIN_EMAILS.has(user.email.toLowerCase())) {
      return true;
    }
    // Check secondary admin record via Firestore REST API using the caller's ID token
    if (user.localId && fbCfg.projectId) {
      const databaseId = fbCfg.firestoreDatabaseId || '(default)';
      const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fbCfg.projectId)}/databases/${encodeURIComponent(databaseId)}/documents/admins/${encodeURIComponent(user.localId)}`;
      const adminDocResp = await fetch(docUrl, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      return adminDocResp.ok;
    }
    return false;
  } catch {
    return false;
  }
}

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'يرجى تسجيل الدخول للوحة التحكم أولاً.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (verifyAdminToken(token) || (await verifyFirebaseAdminIdToken(token))) {
    next();
    return;
  }
  res.status(401).json({ error: 'انتهت جلسة الإدارة، يرجى تسجيل الدخول مرة أخرى.' });
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function cleanNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 100000) return null;
  return Math.round(num * 100) / 100;
}

function sanitizeVariants(raw: unknown): ProductVariant[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const valid: ProductVariant[] = [];
  for (const item of raw.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const label = cleanText(rec.label, 40);
    const price = cleanNullableNumber(rec.price);
    if (!label || price === null) continue;
    valid.push({
      id: cleanText(rec.id, 40) || `var-${crypto.randomBytes(4).toString('hex')}`,
      label,
      price,
    });
  }
  return valid.length > 0 ? valid : undefined;
}

const VALID_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'new',
  'preparing',
  'delivering',
  'completed',
  'cancelled',
]);

function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: '.png', mime: 'image/png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '6mb' }));

  app.use(
    '/uploads',
    (_req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      next();
    },
    express.static(UPLOADS_DIR),
  );

  // ---------------- Public Storefront APIs ----------------
  app.get('/api/storefront', (_req, res) => {
    const sortedCategories = [...db.categories].sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );
    res.json({
      categories: sortedCategories,
      products: db.products,
      offers: db.offers,
      reviews: db.reviews,
      about: db.about,
      settings: db.settings,
    });
  });

  app.post('/api/orders', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const customerName = cleanText(body.customerName, 120);
    const phone = cleanText(body.phone, 32);
    const address = cleanText(body.address, 300);
    const notes = cleanText(body.notes, 400);
    const paymentMethod = 'cash_on_delivery' as const;

    const validationErrors = validateCheckoutForm({
      customerName,
      phone,
      address,
      notes,
      paymentMethod,
    });
    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({
        error: 'يرجى التأكد من صحة بيانات التوصيل المطلوبة.',
        fields: validationErrors,
      });
      return;
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 50) {
      res.status(400).json({ error: 'سلة الطلبات فارغة أو غير صالحة.' });
      return;
    }

    const items: OrderItemSnapshot[] = [];
    let subtotal = 0;
    let hasUnpricedItems = false;

    for (const rawItem of rawItems) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const rec = rawItem as Record<string, unknown>;
      const productId = cleanText(rec.productId, 80);
      const quantity = Math.floor(Number(rec.quantity));
      if (!productId || !Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
        continue;
      }

      const variantLabel = cleanText(rec.variantLabel, 60) || undefined;
      const extras = Array.isArray(rec.extras)
        ? rec.extras.map((e) => cleanText(e, 60)).filter(Boolean).slice(0, 10)
        : undefined;
      const itemNotes = cleanText(rec.notes, 200) || undefined;

      // Resolve authoritative catalog product or offer price on server
      const catalogProduct = db.products.find((p) => p.id === productId);
      const catalogOffer = !catalogProduct
        ? db.offers.find((o) => `offer:${o.id}` === productId || o.id === productId)
        : undefined;

      let name = cleanText(rec.name, 120);
      let unitPrice: number | null = null;

      if (catalogProduct) {
        name = catalogProduct.name;
        if (variantLabel && catalogProduct.variants?.length) {
          const matchedVariant = catalogProduct.variants.find(
            (v) => v.label === variantLabel,
          );
          unitPrice = matchedVariant ? matchedVariant.price : catalogProduct.price;
        } else {
          unitPrice = catalogProduct.price;
        }
      } else if (catalogOffer) {
        name = catalogOffer.title;
        unitPrice = catalogOffer.offerPrice;
      } else {
        continue;
      }

      let lineTotal: number | null = null;
      if (unitPrice === null) {
        hasUnpricedItems = true;
      } else {
        lineTotal = Math.round(unitPrice * quantity * 100) / 100;
        subtotal += lineTotal;
      }

      items.push({
        productId,
        name,
        variantLabel,
        unitPrice,
        quantity,
        lineTotal,
        extras,
        notes: itemNotes,
      });
    }

    if (items.length === 0) {
      res.status(400).json({ error: 'لم يتم العثور على أصناف صالحة في الطلب.' });
      return;
    }

    const deliveryFee = db.settings.deliveryFee;
    const total = Math.round((subtotal + (deliveryFee ?? 0)) * 100) / 100;
    db.orderSequence += 1;

    const order: Order = {
      id: `ord-${crypto.randomUUID()}`,
      orderNumber: `DK-${db.orderSequence}`,
      customerName,
      phone,
      address,
      notes,
      paymentMethod,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      deliveryFee,
      total,
      hasUnpricedItems,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(order);
    saveDb(db);
    res.status(201).json({ order });
  });

  app.post('/api/contact', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = cleanText(body.name, 100);
    const phone = cleanText(body.phone, 32);
    const message = cleanText(body.message, 1000);

    if (name.length < 2 || message.length < 5) {
      res.status(400).json({ error: 'يرجى إدخال الاسم والرسالة بشكل صحيح.' });
      return;
    }

    const record: ContactMessage = {
      id: `msg-${crypto.randomUUID()}`,
      name,
      phone,
      message,
      createdAt: new Date().toISOString(),
    };
    db.messages.unshift(record);
    saveDb(db);
    res.status(201).json({ message: record });
  });

  app.post('/api/reviews', (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const customerName = cleanText(body.customerName, 80);
    const area = cleanText(body.area, 80);
    const orderedItem = cleanText(body.orderedItem, 100);
    const comment = cleanText(body.comment, 400);
    const rating = Number(body.rating);

    const validationErrors = validateReviewInput({
      customerName,
      rating,
      comment,
    });
    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({
        error: 'يرجى التأكد من إدخال الاسم والتقييم ورأيك بشكل صحيح.',
        fields: validationErrors,
      });
      return;
    }

    const review: CustomerReview = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      customerName,
      area: area || 'الخارجة - الوادي الجديد',
      orderedItem: orderedItem || 'طلب من دلع كرشك',
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    db.reviews.unshift(review);
    saveDb(db);
    res.status(201).json({ review });
  });

  // ---------------- Admin Auth APIs ----------------
  app.get('/api/admin/auth/status', (_req, res) => {
    const hasEnv = getEnvAdminPasscode().length > 0;
    const claimed = hasEnv || db.adminCredential !== null;
    res.json({
      configured: claimed,
      mode: claimed ? 'login' : 'setup',
      envManaged: hasEnv,
    });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    if (getEnvAdminPasscode().length > 0 || db.adminCredential !== null) {
      res.status(409).json({
        error: 'تم إعداد كلمة مرور لوحة التحكم بالفعل. يرجى تسجيل الدخول.',
      });
      return;
    }
    const password = cleanText((req.body as Record<string, unknown>)?.password, 128);
    if (password.length < 6) {
      res.status(400).json({
        error: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.',
      });
      return;
    }

    const { salt, hash } = hashPassword(password);
    db.adminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveDb(db);

    const token = issueAdminToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    if (getEnvAdminPasscode().length === 0 && db.adminCredential === null) {
      res.status(400).json({
        error: 'يرجى إعداد كلمة مرور الإدارة أولاً.',
      });
      return;
    }
    const password = cleanText((req.body as Record<string, unknown>)?.password, 128);
    if (!password || !verifyAdminPassword(password)) {
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  // ---------------- Protected Admin CRUD APIs ----------------
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    res.json({ orders: db.orders });
  });

  app.patch('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    const nextStatus = cleanText(
      (req.body as Record<string, unknown>)?.status,
      30,
    ) as OrderStatus;
    if (!VALID_STATUSES.has(nextStatus)) {
      res.status(400).json({ error: 'حالة الطلب غير صالحة.' });
      return;
    }
    order.status = nextStatus;
    saveDb(db);
    res.json({ order });
  });

  app.get('/api/admin/messages', requireAdmin, (_req, res) => {
    res.json({ messages: db.messages });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = cleanText(body.name, 120);
    const categoryId = cleanText(body.categoryId, 80);
    const description = cleanText(body.description, 400);
    const price = cleanNullableNumber(body.price);
    const image =
      sanitizeUrl(cleanText(body.image, 500)) ||
      '/src/assets/images/dish_kofta_kebab_1795796440498.jpg';
    const variants = sanitizeVariants(body.variants);

    if (!name || !db.categories.some((c) => c.id === categoryId)) {
      res.status(400).json({ error: 'يرجى إدخال اسم المنتج واختيار قسم صحيح.' });
      return;
    }

    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      categoryId,
      name,
      description,
      price,
      variants,
      image,
      isBestSeller: Boolean(body.isBestSeller),
      isAvailable: body.isAvailable !== false,
    };

    db.products.unshift(product);
    saveDb(db);
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'المنتج غير موجود.' });
      return;
    }
    const current = db.products[idx];
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = cleanText(body.name, 120) || current.name;
    const categoryId =
      body.categoryId && db.categories.some((c) => c.id === body.categoryId)
        ? String(body.categoryId)
        : current.categoryId;
    const description =
      typeof body.description === 'string'
        ? cleanText(body.description, 400)
        : current.description;
    const price =
      'price' in body ? cleanNullableNumber(body.price) : current.price;
    const image =
      typeof body.image === 'string' && sanitizeUrl(body.image)
        ? sanitizeUrl(body.image)
        : current.image;
    const variants =
      'variants' in body ? sanitizeVariants(body.variants) : current.variants;

    const updated: Product = {
      ...current,
      name,
      categoryId,
      description,
      price,
      image,
      variants,
      isBestSeller:
        'isBestSeller' in body ? Boolean(body.isBestSeller) : current.isBestSeller,
      isAvailable:
        'isAvailable' in body ? Boolean(body.isAvailable) : current.isAvailable,
    };

    db.products[idx] = updated;
    saveDb(db);
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const prevLen = db.products.length;
    db.products = db.products.filter((p) => p.id !== req.params.id);
    if (db.products.length === prevLen) {
      res.status(404).json({ error: 'المنتج غير موجود.' });
      return;
    }
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = cleanText(body.name, 80);
    const tagline = cleanText(body.tagline, 160);
    const image =
      sanitizeUrl(cleanText(body.image, 500)) ||
      '/src/assets/images/dish_kofta_kebab_1795796440498.jpg';

    if (!name) {
      res.status(400).json({ error: 'يرجى إدخال اسم القسم.' });
      return;
    }

    const category: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      slug: `cat-${Date.now()}`,
      name,
      tagline: tagline || 'أشهى الأصناف الطازجة من دلع كرشك',
      image,
      sortOrder: db.categories.length + 1,
    };
    db.categories.push(category);
    saveDb(db);
    res.status(201).json({ category });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const idx = db.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'القسم غير موجود.' });
      return;
    }
    const current = db.categories[idx];
    const body = (req.body ?? {}) as Record<string, unknown>;
    const updated: Category = {
      ...current,
      name: cleanText(body.name, 80) || current.name,
      tagline:
        typeof body.tagline === 'string'
          ? cleanText(body.tagline, 160)
          : current.tagline,
      image:
        typeof body.image === 'string' && sanitizeUrl(body.image)
          ? sanitizeUrl(body.image)
          : current.image,
      sortOrder:
        typeof body.sortOrder === 'number' && Number.isFinite(body.sortOrder)
          ? body.sortOrder
          : current.sortOrder,
    };
    db.categories[idx] = updated;
    saveDb(db);
    res.json({ category: updated });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const hasProducts = db.products.some((p) => p.categoryId === req.params.id);
    if (hasProducts) {
      res.status(400).json({
        error: 'لا يمكن حذف قسم يحتوي على منتجات. قم بنقل أو حذف المنتجات أولاً.',
      });
      return;
    }
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/offers', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const title = cleanText(body.title, 120);
    if (!title) {
      res.status(400).json({ error: 'يرجى إدخال عنوان العرض.' });
      return;
    }
    const offer: Offer = {
      id: `offer-${crypto.randomUUID().slice(0, 8)}`,
      title,
      subtitle: cleanText(body.subtitle, 100) || 'عرض خاص من دلع كرشك',
      description: cleanText(body.description, 400),
      discountBadge: cleanText(body.discountBadge, 40) || 'عرض خاص',
      originalPrice: cleanNullableNumber(body.originalPrice),
      offerPrice: cleanNullableNumber(body.offerPrice),
      image:
        sanitizeUrl(cleanText(body.image, 500)) ||
        '/src/assets/images/dish_hawawshi_baladi_1795796439369.jpg',
      isActive: body.isActive !== false,
      featured: Boolean(body.featured),
    };
    db.offers.unshift(offer);
    saveDb(db);
    res.status(201).json({ offer });
  });

  app.put('/api/admin/offers/:id', requireAdmin, (req, res) => {
    const idx = db.offers.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'العرض غير موجود.' });
      return;
    }
    const current = db.offers[idx];
    const body = (req.body ?? {}) as Record<string, unknown>;
    const updated: Offer = {
      ...current,
      title: cleanText(body.title, 120) || current.title,
      subtitle:
        typeof body.subtitle === 'string'
          ? cleanText(body.subtitle, 100)
          : current.subtitle,
      description:
        typeof body.description === 'string'
          ? cleanText(body.description, 400)
          : current.description,
      discountBadge:
        typeof body.discountBadge === 'string'
          ? cleanText(body.discountBadge, 40)
          : current.discountBadge,
      originalPrice:
        'originalPrice' in body
          ? cleanNullableNumber(body.originalPrice)
          : current.originalPrice,
      offerPrice:
        'offerPrice' in body
          ? cleanNullableNumber(body.offerPrice)
          : current.offerPrice,
      image:
        typeof body.image === 'string' && sanitizeUrl(body.image)
          ? sanitizeUrl(body.image)
          : current.image,
      isActive: 'isActive' in body ? Boolean(body.isActive) : current.isActive,
      featured: 'featured' in body ? Boolean(body.featured) : current.featured,
    };
    db.offers[idx] = updated;
    saveDb(db);
    res.json({ offer: updated });
  });

  app.delete('/api/admin/offers/:id', requireAdmin, (req, res) => {
    db.offers = db.offers.filter((o) => o.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const next: RestaurantSettings = {
      brandName: cleanText(body.brandName, 80) || db.settings.brandName,
      slogan: cleanText(body.slogan, 140) || db.settings.slogan,
      managerName:
        typeof body.managerName === 'string'
          ? cleanText(body.managerName, 100)
          : db.settings.managerName,
      whatsappNumber: cleanText(body.whatsappNumber, 30),
      phoneNumber: cleanText(body.phoneNumber, 30),
      walletNumber: cleanText(body.walletNumber, 30),
      address: cleanText(body.address, 240),
      mapsUrl: sanitizeUrl(cleanText(body.mapsUrl, 300)),
      deliveryFee:
        'deliveryFee' in body
          ? cleanNullableNumber(body.deliveryFee)
          : db.settings.deliveryFee,
      workingHours:
        typeof body.workingHours === 'string'
          ? cleanText(body.workingHours, 120)
          : db.settings.workingHours,
      facebookUrl: sanitizeUrl(cleanText(body.facebookUrl, 300)),
      instagramUrl: sanitizeUrl(cleanText(body.instagramUrl, 300)),
      tiktokUrl: sanitizeUrl(cleanText(body.tiktokUrl, 300)),
    };
    db.settings = next;
    saveDb(db);
    res.json({ settings: db.settings });
  });

  app.put('/api/admin/about', requireAdmin, (req, res) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const eyebrow = cleanText(body.eyebrow, 120) || db.about.eyebrow;
    const headline = cleanText(body.headline, 160);
    const homeSummary = cleanText(body.homeSummary, 450);
    const story = cleanText(body.story, 1200);
    const quote = cleanText(body.quote, 220);
    const valuesHeading = cleanText(body.valuesHeading, 160) || db.about.valuesHeading;

    if (headline.length < 3 || homeSummary.length < 10 || story.length < 15) {
      res.status(400).json({
        error: 'يرجى إدخال العنوان الرئيسي والنبذة المختصرة وقصة المطعم بشكل صحيح.',
      });
      return;
    }

    const heroImage =
      typeof body.heroImage === 'string' && sanitizeUrl(body.heroImage)
        ? sanitizeUrl(body.heroImage)
        : db.about.heroImage;

    let pillars: AboutPillar[] = db.about.pillars;
    if (Array.isArray(body.pillars)) {
      const cleaned: AboutPillar[] = [];
      for (const item of body.pillars.slice(0, 6)) {
        if (!item || typeof item !== 'object') continue;
        const rec = item as Record<string, unknown>;
        const title = cleanText(rec.title, 80);
        const description = cleanText(rec.description, 260);
        if (title && description) {
          cleaned.push({ title, description });
        }
      }
      if (cleaned.length > 0) {
        pillars = cleaned;
      }
    }

    db.about = {
      eyebrow,
      headline,
      homeSummary,
      story,
      quote,
      heroImage,
      valuesHeading,
      pillars,
    };

    if (typeof body.managerName === 'string') {
      db.settings = {
        ...db.settings,
        managerName: cleanText(body.managerName, 100),
      };
    }

    saveDb(db);
    res.json({ about: db.about, settings: db.settings });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = cleanText(
      (req.body as Record<string, unknown>)?.dataUrl,
      6_000_000,
    );
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
      dataUrl,
    );
    if (!match) {
      res.status(400).json({
        error: 'صيغة الصورة غير مدعومة. يرجى رفع صورة JPG أو PNG أو WebP فقط.',
      });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > 4 * 1024 * 1024) {
      res.status(400).json({ error: 'حجم الصورة يجب ألا يتجاوز 4 ميجابايت.' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'الملف المرفوع ليس صورة صالحة.' });
      return;
    }

    const fileName = `prod-${crypto.randomUUID()}${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, fileName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'مسار غير صالح.' });
      return;
    }

    ensureDirectories();
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // ---------------- Frontend Serving (Vite dev / dist prod) ----------------
  const renderHtmlWithSocialMeta = (rawHtml: string, req: Request): string => {
    const origin = resolvePublicOrigin({
      appUrl: process.env.APP_URL,
      forwardedProto:
        typeof req.headers['x-forwarded-proto'] === 'string'
          ? req.headers['x-forwarded-proto']
          : undefined,
      forwardedHost:
        typeof req.headers['x-forwarded-host'] === 'string'
          ? req.headers['x-forwarded-host']
          : undefined,
      host: req.get('host'),
      protocol: req.protocol,
    });
    const metaBlock = buildSocialMetaBlock({
      origin,
      pathname: req.path || '/',
      settings: db.settings,
      about: db.about,
    });
    return injectSocialMetaIntoHtml(rawHtml, metaBlock);
  };

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'custom',
    });

    // HMR is disabled behind the reverse proxy; serve a zero-WebSocket client shim
    // so CSS style injection (updateStyle/removeStyle) and import.meta.hot still work
    // without opening a failing WebSocket connection.
    const NOOP_VITE_CLIENT = `
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== '.' && url[0] !== '/') return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return \`\${pathname}?\${queryToInject}\${search ? '&' + search.slice(1) : ''}\${hash || ''}\`;
}
export class ErrorOverlay extends HTMLElement {}
`;

    app.get('/@vite/client', (_req, res) => {
      res
        .status(200)
        .setHeader('Content-Type', 'application/javascript; charset=utf-8')
        .setHeader('Cache-Control', 'no-cache')
        .end(NOOP_VITE_CLIENT);
    });

    app.use(vite.middlewares);
    app.use(async (req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const withMeta = renderHtmlWithSocialMeta(template, req);
        const transformed = await vite.transformIndexHtml(req.originalUrl, withMeta);
        res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').end(transformed);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    app.use(express.static(DIST_DIR, { index: false }));
    app.use((req, res) => {
      const indexPath = path.join(DIST_DIR, 'index.html');
      const template = fs.readFileSync(indexPath, 'utf-8');
      const withMeta = renderHtmlWithSocialMeta(template, req);
      res.status(200).setHeader('Content-Type', 'text/html; charset=utf-8').send(withMeta);
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Dalaa Kershak server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
