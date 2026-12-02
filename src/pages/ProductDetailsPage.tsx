import { useMemo, useState } from 'react';
import { ArrowRight, UtensilsCrossed } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { formatPriceEGP } from '../utils/commerce';

interface ProductDetailsPageProps {
  productId: string;
}

export function ProductDetailsPage({ productId }: ProductDetailsPageProps) {
  const { products, categories, navigate } = useStore();

  const product = products.find((p) => p.id === productId);
  const category = product
    ? categories.find((c) => c.id === product.categoryId)
    : undefined;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants?.[0]?.id ?? '',
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.categoryId === product.categoryId &&
          p.id !== product.id &&
          p.isAvailable,
      )
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="wood-bg min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-[#32130D] border border-[#FFC928]/30 p-8 text-center space-y-4">
          <h1 className="font-display font-black text-2xl text-[#FFC928]">
            الصنف غير موجود
          </h1>
          <p className="text-sm text-[#FFF2D9]/80">
            ربما تم تحديث القائمة أو حذف هذا الصنف. يمكنك تصفح باقي أصنافنا الشهية.
          </p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="px-6 py-3 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-extrabold text-sm cursor-pointer"
          >
            العودة إلى المنيو
          </button>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants?.find((v) => v.id === selectedVariantId) ??
    product.variants?.[0];
  const unitPrice = activeVariant ? activeVariant.price : product.price;

  return (
    <div className="wood-bg py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumb */}
        <nav aria-label="مسار الصفحة" className="flex items-center gap-2 text-sm text-[#FFF2D9]/75">
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-1.5 hover:text-[#FFC928] cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>العودة للمنيو</span>
          </button>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigate(`/menu?category=${category.id}`)}
                className="hover:text-[#FFC928] cursor-pointer"
              >
                {category.name}
              </button>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span className="text-[#FFC928] font-bold">{product.name}</span>
        </nav>

        {/* Menu Item Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Product Image */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border-2 border-[#FFC928]/40 shadow-2xl bg-[#21120D] aspect-[4/3]">
              <BrandImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Menu Details Card */}
          <div className="lg:col-span-6 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 sm:p-8 shadow-2xl border-2 border-[#FFC928]/50 space-y-6">
            <div className="space-y-2 border-b border-[#32130D]/10 pb-4">
              {category && (
                <p className="text-xs font-bold text-[#C91D16]">{category.name}</p>
              )}
              <h1 className="font-display font-black text-3xl sm:text-4xl text-[#21120D]">
                {product.name}
              </h1>
              <p className="text-sm sm:text-base text-[#32130D]/85 leading-relaxed">
                {product.description}
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#C91D16] text-white font-display font-black text-xl tabular-nums">
                  {formatPriceEGP(unitPrice)}
                </span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-display font-bold ${
                    product.isAvailable
                      ? 'bg-[#1D8A4E]/15 text-[#146538]'
                      : 'bg-[#C91D16]/15 text-[#C91D16]'
                  }`}
                >
                  {product.isAvailable ? 'متاح حالياً' : 'غير متاح حالياً'}
                </span>
              </div>
            </div>

            {/* Variants & Prices List */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="font-display font-extrabold text-sm text-[#21120D]">
                  الأحجام / أنواع العيش والأسعار
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {product.variants.map((variant) => {
                    const active = variant.id === activeVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`p-3 rounded-xl border-2 text-right transition-all cursor-pointer ${
                          active
                            ? 'bg-[#32130D] border-[#32130D] text-[#FFC928]'
                            : 'bg-white/70 border-[#32130D]/15 text-[#21120D] hover:border-[#C91D16]'
                        }`}
                      >
                        <div className="font-display font-bold text-sm">
                          {variant.label}
                        </div>
                        <div
                          className={`text-xs font-extrabold mt-0.5 tabular-nums ${
                            active ? 'text-white' : 'text-[#C91D16]'
                          }`}
                        >
                          {formatPriceEGP(variant.price)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="w-full py-3.5 px-5 rounded-xl bg-[#FFC928] hover:bg-[#F4B914] text-[#21120D] font-display font-black text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <UtensilsCrossed className="w-5 h-5" aria-hidden="true" />
                <span>العودة لتصفح المنيو</span>
              </button>
            </div>
          </div>
        </div>

        {/* Related Dishes */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-4">
            <h2 className="font-display font-black text-2xl text-[#FFC928]">
              أصناف أخرى في نفس القسم
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
