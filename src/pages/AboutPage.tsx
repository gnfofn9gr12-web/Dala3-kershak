import {
  ArrowLeft,
  Bike,
  ChefHat,
  Flame,
  Heart,
  ShieldCheck,
} from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { useStore } from '../context/StoreContext';
import { BRAND_ASSETS } from '../data/seedData';

const PILLAR_ICONS = [Flame, ChefHat, ShieldCheck, Bike];

export function AboutPage() {
  const { about, settings, navigate } = useStore();

  return (
    <div className="wood-bg py-10 md:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Story Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            {about.eyebrow && (
              <p className="text-sm font-bold text-[#FFC928]">{about.eyebrow}</p>
            )}
            <h1 className="font-display font-black text-4xl sm:text-5xl hero-gold-title leading-tight">
              {about.headline}
            </h1>
            <p className="text-base text-[#FFF2D9]/90 leading-relaxed whitespace-pre-line">
              {about.story}
            </p>
            {settings.managerName && (
              <p className="text-sm font-bold text-[#FFC928]">
                بإدارة: {settings.managerName}
              </p>
            )}
            {about.quote && (
              <blockquote className="rounded-2xl bg-[#32130D] border border-[#FFC928]/35 p-5 text-[#FFC928] font-display font-extrabold text-lg">
                &ldquo;{about.quote}&rdquo;
              </blockquote>
            )}
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl overflow-hidden border-2 border-[#FFC928]/50 shadow-2xl bg-[#21120D]">
              <BrandImage
                src={about.heroImage || BRAND_ASSETS.shopSignboard}
                alt={`صورة ${settings.brandName}`}
                className="w-full h-auto object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-[#FFC928]/30 aspect-[4/3]">
                <BrandImage
                  src={BRAND_ASSETS.dishTagine}
                  alt="طواجن دلع كرشك الفخار"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#FFC928]/30 aspect-[4/3]">
                <BrandImage
                  src={BRAND_ASSETS.dishKebda}
                  alt="كبدة إسكندراني وسندوتشات بلدي"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Brand Values */}
        {about.pillars.length > 0 && (
          <section className="rounded-3xl bg-[#FFF2D9] text-[#21120D] p-7 sm:p-10 shadow-2xl border-2 border-[#FFC928]/50 space-y-6">
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#C91D16] text-center">
              {about.valuesHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {about.pillars.map((pillar, index) => {
                const Icon = PILLAR_ICONS[index % PILLAR_ICONS.length];
                return (
                  <div
                    key={`${pillar.title}-${index}`}
                    className="rounded-2xl bg-white/80 p-5 border border-[#32130D]/10 space-y-2.5"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#32130D] text-[#FFC928] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-black text-lg text-[#21120D]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#32130D]/80 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <div className="rounded-3xl bg-gradient-to-l from-[#C91D16] to-[#8E120C] p-8 text-center space-y-4 border-2 border-[#FFC928]/50 shadow-2xl">
          <div className="inline-flex items-center gap-2 text-[#FFC928] font-display font-black text-xl">
            <Heart className="w-5 h-5" aria-hidden="true" />
            <span>دلع كَرْشَك ... دايماً أحلى معانا</span>
          </div>
          <p className="text-sm sm:text-base text-white/90 max-w-xl mx-auto">
            جاهز تجرب أشهى سندوتشات الكبدة والمخ والكفتة والحواوشي؟ تصفح المنيو الآن واطلب وجبتك في ثواني.
          </p>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#FFC928] hover:bg-white text-[#21120D] font-display font-black text-base transition-colors cursor-pointer"
          >
            <span>اطلب الآن من المنيو</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
