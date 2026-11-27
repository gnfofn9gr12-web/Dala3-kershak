import { ArrowLeft, Heart, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPriceEGP } from '../utils/commerce';

export function StickyCartBar() {
  const { totals, navigate } = useStore();

  if (totals.itemCount === 0) return null;

  return (
    <div
      data-testid="sticky-cart-bar"
      className="sticky bottom-0 z-30 bg-[#21120D]/95 backdrop-blur-md border-t-2 border-[#FFC928] shadow-[0_-8px_28px_rgba(0,0,0,0.55)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        <div className="hidden md:flex items-center gap-2 text-[#FFC928] font-display font-extrabold text-lg">
          <Heart className="w-4 h-4" aria-hidden="true" />
          <span>دلع كَرْشَك ... دايماً أحلى معانا</span>
          <Heart className="w-4 h-4" aria-hidden="true" />
        </div>

        <div className="flex items-center gap-3 text-[#FFF2D9]">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#32130D] border border-[#FFC928]/50">
            <ShoppingCart className="w-5 h-5 text-[#FFC928]" aria-hidden="true" />
            <span className="absolute -top-1 -left-1 min-w-5 h-5 px-1 rounded-full bg-[#C91D16] text-white text-xs font-extrabold flex items-center justify-center tabular-nums">
              {totals.itemCount}
            </span>
          </div>
          <div className="leading-tight">
            <div className="text-xs text-[#FFF2D9]/75">المجموع</div>
            <div className="font-display font-black text-base sm:text-lg text-[#FFC928] tabular-nums">
              {formatPriceEGP(totals.total)}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/checkout')}
          className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 rounded-full bg-[#FFC928] hover:bg-[#F5BA14] text-[#21120D] font-display font-black text-sm sm:text-base shadow-lg transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <span>إتمام الطلب</span>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
