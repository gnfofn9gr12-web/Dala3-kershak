import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPriceEGP } from '../utils/commerce';
import { BrandImage } from './BrandImage';

export function CartDrawer() {
  const {
    cart,
    totals,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  if (!cartDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلبات"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="إغلاق سلة الطلبات"
        onClick={() => setCartDrawerOpen(false)}
        className="fixed inset-0 bg-black/70 backdrop-blur-xs cursor-default"
      />

      {/* Slide-over Panel (left side in RTL) */}
      <aside className="relative z-10 w-full max-w-md bg-[#21120D] text-[#FFF2D9] h-full flex flex-col border-r-2 border-[#FFC928]/40 shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#FFC928]/20 bg-[#32130D]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FFC928]" aria-hidden="true" />
            <h2 className="font-display font-extrabold text-lg text-[#FFC928]">
              سلة طلباتك ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full bg-[#21120D] text-[#FFF2D9] hover:text-[#FFC928] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#32130D] border border-[#FFC928]/30 flex items-center justify-center text-[#FFC928]">
              <ShoppingBag className="w-8 h-8" aria-hidden="true" />
            </div>
            <p className="font-display font-bold text-lg">السلة فاضية حالياً</p>
            <p className="text-sm text-[#FFF2D9]/75 max-w-xs">
              اختار أشهى سندوتشات الكبدة والمخ والكفتة والحواوشي من منيو دلع كرشك.
            </p>
            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('/menu');
              }}
              className="px-6 py-2.5 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-extrabold text-sm cursor-pointer"
            >
              تصفح المنيو الآن
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3 p-3 rounded-2xl bg-[#32130D] border border-[#FFC928]/15"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#21120D]">
                    <BrandImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-bold text-sm text-[#FFF2D9] leading-snug">
                          {item.name}
                        </h3>
                        {item.variantLabel && (
                          <p className="text-xs text-[#FFC928]/90 mt-0.5">
                            {item.variantLabel}
                          </p>
                        )}
                        {item.extras && item.extras.length > 0 && (
                          <p className="text-[11px] text-[#FFF2D9]/70 mt-0.5">
                            إضافات: {item.extras.join('، ')}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        aria-label={`حذف ${item.name} من السلة`}
                        className="text-[#FFF2D9]/60 hover:text-[#C91D16] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className="font-display font-extrabold text-sm text-[#FFC928] tabular-nums">
                        {item.unitPrice !== null
                          ? formatPriceEGP(item.unitPrice * item.quantity)
                          : 'يُحدد عند التأكيد'}
                      </span>

                      <div className="inline-flex items-center rounded-lg bg-[#21120D] border border-[#FFC928]/25">
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.key, item.quantity + 1)
                          }
                          aria-label={`زيادة كمية ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center text-[#FFC928] hover:bg-[#32130D] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center font-display font-bold text-xs tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCartQuantity(item.key, item.quantity - 1)
                          }
                          aria-label={`تقليل كمية ${item.name}`}
                          className="w-7 h-7 flex items-center justify-center text-[#FFC928] hover:bg-[#32130D] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-[#FFC928]/20 bg-[#32130D] space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-[#FFF2D9]/85">
                  <span>المجموع الفرعي</span>
                  <span className="font-bold tabular-nums">
                    {formatPriceEGP(totals.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#FFF2D9]/85">
                  <span>رسوم التوصيل</span>
                  <span className="font-bold tabular-nums">
                    {totals.deliveryFee !== null
                      ? formatPriceEGP(totals.deliveryFee)
                      : 'تُحدد حسب المنطقة'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-base font-display font-black text-[#FFC928] pt-2 border-t border-[#FFC928]/15">
                  <span>الإجمالي النهائي</span>
                  <span className="tabular-nums">
                    {formatPriceEGP(totals.total)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('/cart');
                  }}
                  className="py-3 px-4 rounded-xl bg-[#21120D] border border-[#FFC928]/40 text-[#FFF2D9] hover:border-[#FFC928] font-display font-bold text-sm cursor-pointer"
                >
                  عرض السلة
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('/checkout');
                  }}
                  className="py-3 px-4 rounded-xl bg-[#FFC928] hover:bg-[#F4B914] text-[#21120D] font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>إتمام الطلب</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
