import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'mobile' | 'footer';
  onAfterClick?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  onAfterClick,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { settings, showToast } = useStore();
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowGuide(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  // Hide completely when already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    onAfterClick?.();
    if (isInstallable) {
      setInstalling(true);
      try {
        const accepted = await install();
        if (accepted) {
          showToast(`تم تثبيت تطبيق ${settings.brandName} بنجاح!`, 'green');
        }
      } finally {
        setInstalling(false);
      }
      return;
    }

    setShowGuide(true);
  };

  const buttonClassName =
    variant === 'header'
      ? 'inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#32130D] hover:bg-[#FFC928] text-[#FFC928] hover:text-[#21120D] border border-[#FFC928]/45 font-display font-extrabold text-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap shadow-sm'
      : variant === 'mobile'
        ? 'w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFC928] hover:bg-[#F4B914] text-[#21120D] font-display font-black text-sm shadow-md transition-colors cursor-pointer'
        : 'inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#32130D] hover:bg-[#FFC928] text-[#FFC928] hover:text-[#21120D] border border-[#FFC928]/40 font-display font-extrabold text-xs transition-colors cursor-pointer';

  const label = installing
    ? 'جاري التثبيت...'
    : variant === 'header'
      ? 'تثبيت التطبيق'
      : `تثبيت تطبيق ${settings.brandName}`;

  const guideModal =
    showGuide && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-guide-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            onClick={() => setShowGuide(false)}
          >
            <div
              className="w-full max-w-md rounded-3xl bg-[#FFF2D9] text-[#21120D] border-2 border-[#FFC928] shadow-2xl p-6 sm:p-7 space-y-5 relative"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق نافذة التثبيت"
                className="absolute top-4 left-4 w-9 h-9 rounded-full bg-[#32130D]/10 hover:bg-[#32130D]/20 text-[#21120D] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>

              {/* App Icon & Name Preview */}
              <div className="flex flex-col items-center text-center space-y-3 pt-1">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-20 h-20 rounded-[22px] overflow-hidden border-2 border-[#FFC928] shadow-xl bg-[#21120D]">
                    <img
                      src="/pwa-192x192.png"
                      alt={`أيقونة تطبيق ${settings.brandName}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-display font-black text-[#32130D]">
                    {settings.brandName}
                  </span>
                </div>

                <div className="space-y-1">
                  <h2
                    id="pwa-install-guide-title"
                    className="font-display font-black text-xl text-[#21120D]"
                  >
                    تثبيت تطبيق مطعم وكافية {settings.brandName}
                  </h2>
                  <p className="text-xs text-[#32130D]/80 leading-relaxed">
                    ثبّت الموقع على شاشة جهازك ليظهر بشعار المطعم واسمه وتطلب منه في ثوانٍ مثل التطبيقات الأصلية.
                  </p>
                </div>
              </div>

              {isIOS ? (
                <ol className="space-y-2.5 text-sm text-[#21120D] bg-white/80 rounded-2xl p-4 border border-[#32130D]/10">
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#C91D16] text-white font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span className="leading-relaxed">
                      اضغط على زر المشاركة{' '}
                      <strong className="inline-flex items-center gap-1 text-[#C91D16]">
                        <Share className="w-3.5 h-3.5" aria-hidden="true" />
                        مشاركة (Share)
                      </strong>{' '}
                      في شريط متصفح Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#C91D16] text-white font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span className="leading-relaxed">
                      اختر{' '}
                      <strong className="inline-flex items-center gap-1 text-[#C91D16]">
                        <PlusSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        إضافة إلى الشاشة الرئيسية (Add to Home Screen)
                      </strong>{' '}
                      ثم اضغط <strong>إضافة</strong>.
                    </span>
                  </li>
                </ol>
              ) : (
                <ol className="space-y-2.5 text-sm text-[#21120D] bg-white/80 rounded-2xl p-4 border border-[#32130D]/10">
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#C91D16] text-white font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span className="leading-relaxed">
                      افتح الموقع مباشرة في متصفح <strong>Chrome</strong> أو <strong>Edge</strong> (خارج نافذة المعاينة).
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#C91D16] text-white font-display font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span className="leading-relaxed">
                      اضغط زر <strong>تثبيت التطبيق</strong> من هنا أو من قائمة المتصفح{' '}
                      <strong>(⋮ ← تثبيت التطبيق / إضافة إلى الشاشة الرئيسية)</strong>.
                    </span>
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full py-3 rounded-xl bg-[#32130D] hover:bg-[#491B12] text-[#FFC928] font-display font-black text-sm cursor-pointer transition-colors"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => void handleInstallClick()}
        disabled={installing}
        data-testid={`pwa-install-btn-${variant}`}
        className={buttonClassName}
      >
        {variant === 'mobile' ? (
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
        ) : (
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>
      {guideModal}
    </>
  );
};
