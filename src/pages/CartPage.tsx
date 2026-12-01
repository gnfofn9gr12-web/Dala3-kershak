import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { useStore } from '../context/StoreContext';
import { formatPriceEGP } from '../utils/commerce';

export function CartPage() {
  const {
    cart,
    totals,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigate,
  } = useStore();

  return (
    <div className="wood-bg min-h-[75vh] py-10 md:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#FFC928]/20 pb-5">
          <div>
            <h1 className="font-display font-black text-3xl sm:text-4xl text-[#FFC928]">
              سلة الطلبات
            </h1>
            <p className="text-sm text-[#FFF2D9]/80 mt-1">
              راجع طلباتك وعدّل الكميات قبل تأكيد التوصيل.
            </p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-bold text-[#FFF2D9]/75 hover:text-[#C91D16] underline underline-offset-4 cursor-pointer"
            >
              إفراغ السلة بالكامل
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl bg-[#32130D]/90 border border-[#FFC928]/30 p-12 text-center space-y-5">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#21120D] border-2 border-[#FFC928]/40 flex items-center justify-center text-[#FFC928]">
              <ShoppingBag className="w-10 h-10" aria-hidden="true" />
            </div>
            <h2 className="font-display font-black text-2xl text-[#FFF2D9]">
              سلة الطلبات فارغة حالياً
            </h2>
            <p className="text-sm text-[#FFF2D9]/80 max-w-md mx-auto">
              لسه ما اخترتش وجبتك! تصفح المنيو واختار من أشهى سندوتشات الكبدة والمخ والكفتة والحواوشي والركن السوري.
            </p>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-base cursor-pointer"
            >
              <span>تصفح المنيو الآن</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => (
                <article
                  key={item.key}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-[#FFF2D9] text-[#21120D] shadow-lg border-2 border-[#FFC928]/40"
                >
                  <div className="w-full sm:w-28 h-36 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-[#21120D]">
                    <BrandImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display font-black text-lg text-[#21120D]">
                          {item.name}
                        </h2>
                        {item.variantLabel && (
                          <p className="text-xs font-bold text-[#C91D16] mt-0.5">
                            الخيار: {item.variantLabel}
                          </p>
                        )}
                        {item.extras && item.extras.length > 0 && (
                          <p className="text-xs text-[#32130D]/80 mt-0.5">
                            إضافات: {item.extras.join('، ')}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-xs text-[#32130D]/75 mt-0.5">
                            ملاحظة: {item.notes}
                          </p>
                        )}
                        <p className="text-xs text-[#32130D]/70 mt-1 tabular-nums">
                          سعر الوحدة: {formatPriceEGP(item.unitPrice)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`حذف ${item.name}`}
                        className="p-2 rounded-xl text-[#32130D]/60 hover:text-white hover:bg-[#C91D16] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#32130D]/10">
                      <div className="inline-flex items-center rounded-xl bg-white border border-[#32130D]/15 p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.key, item.quantity + 1)
                          }
                          aria-label={`زيادة كمية ${item.name}`}
                          className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#FFC928] text-[#21120D] cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <span className="w-9 text-center font-display font-black text-sm tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.key, item.quantity - 1)
                          }
                          aria-label={`تقليل كمية ${item.name}`}
                          className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-[#FFC928] text-[#21120D] cursor-pointer"
                        >
                          <Minus className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="font-display font-black text-lg text-[#C91D16] tabular-nums">
                        {item.unitPrice !== null
                          ? formatPriceEGP(item.unitPrice * item.quantity)
                          : 'يُحدد عند التأكيد'}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Order Summary Card */}
            <aside className="lg:col-span-4 rounded-3xl bg-[#32130D] border-2 border-[#FFC928]/40 p-6 shadow-2xl space-y-5 sticky top-24">
              <h2 className="font-display font-black text-xl text-[#FFC928] border-b border-[#FFC928]/20 pb-3">
                ملخص الطلب
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#FFF2D9]/80">عدد الأصناف</span>
                  <span className="font-bold tabular-nums">{totals.itemCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#FFF2D9]/80">المجموع الفرعي</span>
                  <span className="font-bold tabular-nums">
                    {formatPriceEGP(totals.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#FFF2D9]/80">رسوم التوصيل</span>
                  <span className="font-bold tabular-nums">
                    {totals.deliveryFee !== null
                      ? formatPriceEGP(totals.deliveryFee)
                      : 'تُحدد حسب المنطقة'}
                  </span>
                </div>
                {totals.hasUnpricedItems && (
                  <p className="text-xs text-[#FFC928]/90 bg-[#21120D] rounded-xl p-2.5">
                    يحتوي طلبك على إضافات يُحدد سعرها عند التأكيد مع المطعم.
                  </p>
                )}
                <div className="flex items-center justify-between text-lg font-display font-black text-[#FFC928] pt-3 border-t border-[#FFC928]/20">
                  <span>الإجمالي النهائي</span>
                  <span className="tabular-nums">
                    {formatPriceEGP(totals.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="w-full py-3.5 px-5 rounded-2xl bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>متابعة لإتمام الطلب</span>
                  <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="w-full py-3 px-5 rounded-2xl bg-[#21120D] hover:bg-[#2B140E] border border-[#FFC928]/30 text-[#FFF2D9] font-display font-bold text-sm cursor-pointer"
                >
                  إضافة أصناف أخرى
                </button>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
