import React, { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw, Share2, Upload } from 'lucide-react';
import { BRAND_ASSETS } from '../data/seedData';
import type { AboutContent, AboutPillar, RestaurantSettings } from '../types/restaurant';
import { BrandImage } from './BrandImage';

interface AdminAboutEditorProps {
  about: AboutContent;
  settings: RestaurantSettings;
  uploadingImage: boolean;
  onUploadImage: (file: File | undefined, onSuccess: (url: string) => void) => Promise<void>;
  onSaveAbout: (payload: AboutContent & { managerName: string }) => Promise<boolean>;
  onCopyShareLink: () => void;
}

export function AdminAboutEditor({
  about,
  settings,
  uploadingImage,
  onUploadImage,
  onSaveAbout,
  onCopyShareLink,
}: AdminAboutEditorProps) {
  const [form, setForm] = useState<AboutContent>(about);
  const [managerName, setManagerName] = useState<string>(settings.managerName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(about);
  }, [about]);

  useEffect(() => {
    setManagerName(settings.managerName);
  }, [settings.managerName]);

  const updatePillar = (
    index: number,
    field: keyof AboutPillar,
    value: string,
  ) => {
    setForm((prev) => ({
      ...prev,
      pillars: prev.pillars.map((pillar, i) =>
        i === index ? { ...pillar, [field]: value } : pillar,
      ),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (
      form.headline.trim().length < 3 ||
      form.homeSummary.trim().length < 10 ||
      form.story.trim().length < 15
    ) {
      setError('يرجى إدخال العنوان الرئيسي والنبذة المختصرة وقصة المطعم بشكل كامل.');
      return;
    }

    setSaving(true);
    try {
      await onSaveAbout({
        ...form,
        managerName: managerName.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  const shareOrigin =
    typeof window !== 'undefined' ? window.location.host : 'dalaa-kershak';

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Main Editable About Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-3xl bg-[#FFF2D9] text-[#21120D] p-6 sm:p-8 shadow-2xl border-2 border-[#FFC928] space-y-5"
      >
        <div className="space-y-1">
          <h2 className="font-display font-black text-xl text-[#C91D16]">
            تعديل صفحة &ldquo;من نحن&rdquo; والنبذة التعريفية
          </h2>
          <p className="text-xs text-[#32130D]/75">
            أي تعديل هنا ينعكس فوراً على صفحة من نحن، وبطاقة عن المطعم بالصفحة الرئيسية، ووصف مشاركة الرابط في واتساب وماسنجر.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-[#C91D16]/12 border border-[#C91D16] text-[#9D130E] text-xs font-bold"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="about-eyebrow" className="block text-xs font-bold">
              العنوان الفرعي أعلى الصفحة
            </label>
            <input
              id="about-eyebrow"
              type="text"
              maxLength={120}
              value={form.eyebrow}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, eyebrow: e.target.value }))
              }
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="about-manager" className="block text-xs font-bold">
              اسم الإدارة / المدير
            </label>
            <input
              id="about-manager"
              type="text"
              maxLength={100}
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="مثال: حسن مكرم — أبو عبيدة"
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="about-headline" className="block text-xs font-bold">
            العنوان الرئيسي لصفحة من نحن *
          </label>
          <input
            id="about-headline"
            type="text"
            required
            maxLength={160}
            value={form.headline}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, headline: e.target.value }))
            }
            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="about-home-summary" className="block text-xs font-bold">
            النبذة المختصرة (تظهر في الصفحة الرئيسية ومشاركة واتساب/ماسنجر) *
          </label>
          <textarea
            id="about-home-summary"
            rows={3}
            required
            maxLength={450}
            value={form.homeSummary}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, homeSummary: e.target.value }))
            }
            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20 leading-relaxed"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="about-story" className="block text-xs font-bold">
            قصة المطعم الكاملة (تظهر في صفحة من نحن) *
          </label>
          <textarea
            id="about-story"
            rows={4}
            required
            maxLength={1200}
            value={form.story}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, story: e.target.value }))
            }
            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20 leading-relaxed"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="about-quote" className="block text-xs font-bold">
            شعار أو مقولة المطعم المميزة
          </label>
          <input
            id="about-quote"
            type="text"
            maxLength={220}
            value={form.quote}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, quote: e.target.value }))
            }
            className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
          />
        </div>

        {/* Hero Image Upload */}
        <div className="space-y-2">
          <span className="block text-xs font-bold">
            الصورة الرئيسية في صفحة من نحن
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-28 h-16 rounded-xl overflow-hidden bg-[#21120D] shrink-0 border border-[#32130D]/20">
              <BrandImage
                src={form.heroImage || BRAND_ASSETS.shopSignboard}
                alt="معاينة صورة من نحن"
                className="w-full h-full object-cover"
              />
            </div>
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#32130D] hover:bg-[#491B12] text-[#FFC928] font-display font-bold text-xs cursor-pointer">
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{uploadingImage ? 'جاري الرفع...' : 'تغيير الصورة'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) =>
                  void onUploadImage(e.target.files?.[0], (url) =>
                    setForm((prev) => ({ ...prev, heroImage: url })),
                  )
                }
              />
            </label>
            {form.heroImage !== BRAND_ASSETS.shopSignboard && (
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    heroImage: BRAND_ASSETS.shopSignboard,
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#32130D]/20 text-xs font-bold text-[#32130D] hover:bg-[#F3DFB9] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>استعادة اللافتة الرسمية</span>
              </button>
            )}
          </div>
        </div>

        {/* Brand Values Pillars */}
        <div className="pt-3 border-t border-[#32130D]/15 space-y-3">
          <div className="space-y-1">
            <label htmlFor="about-values-heading" className="block text-xs font-bold">
              عنوان قسم مميزات المطعم
            </label>
            <input
              id="about-values-heading"
              type="text"
              maxLength={160}
              value={form.valuesHeading}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, valuesHeading: e.target.value }))
              }
              className="w-full rounded-xl bg-white px-3.5 py-2.5 text-sm border border-[#32130D]/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {form.pillars.map((pillar, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white/80 p-3.5 border border-[#32130D]/15 space-y-2"
              >
                <span className="block text-[11px] font-bold text-[#C91D16]">
                  ميزة رقم {idx + 1}
                </span>
                <input
                  type="text"
                  aria-label={`عنوان الميزة ${idx + 1}`}
                  maxLength={80}
                  value={pillar.title}
                  onChange={(e) => updatePillar(idx, 'title', e.target.value)}
                  className="w-full rounded-lg bg-white px-3 py-1.5 text-xs font-bold border border-[#32130D]/20"
                />
                <textarea
                  rows={2}
                  aria-label={`وصف الميزة ${idx + 1}`}
                  maxLength={260}
                  value={pillar.description}
                  onChange={(e) =>
                    updatePillar(idx, 'description', e.target.value)
                  }
                  className="w-full rounded-lg bg-white px-3 py-1.5 text-xs border border-[#32130D]/20 leading-relaxed"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3.5 rounded-xl bg-[#FFC928] hover:bg-[#F5BA14] disabled:opacity-60 text-[#21120D] font-display font-black text-base flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          <Check className="w-5 h-5" aria-hidden="true" />
          <span>{saving ? 'جاري الحفظ...' : 'حفظ تعديلات من نحن'}</span>
        </button>
      </form>

      {/* WhatsApp & Messenger Link Preview Card */}
      <aside className="lg:col-span-5 rounded-3xl bg-[#32130D] border-2 border-[#FFC928]/35 p-6 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 text-[#FFC928]">
          <Share2 className="w-5 h-5" aria-hidden="true" />
          <h3 className="font-display font-black text-lg">
            معاينة ظهور الرابط في واتساب وماسنجر
          </h3>
        </div>
        <p className="text-xs text-[#FFF2D9]/80 leading-relaxed">
          هكذا يظهر رابط الموقع مع شعار مطعم {settings.brandName} والوصف عند إرساله في رسالة واتساب أو ماسنجر:
        </p>

        {/* Simulated WhatsApp / Messenger Rich Card */}
        <div className="rounded-2xl overflow-hidden bg-[#21120D] border border-[#FFC928]/30 shadow-lg">
          <div className="aspect-[1200/630] w-full bg-[#21120D] overflow-hidden">
            <img
              src="/og-logo.jpg"
              alt={`شعار مطعم وكافية ${settings.brandName}`}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-4 space-y-1.5 text-right border-t border-[#FFC928]/20">
            <p className="text-[11px] text-[#FFC928]/80 truncate" dir="ltr">
              {shareOrigin}
            </p>
            <p className="font-display font-extrabold text-sm text-[#FFF2D9] leading-snug">
              مطعم وكافية {settings.brandName} | {settings.slogan}
            </p>
            <p className="text-xs text-[#FFF2D9]/75 line-clamp-2 leading-relaxed">
              {form.homeSummary}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCopyShareLink}
          className="w-full py-3 px-4 rounded-xl bg-[#1D8A4E] hover:bg-[#16703F] text-white font-display font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Copy className="w-4 h-4" aria-hidden="true" />
          <span>نسخ رابط الموقع للمشاركة</span>
        </button>
      </aside>
    </section>
  );
}
