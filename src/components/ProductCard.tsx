import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/restaurant';
import { formatPriceEGP } from '../utils/commerce';
import { BrandImage } from './BrandImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id ?? '',
  );

  const activeVariant = product.variants?.find(
    (v) => v.id === selectedVariantId,
  );
  const displayPrice = activeVariant ? activeVariant.price : product.price;

  return (
    <article className="group flex flex-col h-full bg-[#FFF2D9] text-[#21120D] rounded-2xl overflow-hidden shadow-[0_12px_28px_rgba(0,0,0,0.42)] border-2 border-[#FFC928]/40 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-[#FFC928] hover:shadow-[0_20px_38px_rgba(0,0,0,0.55)]">
      <button
        type="button"
        onClick={() => navigate(`/product/${product.id}`)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#21120D] text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC928] cursor-pointer"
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
            className="font-display text-lg font-extrabold text-[#21120D] hover:text-[#C91D16] transition-colors leading-snug cursor-pointer"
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
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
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

        <div className="mt-auto pt-2 border-t border-[#32130D]/10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-full bg-[#C91D16] text-white font-display font-extrabold text-sm tabular-nums shadow-sm whitespace-nowrap">
            {formatPriceEGP(displayPrice)}
          </span>

          {product.isAvailable ? (
            <button
              type="button"
              onClick={() => navigate(`/product/${product.id}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F3DFB9] hover:bg-[#FFC928] text-[#21120D] font-display font-extrabold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>التفاصيل</span>
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-[#32130D]/12 text-[#32130D]/70 font-display font-bold text-xs whitespace-nowrap">
              غير متاح حالياً
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
