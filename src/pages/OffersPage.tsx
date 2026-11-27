import { Flame, ShoppingCart, Tag } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { StickyCartBar } from '../components/StickyCartBar';
import { useStore } from '../context/StoreContext';
import { formatPriceEGP } from '../utils/commerce';

export function OffersPage() {
  const { offers, addToCart, navigate } = useStore();
  const activeOffers = offers.filter((o) => o.isActive);

  return (
    <div className="wood-bg min-h-screen flex flex-col">
      <section className="py-10 md:py-14 flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-[#C91D16] text-white font-display font-extrabold text-sm">
              <Flame className="w-4 h-4 text-[#FFC928]" aria-hidden="true" />
              <span>أقوى عروض دلع كرشك</span>
            </div>
            <h1 className="font-display font-black text-4xl sm:text-5xl hero-gold-title">
              العروض والتوفير
            </h1>
            <p className="text-sm sm:text-base text-[#FFF2D9]/85 max-w-2xl mx-auto">
              وجبات العيلة وعروض الصحاب بأحلى طعم وأوفر سعر — اطلب العرض مباشرة وأضفه إلى سلتك بضغطة واحدة.
            </p>
          </div>

          {activeOffers.length === 0 ? (
            <div className="rounded-3xl bg-[#32130D] border border-[#FFC928]/30 p-12 text-center space-y-4">
              <Tag className="w-12 h-12 text-[#FFC928] mx-auto" aria-hidden="true" />
              <h2 className="font-display font-bold text-2xl text-[#FFC928]">
                لا توجد عروض مفعلة حالياً
              </h2>
              <p className="text-sm text-[#FFF2D9]/80">
                تصفح قائمة الطعام الكاملة لاختيار أشهى الوجبات والسندوتشات.
              </p>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="px-6 py-3 rounded-xl bg-[#FFC928] text-[#21120D] font-display font-black text-sm cursor-pointer"
              >
                تصفح المنيو
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeOffers.map((offer) => (
                <article
                  key={offer.id}
                  className={`rounded-3xl overflow-hidden flex flex-col shadow-2xl border-2 transition-transform hover:-translate-y-1 ${
                    offer.featured
                      ? 'bg-gradient-to-b from-[#C91D16] to-[#8F110C] text-white border-[#FFC928]'
                      : 'bg-[#FFF2D9] text-[#21120D] border-[#FFC928]/50'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-[#21120D] overflow-hidden">
                    <BrandImage
                      src={offer.image}
                      alt={offer.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 right-3 px-3.5 py-1 rounded-full bg-[#FFC928] text-[#21120D] font-display font-black text-xs shadow-lg">
                      {offer.discountBadge}
                    </span>
                  </div>

                  <div className="p-6 flex flex-col flex-1 gap-3">
                    <div>
                      <p
                        className={`text-xs font-bold ${
                          offer.featured ? 'text-[#FFC928]' : 'text-[#C91D16]'
                        }`}
                      >
                        {offer.subtitle}
                      </p>
                      <h2 className="font-display font-black text-2xl mt-1 leading-snug">
                        {offer.title}
                      </h2>
                    </div>

                    <p
                      className={`text-sm leading-relaxed flex-1 ${
                        offer.featured ? 'text-white/90' : 'text-[#32130D]/85'
                      }`}
                    >
                      {offer.description}
                    </p>

                    <div className="pt-4 border-t border-current/15 flex items-center justify-between gap-3">
                      <div>
                        {offer.originalPrice !== null && (
                          <span
                            className={`text-xs line-through block tabular-nums ${
                              offer.featured ? 'text-white/70' : 'text-[#32130D]/60'
                            }`}
                          >
                            {formatPriceEGP(offer.originalPrice)}
                          </span>
                        )}
                        <span
                          className={`font-display font-black text-2xl tabular-nums ${
                            offer.featured ? 'text-[#FFC928]' : 'text-[#C91D16]'
                          }`}
                        >
                          {formatPriceEGP(offer.offerPrice)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            productId: `offer:${offer.id}`,
                            name: offer.title,
                            unitPrice: offer.offerPrice,
                            quantity: 1,
                            image: offer.image,
                          })
                        }
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-black text-sm shadow-md transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingCart className="w-4 h-4" aria-hidden="true" />
                        <span>أضف العرض</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <StickyCartBar />
    </div>
  );
}
