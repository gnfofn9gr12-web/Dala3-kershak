import { useState } from 'react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/restaurant';
import { formatPriceEGP } from '../utils/commerce';
import { BrandImage } from './BrandImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, navigate } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id ?? '',
  );
  const [qty, setQty] = useState<number>(1);

  const activeVariant = product.variants?.find(
    (v) => v.id === selectedVariantId,
  );
  const displayPrice = activeVariant ? activeVariant.price : product.price;

  const handleAdd = () => {
    if (!product.isAvailable) return;
    addToCart({
      productId: product.id,
      name: product.name,
      variantLabel: activeVariant?.label,
      unitPrice: displayPrice,
      quantity: qty,
      image: product.image,
    });
    setQty(1);
  };

  return (
    <article className="group flex flex-col h-full bg-[#FFF2D9] text-[#21120D] rounded-2xl overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.42)] border-2 border-[#FFC928]/40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#FFC928] hover:shadow-[0_20px_38px_rgba(0,0,0,0.55)]">
      <button
        type="button"
        onClick={() => navigate(`/product/${product.id}`)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#21120D] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928]"
        aria-label={`عرض تفاصيل ${product.name}`}
      >
        <BrandImage
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            product.isAvailable
              ? 'group-hover:scale-108'
              : 'grayscale-[45%] opacity-75'
          }`}
        />
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-[#21120D]/65 flex items-center justify-center">
            <span
              data-testid="product-unavailable-badge"
              className="px-3.5 py-1.5 rounded-xl bg-[#C91D16] text-white text-xs font-display font-extrabold border border-[#FFC928]/60 shadow-lg"
            >
              غير متاح حالياً
            </span>
          </div>
        )}
      </button>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate(`/product/${product.id}`)}
            className="font-display text-lg font-extrabold text-[#21120D] hover:text-[#C91D16] transition-colors leading-snug"
          >
            {product.name}
          </button>
          <p className="mt-1 text-xs text-[#32130D]/80 line-clamp-2 leading-relaxed min-h-[2.4rem]">
            {product.description}
          </p>
        </div>

        {product.variants && product.variants.length > 0 && (
          <div
            className="flex flex-wrap items-center justify-center gap-1.5"
            role="group"
            aria-label={`خيارات ${product.name}`}
          >
            {product.variants.map((variant) => {
              const active = variant.id === selectedVariantId;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#32130D] text-[#FFC928]'
                      : 'bg-[#F3DFB9] text-[#32130D] hover:bg-[#EBD09F]'
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-auto pt-1 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center justify-center px-3.5 py-1 rounded-full bg-[#C91D16] text-white font-display font-extrabold text-sm tabular-nums shadow-sm whitespace-nowrap">
              {formatPriceEGP(displayPrice)}
            </span>

            <div
              className={`inline-flex items-center rounded-xl bg-[#F3DFB9] border border-[#32130D]/15 p-0.5 ${
                !product.isAvailable ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={() => setQty((prev) => Math.min(20, prev + 1))}
                aria-label={`زيادة كمية ${product.name}`}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#21120D] hover:bg-[#FFC928] transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="w-7 text-center font-display font-bold text-sm tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label={`تقليل كمية ${product.name}`}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-[#21120D] hover:bg-[#FFC928] transition-colors"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!product.isAvailable}
            onClick={handleAdd}
            className={`w-full py-2.5 px-4 rounded-xl font-display font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-all whitespace-nowrap ${
              product.isAvailable
                ? 'bg-[#FFC928] hover:bg-[#F5BA14] active:scale-[0.98] text-[#21120D] cursor-pointer'
                : 'bg-[#32130D]/15 text-[#32130D]/60 cursor-not-allowed'
            }`}
          >
            {product.isAvailable ? (
              <>
                <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span>أضف للسلة</span>
              </>
            ) : (
              <span>غير متاح حالياً</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
