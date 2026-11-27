import type {
  CartItem,
  CheckoutFormInput,
  CheckoutValidationErrors,
  CustomerReview,
  Order,
  OrderStatus,
  RestaurantSettings,
} from '../types/restaurant';

export interface CartTotals {
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  itemCount: number;
  hasUnpricedItems: boolean;
}

export function calculateCartTotals(
  items: CartItem[],
  deliveryFee: number | null,
): CartTotals {
  let subtotal = 0;
  let itemCount = 0;
  let hasUnpricedItems = false;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (qty <= 0) continue;
    itemCount += qty;
    if (item.unitPrice === null || Number.isNaN(item.unitPrice)) {
      hasUnpricedItems = true;
    } else {
      subtotal += item.unitPrice * qty;
    }
  }

  const validDeliveryFee =
    deliveryFee !== null && Number.isFinite(deliveryFee) && deliveryFee >= 0
      ? deliveryFee
      : null;

  const total = subtotal + (validDeliveryFee ?? 0);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    deliveryFee: validDeliveryFee,
    total: Math.round(total * 100) / 100,
    itemCount,
    hasUnpricedItems,
  };
}

export function formatPriceEGP(price: number | null | undefined): string {
  if (price === null || price === undefined || Number.isNaN(price)) {
    return 'يُحدد عند التأكيد';
  }
  const formatted = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return `${formatted} ج.م`;
}

export function normalizeEgyptWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0020')) return digits.slice(2);
  if (digits.startsWith('20') && digits.length >= 12) return digits;
  if (digits.startsWith('0') && digits.length === 11) {
    return `2${digits}`;
  }
  if (digits.startsWith('1') && digits.length === 10) {
    return `20${digits}`;
  }
  return digits;
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
): CheckoutValidationErrors {
  const errors: CheckoutValidationErrors = {};
  const name = input.customerName.trim();
  const phoneDigits = input.phone.replace(/[\s\-()+]/g, '');
  const address = input.address.trim();

  if (name.length < 3) {
    errors.customerName = 'يرجى إدخال الاسم بالكامل (3 أحرف على الأقل).';
  }

  if (!/^(?:20)?0?1[0125]\d{8}$/.test(phoneDigits)) {
    errors.phone = 'يرجى إدخال رقم هاتف مصري صحيح (مثال: 010xxxxxxxx).';
  }

  if (address.length < 8) {
    errors.address = 'يرجى إدخال عنوان التوصيل بالتفصيل (8 أحرف على الأقل).';
  }

  return errors;
}

export function buildWhatsAppOrderMessage(
  order: Pick<
    Order,
    | 'orderNumber'
    | 'customerName'
    | 'phone'
    | 'address'
    | 'notes'
    | 'items'
    | 'subtotal'
    | 'deliveryFee'
    | 'total'
    | 'hasUnpricedItems'
  >,
  settings: Pick<RestaurantSettings, 'brandName'>,
): string {
  const lines: string[] = [
    `طلب جديد من *${settings.brandName}*`,
    `رقم الطلب: #${order.orderNumber}`,
    '-------------------------',
    `الاسم: ${order.customerName}`,
    `رقم الهاتف: ${order.phone}`,
    `العنوان: ${order.address}`,
  ];

  if (order.notes && order.notes.trim().length > 0) {
    lines.push(`ملاحظات: ${order.notes.trim()}`);
  }

  lines.push('-------------------------');
  lines.push('تفاصيل الطلب:');

  order.items.forEach((item, index) => {
    const variantPart = item.variantLabel ? ` (${item.variantLabel})` : '';
    const unitText = formatPriceEGP(item.unitPrice);
    const lineTotalText =
      item.lineTotal !== null ? formatPriceEGP(item.lineTotal) : 'يُحدد عند التأكيد';
    lines.push(
      `${index + 1}. ${item.name}${variantPart} × ${item.quantity} — سعر الوحدة: ${unitText} | الإجمالي: ${lineTotalText}`,
    );
    if (item.extras && item.extras.length > 0) {
      lines.push(`   إضافات: ${item.extras.join('، ')}`);
    }
    if (item.notes && item.notes.trim()) {
      lines.push(`   ملاحظة الطبق: ${item.notes.trim()}`);
    }
  });

  lines.push('-------------------------');
  lines.push(`المجموع الفرعي: ${formatPriceEGP(order.subtotal)}`);
  lines.push(
    `رسوم التوصيل: ${
      order.deliveryFee !== null
        ? formatPriceEGP(order.deliveryFee)
        : 'تُحدد حسب المنطقة عند التأكيد'
    }`,
  );
  lines.push(
    `الإجمالي النهائي: ${formatPriceEGP(order.total)}${
      order.hasUnpricedItems ? ' (+ أصناف يُحدد سعرها عند التأكيد)' : ''
    }`,
  );
  lines.push('طريقة الدفع: الدفع عند الاستلام (كاش)');

  return lines.join('\n');
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const normalized = normalizeEgyptWhatsAppNumber(rawPhone);
  if (!normalized) return '';
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function sanitizeUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'طلب جديد',
  preparing: 'قيد التحضير',
  delivering: 'في الطريق للتوصيل',
  completed: 'تم التسليم',
  cancelled: 'ملغي',
};

export interface ReviewSummary {
  averageRating: number;
  totalCount: number;
}

export function calculateReviewSummary(
  reviews: Pick<CustomerReview, 'rating'>[],
): ReviewSummary {
  if (!reviews.length) {
    return { averageRating: 0, totalCount: 0 };
  }
  let sum = 0;
  let validCount = 0;
  for (const rev of reviews) {
    if (Number.isFinite(rev.rating) && rev.rating >= 1 && rev.rating <= 5) {
      sum += rev.rating;
      validCount += 1;
    }
  }
  if (validCount === 0) {
    return { averageRating: 0, totalCount: 0 };
  }
  return {
    averageRating: Math.round((sum / validCount) * 10) / 10,
    totalCount: validCount,
  };
}

export interface ReviewFormInput {
  customerName: string;
  rating: number;
  comment: string;
}

export interface ReviewValidationErrors {
  customerName?: string;
  rating?: string;
  comment?: string;
}

export function validateReviewInput(
  input: ReviewFormInput,
): ReviewValidationErrors {
  const errors: ReviewValidationErrors = {};
  if (input.customerName.trim().length < 2) {
    errors.customerName = 'يرجى كتابة اسمك (حرفين على الأقل).';
  }
  if (
    !Number.isInteger(input.rating) ||
    input.rating < 1 ||
    input.rating > 5
  ) {
    errors.rating = 'يرجى اختيار تقييم من 1 إلى 5 نجوم.';
  }
  if (input.comment.trim().length < 10) {
    errors.comment = 'يرجى كتابة رأيك بشكل واضح (10 أحرف على الأقل).';
  }
  return errors;
}
