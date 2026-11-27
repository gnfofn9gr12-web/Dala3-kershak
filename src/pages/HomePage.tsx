import {
  ArrowLeft,
  Bike,
  ChefHat,
  Flame,
  Headphones,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { BestSellersSlider } from '../components/BestSellersSlider';
import { BrandImage } from '../components/BrandImage';
import { CustomerReviews } from '../components/CustomerReviews';
import { HomeOffersCarousel } from '../components/HomeOffersCarousel';
import { WaveDivider } from '../components/WaveDivider';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';

export function HomePage() {
  const { categories, products, offers, about, navigate, addToCart, settings } = useStore();

  const bestSellers = products.filter((p) => p.isAvailable && p.isBestSeller);

  return (
    <div className="wood-bg">
      {/* 1. HERO SECTION — Matches Reference Image 4 */}
      <section className="relative overflow-hidden pt-8 pb-10 md:pt-12 md:pb-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              'radial-gradient(circle at 30% 25%, rgba(255, 201, 40, 0.25), transparent 50%), radial-gradient(circle at 75% 40%, rgba(201, 29, 22, 0.28), transparent 55%)',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Right Column (in RTL): Brand Title, Slogan, Primary Yellow CTA */}
            <div className="lg:col-span-5 text-center lg:text-right space-y-5 z-10">
              <div className="inline-block px-6 py-4 rounded-3xl bg-[#21120D]/85 border border-[#FFC928]/25 shadow-2xl">
                <h1 className="font-display font-black text-5xl sm:text-6xl xl:text-7xl leading-[1.12] hero-gold-title">
                  {settings.brandName}
                </h1>
                <p className="mt-2 font-display font-extrabold text-xl sm:text-2xl text-[#FFF2D9]">
                  {settings.slogan}
                </p>
                <div className="mt-2 h-1.5 w-40 mx-auto lg:mx-0 rounded-full bg-gradient-to-l from-[#FFC928] via-[#FFC928] to-transparent" />
              </div>

              <p className="text-sm sm:text-base text-[#FFF2D9]/90 leading-relaxed max-w-md mx-auto lg:mx-0">
                أصل أكل الشارع البلدي والحرش — مشويات على الفحم، ركن سوري أصيل، كبدة وحواوشي بلدي، ومشروبات الكافية الطازجة توصلك ساخنة لحد باب بيتك.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/menu')}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-2xl bg-[#FFC928] hover:bg-[#F5BA14] active:scale-[0.98] text-[#21120D] font-display font-black text-lg shadow-[0_10px_28px_rgba(255,201,40,0.35)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                  <span>اطلب الآن</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/offers')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#C91D16] hover:bg-[#DF241C] text-white font-display font-extrabold text-base shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-4 h-4 text-[#FFC928]" aria-hidden="true" />
                  <span>شوف العروض</span>
                </button>
              </div>
            </div>

            {/* Left Column (in RTL): Large Sizzling Grill Platter + Friendly Chef Mascot */}
            <div className="lg:col-span-7 relative">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                {/* Main Hero Food Platter */}
                <div className="sm:col-span-8 relative rounded-3xl overflow-hidden border-2 border-[#FFC928]/40 shadow-[0_20px_50px_rgba(0,0,0,0.65)] bg-[#21120D]">
                  <BrandImage
                    src={BRAND_ASSETS.heroGrillPlatter}
                    alt="مشويات دلع كرشك على الفحم"
                    className="w-full aspect-[16/10] object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#21120D] via-[#21120D]/55 to-transparent p-4 flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm sm:text-base text-[#FFC928]">
                      مشويات على الفحم بطعم لا يقاوم
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/menu?category=cat-grills')}
                      className="text-xs font-bold text-[#FFF2D9] hover:text-[#FFC928] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                    >
                      تصفح المشويات
                    </button>
                  </div>
                </div>

                {/* Friendly Chef Mascot Card */}
                <div className="sm:col-span-4 flex flex-col items-center">
                  <div className="relative w-44 sm:w-full max-w-[230px] rounded-3xl overflow-hidden border-2 border-[#FFC928]/35 bg-[#21120D] shadow-2xl">
                    <BrandImage
                      src={BRAND_ASSETS.heroChefMascot}
                      alt="شيف دلع كرشك"
                      className="w-full aspect-square object-cover"
                    />
                  </div>
                  <p className="mt-2.5 text-center font-display font-black text-base text-[#FFC928] leading-snug">
                    الطعم اللي يخليّك تدلع كرشك
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CREAM BAND: FOOD CATEGORIES + SPECIAL OFFER CARD — Matches Reference Image 4 */}
      <WaveDivider variant="toCream" />
      <section className="bg-[#FFF2D9] text-[#21120D] py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="inline-block px-8 py-2.5 rounded-2xl bg-[#C91D16] text-white font-display font-black text-2xl sm:text-3xl shadow-md">
              أقسام المنيو
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* 5 Food Category Cards */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {categories.slice(0, 5).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate(`/menu?category=${cat.id}`)}
                  className="group relative aspect-[3/3.6] rounded-2xl overflow-hidden bg-[#21120D] shadow-lg border-2 border-[#32130D]/15 hover:border-[#C91D16] transition-all hover:-translate-y-1 cursor-pointer text-center"
                >
                  <BrandImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-108"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#21120D]/90 via-[#21120D]/35 to-transparent p-2.5 pt-8">
                    <span className="block w-full py-1.5 px-2 rounded-xl bg-[#FFC928] group-hover:bg-[#C91D16] group-hover:text-white text-[#21120D] font-display font-black text-sm shadow-md transition-colors whitespace-nowrap truncate">
                      {cat.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Auto-Scrolling Special Offers Carousel */}
            <HomeOffersCarousel
              offers={offers}
              onViewAllOffers={() => navigate('/offers')}
              onAddOffer={(offer) =>
                addToCart({
                  productId: `offer:${offer.id}`,
                  name: offer.title,
                  unitPrice: offer.offerPrice,
                  quantity: 1,
                  image: offer.image,
                })
              }
            />
          </div>
        </div>
      </section>
      <WaveDivider variant="fromCream" />

      {/* 3. BEST-SELLING MEALS SECTION — Smooth Scroll-Snap Product Cards Slider */}
      <BestSellersSlider
        products={bestSellers}
        onViewFullMenu={() => navigate('/menu')}
      />

      {/* 3.5 CUSTOMER REVIEWS & GOLDEN STAR RATINGS */}
      <CustomerReviews />

      {/* 4. ABOUT RESTAURANT + DELIVERY & QUALITY FEATURES — Matches Reference Image 4 Lower Half */}
      <section className="pb-14 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* About Parchment Card + Clay Pot Visual */}
            <div className="lg:col-span-6 relative">
              <div className="parchment-card rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-[#FFC928]/40 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5">
                  <div className="rounded-2xl overflow-hidden shadow-lg border-2 border-[#32130D]/15 aspect-square">
                    <BrandImage
                      src={BRAND_ASSETS.dishTagine}
                      alt="طاجن دلع كرشك البلدي"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="sm:col-span-7 space-y-3 text-right">
                  <h2 className="font-display font-black text-2xl sm:text-3xl text-[#C91D16]">
                    عن المطعم
                  </h2>
                  <p className="text-sm sm:text-base text-[#21120D]/90 leading-relaxed font-medium">
                    {about.homeSummary}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/about')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C91D16] hover:bg-[#9D130E] text-white font-display font-bold text-sm transition-colors cursor-pointer"
                  >
                    <span>تعرف علينا أكثر</span>
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Delivery & Quality Features Bar */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-[#21120D]/90 border border-[#FFC928]/35 p-6 sm:p-8 shadow-2xl">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-6 sm:divide-x sm:divide-x-reverse sm:divide-[#FFC928]/25 text-center">
                  <div className="flex flex-col items-center gap-2.5 px-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#32130D] border border-[#FFC928]/35 text-[#FFC928] flex items-center justify-center">
                      <Bike className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#FFF2D9] leading-snug">
                      توصيل سريع لكل المناطق
                    </h3>
                  </div>

                  <div className="flex flex-col items-center gap-2.5 px-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#32130D] border border-[#FFC928]/35 text-[#FFC928] flex items-center justify-center">
                      <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#FFF2D9] leading-snug">
                      جودة مضمونة وطعم أصيل
                    </h3>
                  </div>

                  <div className="flex flex-col items-center gap-2.5 px-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#32130D] border border-[#FFC928]/35 text-[#FFC928] flex items-center justify-center">
                      <ChefHat className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#FFF2D9] leading-snug">
                      أشهى الوصفات بأيدي أمهر الطهاة
                    </h3>
                  </div>

                  <div className="flex flex-col items-center gap-2.5 px-2">
                    <div className="w-12 h-12 rounded-2xl bg-[#32130D] border border-[#FFC928]/35 text-[#FFC928] flex items-center justify-center">
                      <Headphones className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#FFF2D9] leading-snug">
                      دعم فوري وطلب سهل بالواتساب
                    </h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
