import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl, formatPriceEGP } from '../utils/commerce';

const QUICK_EXTRAS = [
  'طحينة بلدي',
  'تومية سوري',
  'سلطة خضراء',
  'صوص شيدر',
  'صوص باربيكيو',
  'جبنة موتزاريلا',
];

interface ProductDetailsPageProps {
  productId: string;
}

export function ProductDetailsPage({ productId }: ProductDetailsPageProps) {
  const { products, categories, addToCart, navigate, settings } = useStore();

  const product = products.find((p) => p.id === productId);
  const category = product
    ? categories.find((c) => c.id === product.categoryId)
    : undefined;

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants?.[0]?.id ?? '',
  );
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [qty, setQty] = useState<number>(1);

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
  const lineTotal = unitPrice !== null ? unitPrice * qty : null;

  const toggleExtra = (label: string) => {
    setSelectedExtras((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label],
    );
  };

  const handleAddToCart = () => {
    if (!product.isAvailable) return;
    addToCart({
      productId: product.id,
      name: product.name,
      variantLabel: activeVariant?.label,
      unitPrice,
      quantity: qty,
      image: product.image,
      extras: selectedExtras.length > 0 ? selectedExtras : undefined,
      notes: notes.trim() || undefined,
    });
  };

  const quickWhatsAppUrl = settings.whatsappNumber
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        `مرحباً ${settings.brandName}، أريد طلب:\n- ${product.name}${
          activeVariant ? ` (${activeVariant.label})` : ''
        } × ${qty}\nالسعر: ${formatPriceEGP(lineTotal)}${
          selectedExtras.length ? `\nإضافات: ${selectedExtras.join('، ')}` : ''
        }${notes.trim() ? `\nملاحظات: ${notes.trim()}` : ''}`,
      )
    : '';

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

        {/* Contiguous Purchase Module */}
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

          {/* Purchase Configuration Panel */}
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
              <div className="pt-2 flex items-center gap-3">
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
                  {product.isAvailable ? 'متاح للطلب الآن' : 'غير متاح حالياً'}
                </span>
              </div>
            </div>

            {/* Variants selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="font-display font-extrabold text-sm text-[#21120D]">
                  اختر الحجم / نوع العيش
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

            {/* Optional Add-ons (for food items) */}
            {product.categoryId !== 'cat-drinks' &&
              product.categoryId !== 'cat-extras' && (
                <div className="space-y-2.5">
                  <h2 className="font-display font-extrabold text-sm text-[#21120D]">
                    إضافات وصوصات اختيارية (تُؤكد مع الطلب)
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_EXTRAS.map((extra) => {
                      const checked = selectedExtras.includes(extra);
                      return (
                        <button
                          key={extra}
                          type="button"
                          onClick={() => toggleExtra(extra)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            checked
                              ? 'bg-[#C91D16] text-white border-[#C91D16]'
                              : 'bg-white/75 text-[#32130D] border-[#32130D]/20 hover:border-[#C91D16]'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                          <span>{extra}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

            {/* Kitchen Notes */}
            <div className="space-y-1.5">
              <label
                htmlFor="product-notes"
                className="block font-display font-extrabold text-sm text-[#21120D]"
              >
                ملاحظات خاصة للمطبخ (اختياري)
              </label>
              <textarea
                id="product-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: بدون شطة، زيادة تومية، عيش محمص زيادة..."
                className="w-full rounded-xl bg-white/85 border border-[#32130D]/20 px-3.5 py-2.5 text-sm text-[#21120D] placeholder:text-[#32130D]/45 focus:outline-none focus:border-[#C91D16]"
              />
            </div>

            {/* Quantity & CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded-xl bg-white border border-[#32130D]/20 p-1">
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.min(20, prev + 1))}
                    aria-label="زيادة الكمية"
                    className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#FFC928] text-[#21120D] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center font-display font-black text-base tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    aria-label="تقليل الكمية"
                    className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#FFC928] text-[#21120D] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.isAvailable}
                  onClick={handleAddToCart}
                  className={`flex-1 py-3.5 px-5 rounded-xl font-display font-black text-base flex items-center justify-center gap-2 shadow-md transition-all ${
                    product.isAvailable
                      ? 'bg-[#FFC928] hover:bg-[#F4B914] text-[#21120D] cursor-pointer'
                      : 'bg-[#32130D]/15 text-[#32130D]/60 cursor-not-allowed shadow-none'
                  }`}
                >
                  {product.isAvailable ? (
                    <>
                      <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                      <span>
                        أضف للسلة{' '}
                        {lineTotal !== null ? `— ${formatPriceEGP(lineTotal)}` : ''}
                      </span>
                    </>
                  ) : (
                    <span>هذا الصنف غير متاح حالياً</span>
                  )}
                </button>
              </div>

              {product.isAvailable && quickWhatsAppUrl && (
                <a
                  href={quickWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-[#1D8A4E] hover:bg-[#177240] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>اطلب هذا الصنف مباشرة عبر واتساب</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Related Dishes */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 pt-4">
            <h2 className="font-display font-black text-2xl text-[#FFC928]">
              أصناف أخرى قد تعجبك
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
