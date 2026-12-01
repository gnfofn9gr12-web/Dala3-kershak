import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateCartTotals,
  calculateReviewSummary,
  formatPriceEGP,
  normalizeEgyptWhatsAppNumber,
  sanitizeUrl,
  validateCheckoutForm,
  validateReviewInput,
} from './commerce';
import type { CartItem } from '../types/restaurant';

test('calculateCartTotals computes subtotal, delivery fee, total, and itemCount accurately', () => {
  const items: CartItem[] = [
    {
      key: 'k1',
      productId: 'prod-hawawshi-dalaa',
      name: 'حواوشي دلع كرشك',
      unitPrice: 150,
      quantity: 2,
      image: '/img1.jpg',
    },
    {
      key: 'k2',
      productId: 'p2',
      name: 'كبدة إسكندراني',
      variantLabel: 'عيش بلدي',
      unitPrice: 30,
      quantity: 3,
      image: '/img2.jpg',
    },
  ];

  const withFee = calculateCartTotals(items, 25);
  assert.equal(withFee.subtotal, 390);
  assert.equal(withFee.deliveryFee, 25);
  assert.equal(withFee.total, 415);
  assert.equal(withFee.itemCount, 5);
  assert.equal(withFee.hasUnpricedItems, false);

  const withoutFee = calculateCartTotals(items, null);
  assert.equal(withoutFee.subtotal, 390);
  assert.equal(withoutFee.deliveryFee, null);
  assert.equal(withoutFee.total, 390);
});

test('calculateCartTotals flags unpriced configurable add-ons without breaking numeric sum', () => {
  const items: CartItem[] = [
    {
      key: 'k1',
      productId: 'p1',
      name: 'كومبو شاورما فراخ سوري',
      unitPrice: 100,
      quantity: 1,
      image: '/img1.jpg',
    },
    {
      key: 'k2',
      productId: 'p-extra',
      name: 'تومية سوري',
      unitPrice: null,
      quantity: 2,
      image: '/img2.jpg',
    },
  ];

  const totals = calculateCartTotals(items, null);
  assert.equal(totals.subtotal, 100);
  assert.equal(totals.total, 100);
  assert.equal(totals.itemCount, 3);
  assert.equal(totals.hasUnpricedItems, true);
});

test('formatPriceEGP handles numeric and configurable null prices', () => {
  assert.equal(formatPriceEGP(150), '150 ج.م');
  assert.equal(formatPriceEGP(35.5), '35.50 ج.م');
  assert.equal(formatPriceEGP(null), 'يُحدد عند التأكيد');
});

test('normalizeEgyptWhatsAppNumber formats Egyptian mobile numbers for wa.me', () => {
  assert.equal(normalizeEgyptWhatsAppNumber('01027996881'), '201027996881');
  assert.equal(normalizeEgyptWhatsAppNumber('+20 102 799 6881'), '201027996881');
  assert.equal(normalizeEgyptWhatsAppNumber('00201101066811'), '201101066811');
});

test('validateCheckoutForm rejects empty/invalid fields and accepts valid Egyptian checkout details', () => {
  const invalid = validateCheckoutForm({
    customerName: 'أ',
    phone: '12345',
    address: 'قصير',
    notes: '',
    paymentMethod: 'cash_on_delivery',
  });
  assert.ok(invalid.customerName);
  assert.ok(invalid.phone);
  assert.ok(invalid.address);

  const valid = validateCheckoutForm({
    customerName: 'أحمد محمود',
    phone: '01027996881',
    address: 'الوادي الجديد - الخارجة - شارع النبوي المهندس بجوار نقابة المعلمين',
    notes: 'بدون شطة',
    paymentMethod: 'cash_on_delivery',
  });
  assert.deepEqual(valid, {});
});

test('buildWhatsAppOrderMessage and buildWhatsAppUrl generate formatted Arabic order details', () => {
  const message = buildWhatsAppOrderMessage(
    {
      orderNumber: 'DK-1001',
      customerName: 'محمد علي',
      phone: '01099887766',
      address: 'الخارجة - شارع جمال عبد الناصر عمارة 5',
      notes: 'زيادة تومية',
      items: [
        {
          productId: 'prod-hawawshi-dalaa',
          name: 'حواوشي دلع كرشك',
          unitPrice: 150,
          quantity: 2,
          lineTotal: 300,
        },
      ],
      subtotal: 300,
      deliveryFee: 20,
      total: 320,
      hasUnpricedItems: false,
    },
    { brandName: 'دلع كرشك' },
  );

  assert.match(message, /دلع كرشك/);
  assert.match(message, /DK-1001/);
  assert.match(message, /محمد علي/);
  assert.match(message, /حواوشي دلع كرشك × 2/);
  assert.match(message, /320 ج\.م/);

  const url = buildWhatsAppUrl('01027996881', message);
  assert.ok(url.startsWith('https://wa.me/201027996881?text='));
});

test('sanitizeUrl blocks unsafe schemes and preserves safe paths and HTTPS URLs', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('/assets/logo.jpg'), '/assets/logo.jpg');
  assert.equal(
    sanitizeUrl('https://maps.app.goo.gl/inu67kEkuoWxtHxP6'),
    'https://maps.app.goo.gl/inu67kEkuoWxtHxP6',
  );
});

test('calculateReviewSummary computes rounded average rating and count', () => {
  assert.deepEqual(calculateReviewSummary([]), {
    averageRating: 0,
    totalCount: 0,
  });
  assert.deepEqual(
    calculateReviewSummary([{ rating: 5 }, { rating: 5 }, { rating: 4 }]),
    {
      averageRating: 4.7,
      totalCount: 3,
    },
  );
});

test('validateReviewInput enforces valid name, 1-5 rating, and minimum comment length', () => {
  const invalid = validateReviewInput({
    customerName: 'أ',
    rating: 0,
    comment: 'حلو',
  });
  assert.ok(invalid.customerName);
  assert.ok(invalid.rating);
  assert.ok(invalid.comment);

  const valid = validateReviewInput({
    customerName: 'حسام الدين',
    rating: 5,
    comment: 'أكل رائع جداً والكبدة والحواوشي ساخنة ومظبوطة.',
  });
  assert.deepEqual(valid, {});
});
