import React, { useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Copy,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitOrderToFirestore } from '../lib/firestoreStore';
import type {
  CheckoutFormInput,
  CheckoutValidationErrors,
  Order,
  OrderItemSnapshot,
} from '../types/restaurant';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  formatPriceEGP,
  validateCheckoutForm,
} from '../utils/commerce';

export function CheckoutPage() {
  const {
    cart,
    products,
    offers,
    totals,
    settings,
    clearCart,
    lastOrder,
    setLastOrder,
    navigate,
    showToast,
  } = useStore();

  const [form, setForm] = useState<CheckoutFormInput>({
    customerName: '',
    phone: '',
    address: '',
    notes: '',
    paymentMethod: 'cash_on_delivery',
  });
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [serverError, setServerError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const activeOrder = confirmedOrder ?? (cart.length === 0 ? lastOrder : null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    const validation = validateCheckoutForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      let subtotal = 0;
      let hasUnpricedItems = false;

      const orderItems: OrderItemSnapshot[] = cart.map((item) => {
        const catalogProduct = products.find((p) => p.id === item.productId);
        const catalogOffer = !catalogProduct
          ? offers.find(
              (o) => `offer:${o.id}` === item.productId || o.id === item.productId,
            )
          : undefined;

        let resolvedName = item.name;
        let resolvedUnitPrice: number | null = item.unitPrice;

        if (catalogProduct) {
          resolvedName = catalogProduct.name;
          if (item.variantLabel && catalogProduct.variants?.length) {
            const matchedVariant = catalogProduct.variants.find(
              (v) => v.label === item.variantLabel,
            );
            resolvedUnitPrice = matchedVariant
              ? matchedVariant.price
              : catalogProduct.price;
          } else {
            resolvedUnitPrice = catalogProduct.price;
          }
        } else if (catalogOffer) {
          resolvedName = catalogOffer.title;
          resolvedUnitPrice = catalogOffer.offerPrice;
        }

        let lineTotal: number | null = null;
        if (resolvedUnitPrice === null) {
          hasUnpricedItems = true;
        } else {
          lineTotal = Math.round(resolvedUnitPrice * item.quantity * 100) / 100;
          subtotal += lineTotal;
        }

        return {
          productId: item.productId,
          name: resolvedName,
          variantLabel: item.variantLabel,
          unitPrice: resolvedUnitPrice,
          quantity: item.quantity,
          lineTotal,
          extras: item.extras,
          notes: item.notes,
        };
      });

      const roundedSubtotal = Math.round(subtotal * 100) / 100;
      const deliveryFee = settings.deliveryFee;
      const finalTotal =
        Math.round((roundedSubtotal + (deliveryFee ?? 0)) * 100) / 100;

      const savedOrder = await submitOrderToFirestore({
        customerName: form.customerName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
        items: orderItems,
        subtotal: roundedSubtotal,
        deliveryFee,
        total: finalTotal,
        hasUnpricedItems,
      });

      setConfirmedOrder(savedOrder);
      setLastOrder(savedOrder);
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(`تم تأكيد وحفظ طلبك رقم #${savedOrder.orderNumber} بنجاح!`, 'green');
    } catch {
      setServerError('تعذر تسجيل الطلب حالياً. يرجى التأكد من الاتصال بالإنترنت والمحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  // Confirmation Screen
  if (activeOrder) {
    const waMessage = buildWhatsAppOrderMessage(activeOrder, settings);
    const waUrl = buildWhatsAppUrl(settings.whatsappNumber, waMessage);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(waMessage);
        setCopied(true);
        showToast('تم نسخ تفاصيل الطلب بنجاح', 'green');
        window.setTimeout(() => setCopied(false), 2500);
      } catch {
        showToast('تعذر النسخ التلقائي، يمكنك تحديد النص يدوياً', 'red');
      }
    };

    return (
      <div className="wood-bg min-h-[75vh] py-10 md:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 sm:p-10 shadow-2xl border-2 border-[#FFC928] space-y-6">
            <div className="text-center space-y-3 border-b border-[#32130D]/15 pb-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#1D8A4E] text-white flex items-center justify-center shadow-lg">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>
              <h1 className="font-display font-black text-3xl text-[#21120D]">
                تم استلام طلبك بنجاح!
              </h1>
              <p className="text-sm text-[#32130D]/80">
                رقم الطلب الخاص بك هو{' '}
                <span
                  data-testid="confirmed-order-number"
                  className="font-display font-black text-[#C91D16] text-base"
                >
                  #{activeOrder.orderNumber}
                </span>
              </p>
              <p className="text-xs text-[#32130D]/75">
                تم حفظ الطلب في نظام المطعم. أرسله الآن عبر واتساب لتأكيد التوصيل السريع!
              </p>
            </div>

            {/* Customer & Receipt Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/75 rounded-2xl p-4 border border-[#32130D]/10 text-sm">
              <div>
                <span className="text-xs text-[#32130D]/65 block">الاسم</span>
                <strong className="font-display">{activeOrder.customerName}</strong>
              </div>
              <div>
                <span className="text-xs text-[#32130D]/65 block">رقم الهاتف</span>
                <strong className="font-display tabular-nums" dir="ltr">
                  {activeOrder.phone}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <span className="text-xs text-[#32130D]/65 block">عنوان التوصيل</span>
                <strong>{activeOrder.address}</strong>
              </div>
              {activeOrder.notes && (
                <div className="sm:col-span-2">
                  <span className="text-xs text-[#32130D]/65 block">ملاحظات</span>
                  <span>{activeOrder.notes}</span>
                </div>
              )}
            </div>

            {/* Itemized Receipt */}
            <div className="space-y-2.5">
              <h2 className="font-display font-extrabold text-base text-[#21120D]">
                تفاصيل الأصناف
              </h2>
              <div className="divide-y divide-[#32130D]/10 bg-white/75 rounded-2xl border border-[#32130D]/10 px-4">
                {activeOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="py-3 flex items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <span className="font-bold">
                        {item.name}
                        {item.variantLabel ? ` (${item.variantLabel})` : ''}
                      </span>
                      <span className="text-xs text-[#32130D]/70 mr-2 tabular-nums">
                        × {item.quantity} ({formatPriceEGP(item.unitPrice)})
                      </span>
                    </div>
                    <span className="font-display font-extrabold text-[#C91D16] tabular-nums shrink-0">
                      {formatPriceEGP(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#32130D] text-[#FFF2D9] p-4 space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span>المجموع الفرعي</span>
                  <span className="tabular-nums font-bold">
                    {formatPriceEGP(activeOrder.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>رسوم التوصيل</span>
                  <span className="tabular-nums font-bold">
                    {activeOrder.deliveryFee !== null
                      ? formatPriceEGP(activeOrder.deliveryFee)
                      : 'تُحدد حسب المنطقة'}
                  </span>
                </div>
                <div className="flex justify-between text-base font-display font-black text-[#FFC928] pt-2 border-t border-[#FFC928]/20">
                  <span>الإجمالي النهائي</span>
                  <span className="tabular-nums">
                    {formatPriceEGP(activeOrder.total)}
                  </span>
                </div>
              </div>
            </div>

            {/* WhatsApp Ordering Action + Message Preview */}
            <div className="space-y-3 pt-2">
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="whatsapp-order-link"
                  className="w-full py-4 px-6 rounded-2xl bg-[#1D8A4E] hover:bg-[#177240] text-white font-display font-black text-base flex items-center justify-center gap-2.5 shadow-lg transition-colors"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  <span>إرسال الطلب عبر واتساب الآن ({settings.whatsappNumber})</span>
                </a>
              ) : (
                <p className="text-xs text-[#C91D16] font-bold text-center">
                  لم يتم تعيين رقم واتساب بعد — يمكن ضبطه من لوحة التحكم.
                </p>
              )}

              <div className="rounded-2xl bg-white/80 border border-[#32130D]/15 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#32130D]/75">
                    معاينة رسالة واتساب الجاهزة
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C91D16] hover:underline cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copied ? 'تم النسخ!' : 'نسخ نص الطلب'}</span>
                  </button>
                </div>
                <pre className="text-xs text-[#21120D] whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
                  {waMessage}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmedOrder(null);
                    setLastOrder(null);
                    navigate('/menu');
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-extrabold text-sm cursor-pointer"
                >
                  طلب جديد من المنيو
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="px-6 py-2.5 rounded-xl bg-[#32130D] text-[#FFF2D9] font-display font-bold text-sm cursor-pointer"
                >
                  العودة للرئيسية
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart guard
  if (cart.length === 0) {
    return (
      <div className="wood-bg min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-[#32130D] border border-[#FFC928]/35 p-8 text-center space-y-4">
          <ShoppingBag className="w-12 h-12 text-[#FFC928] mx-auto" aria-hidden="true" />
          <h1 className="font-display font-black text-2xl text-[#FFC928]">
            السلة فارغة
          </h1>
          <p className="text-sm text-[#FFF2D9]/80">
            أضف أصنافك المفضلة من المنيو أولاً لتتمكن من إتمام الطلب.
          </p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="px-6 py-3 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-black text-sm cursor-pointer"
          >
            تصفح المنيو
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wood-bg min-h-[75vh] py-10 md:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#FFC928]/20 pb-4">
          <h1 className="font-display font-black text-3xl sm:text-4xl text-[#FFC928]">
            إتمام الطلب
          </h1>
          <p className="text-sm text-[#FFF2D9]/80 mt-1">
            أدخل بيانات التوصيل لتأكيد طلبك وإرساله مباشرة للمطعم عبر واتساب.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Arabic Checkout Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 sm:p-8 shadow-2xl border-2 border-[#FFC928]/50 space-y-5"
          >
            <h2 className="font-display font-black text-xl text-[#C91D16] border-b border-[#32130D]/10 pb-3">
              بيانات التوصيل
            </h2>

            {serverError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#C91D16]/12 border border-[#C91D16] text-[#9D130E] text-sm font-bold"
              >
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-name"
                className="block font-display font-bold text-sm"
              >
                الاسم بالكامل <span className="text-[#C91D16]">*</span>
              </label>
              <input
                id="checkout-name"
                name="customerName"
                type="text"
                required
                value={form.customerName}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, customerName: e.target.value }));
                  if (errors.customerName) {
                    setErrors((prev) => ({ ...prev, customerName: undefined }));
                  }
                }}
                placeholder="مثال: أحمد محمود محمد"
                className={`w-full rounded-xl bg-white px-4 py-3 text-sm border-2 focus:outline-none ${
                  errors.customerName
                    ? 'border-[#C91D16]'
                    : 'border-[#32130D]/15 focus:border-[#C91D16]'
                }`}
              />
              {errors.customerName && (
                <p role="alert" className="text-xs font-bold text-[#C91D16]">
                  {errors.customerName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-phone"
                className="block font-display font-bold text-sm"
              >
                رقم الهاتف (موبايل) <span className="text-[#C91D16]">*</span>
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                dir="ltr"
                required
                value={form.phone}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, phone: e.target.value }));
                  if (errors.phone) {
                    setErrors((prev) => ({ ...prev, phone: undefined }));
                  }
                }}
                placeholder="010xxxxxxxx"
                className={`w-full rounded-xl bg-white px-4 py-3 text-sm text-right border-2 focus:outline-none ${
                  errors.phone
                    ? 'border-[#C91D16]'
                    : 'border-[#32130D]/15 focus:border-[#C91D16]'
                }`}
              />
              {errors.phone && (
                <p role="alert" className="text-xs font-bold text-[#C91D16]">
                  {errors.phone}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-address"
                className="block font-display font-bold text-sm"
              >
                عنوان التوصيل بالتفصيل <span className="text-[#C91D16]">*</span>
              </label>
              <textarea
                id="checkout-address"
                name="address"
                rows={3}
                required
                value={form.address}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, address: e.target.value }));
                  if (errors.address) {
                    setErrors((prev) => ({ ...prev, address: undefined }));
                  }
                }}
                placeholder="الحي، الشارع، رقم العمارة، الدور، علامة مميزة..."
                className={`w-full rounded-xl bg-white px-4 py-3 text-sm border-2 focus:outline-none ${
                  errors.address
                    ? 'border-[#C91D16]'
                    : 'border-[#32130D]/15 focus:border-[#C91D16]'
                }`}
              />
              {errors.address && (
                <p role="alert" className="text-xs font-bold text-[#C91D16]">
                  {errors.address}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="checkout-notes"
                className="block font-display font-bold text-sm"
              >
                ملاحظات إضافية (اختياري)
              </label>
              <textarea
                id="checkout-notes"
                name="notes"
                rows={2}
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="أي تعليمات إضافية للمندوب أو المطبخ..."
                className="w-full rounded-xl bg-white px-4 py-3 text-sm border-2 border-[#32130D]/15 focus:border-[#C91D16] focus:outline-none"
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-2.5 pt-2">
              <span className="block font-display font-bold text-sm">
                طريقة الدفع
              </span>
              <label className="flex items-center gap-3 p-4 rounded-2xl bg-white border-2 border-[#C91D16] cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash_on_delivery"
                  checked={form.paymentMethod === 'cash_on_delivery'}
                  onChange={() =>
                    setForm((prev) => ({
                      ...prev,
                      paymentMethod: 'cash_on_delivery',
                    }))
                  }
                  className="accent-[#C91D16] w-4 h-4"
                />
                <Banknote className="w-5 h-5 text-[#C91D16] shrink-0" aria-hidden="true" />
                <div>
                  <div className="font-display font-extrabold text-sm">
                    الدفع عند الاستلام (كاش)
                  </div>
                  <div className="text-xs text-[#32130D]/75">
                    ادفع نقداً عند استلام طلبك ساخناً حتى باب المنزل
                    {settings.walletNumber
                      ? ` — كما يتوفر تحويل كاش / انستاباي على ${settings.walletNumber}`
                      : ''}
                  </div>
                </div>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-2xl bg-[#FFC928] hover:bg-[#F4B914] disabled:opacity-60 text-[#21120D] font-display font-black text-base shadow-lg transition-all cursor-pointer"
            >
              {submitting ? 'جاري تسجيل الطلب...' : 'تأكيد الطلب والمتابعة للواتساب'}
            </button>
          </form>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-5 rounded-3xl bg-[#32130D] border-2 border-[#FFC928]/40 p-6 shadow-2xl space-y-5 sticky top-24">
            <h2 className="font-display font-black text-xl text-[#FFC928] border-b border-[#FFC928]/20 pb-3">
              ملخص طلبك ({totals.itemCount})
            </h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pl-1">
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="flex items-start justify-between gap-3 text-sm pb-3 border-b border-[#FFC928]/10 last:border-b-0"
                >
                  <div>
                    <div className="font-bold text-[#FFF2D9]">
                      {item.name}
                      {item.variantLabel ? ` (${item.variantLabel})` : ''}
                    </div>
                    <div className="text-xs text-[#FFF2D9]/70 tabular-nums">
                      الكمية: {item.quantity} × {formatPriceEGP(item.unitPrice)}
                    </div>
                  </div>
                  <span className="font-display font-extrabold text-[#FFC928] tabular-nums shrink-0">
                    {item.unitPrice !== null
                      ? formatPriceEGP(item.unitPrice * item.quantity)
                      : 'يُحدد عند التأكيد'}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-[#FFC928]/20">
              <div className="flex justify-between">
                <span className="text-[#FFF2D9]/80">المجموع الفرعي</span>
                <span className="font-bold tabular-nums">
                  {formatPriceEGP(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#FFF2D9]/80">رسوم التوصيل</span>
                <span className="font-bold tabular-nums">
                  {totals.deliveryFee !== null
                    ? formatPriceEGP(totals.deliveryFee)
                    : 'تُحدد حسب المنطقة'}
                </span>
              </div>
              <div className="flex justify-between text-lg font-display font-black text-[#FFC928] pt-3 border-t border-[#FFC928]/20">
                <span>الإجمالي النهائي</span>
                <span className="tabular-nums">{formatPriceEGP(totals.total)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
