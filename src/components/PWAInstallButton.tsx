import React, { useState } from 'react';
import {
  Smartphone,
  Monitor,
  Download,
  Share,
  PlusSquare,
  X,
  Check,
  ExternalLink,
  Copy,
  CheckCheck,
  Laptop,
  WifiOff,
  HelpCircle,
} from 'lucide-react';
import { usePWAInstall, PlatformType } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { IdealLogoIcon } from './IdealLogo';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'card';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  className = '',
}) => {
  const {
    isInstallable,
    isInstalled,
    isIOS,
    isAndroid,
    isDesktop,
    isInIframe,
    detectedPlatform,
    install,
  } = usePWAInstall();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PlatformType>(detectedPlatform);
  const [copied, setCopied] = useState(false);

  // Sync tab with detected platform if modal opens
  const openModal = (defaultTab?: PlatformType) => {
    setActiveTab(defaultTab || detectedPlatform);
    setIsModalOpen(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
      const textArea = document.createElement('textarea');
      textArea.value = window.location.href;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleOpenInNewTab = () => {
    window.open(window.location.href, '_blank', 'noopener,noreferrer');
  };

  const handleDirectInstall = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (!outcome) {
        openModal();
      }
    } else {
      openModal();
    }
  };

  // If already running installed in standalone mode
  if (isInstalled) {
    if (variant === 'banner') return null;
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
        <Check className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">IDEAL מותקנת במכשיר</span>
      </div>
    );
  }

  // Header Button Variant
  if (variant === 'header') {
    return (
      <>
        <div className="flex items-center gap-1">
          <button
            onClick={handleDirectInstall}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-amber-600/20 hover:from-amber-500/30 hover:to-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-semibold shadow-sm transition-all whitespace-nowrap active:scale-95 ${className}`}
            title="התקנת IDEAL כאפליקציה למחשב או לטלפון אנדרואיד"
          >
            {isDesktop ? (
              <Monitor className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span className="hidden md:inline">
              {isInstallable ? 'התקן אפליקציה' : isDesktop ? 'התקנה למחשב' : 'התקן באנדרואיד'}
            </span>
            <span className="md:hidden">התקנה</span>
            <Download className="w-3 h-3 text-amber-400 opacity-80" />
          </button>

          <button
            onClick={() => openModal()}
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-colors"
            title="מדריך הורדה והתקנה למחשב ולאנדרואיד"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        {/* Unified Installation Modal */}
        {isModalOpen && (
          <InstallModal
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isInstallable={isInstallable}
            isInIframe={isInIframe}
            copied={copied}
            onClose={() => setIsModalOpen(false)}
            onDirectInstall={handleDirectInstall}
            onCopyLink={handleCopyLink}
            onOpenInNewTab={handleOpenInNewTab}
          />
        )}
      </>
    );
  }

  // Mobile Floating / Banner Variant
  return (
    <>
      <div
        className={`p-3.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 flex items-center justify-between gap-3 text-xs shadow-lg ${className}`}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-sm">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-white text-xs sm:text-sm">
              התקנת IDEAL במחשב או בטלפון
            </div>
            <div className="text-[11px] text-slate-400">
              פועל כאפליקציה עצמאית ומהירה, עם אייקון על מסך הבית ותמיכה במצב לא מקוון
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDirectInstall}
            className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>התקנה</span>
          </button>
          <button
            onClick={() => openModal()}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs"
            title="מדריך התקנה מלא"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {isModalOpen && (
        <InstallModal
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isInstallable={isInstallable}
          isInIframe={isInIframe}
          copied={copied}
          onClose={() => setIsModalOpen(false)}
          onDirectInstall={handleDirectInstall}
          onCopyLink={handleCopyLink}
          onOpenInNewTab={handleOpenInNewTab}
        />
      )}
    </>
  );
};

interface InstallModalProps {
  activeTab: PlatformType;
  setActiveTab: (tab: PlatformType) => void;
  isInstallable: boolean;
  isInIframe: boolean;
  copied: boolean;
  onClose: () => void;
  onDirectInstall: () => void;
  onCopyLink: () => void;
  onOpenInNewTab: () => void;
}

const InstallModal: React.FC<InstallModalProps> = ({
  activeTab,
  setActiveTab,
  isInstallable,
  isInIframe,
  copied,
  onClose,
  onDirectInstall,
  onCopyLink,
  onOpenInNewTab,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-5 sm:p-6 text-slate-100 space-y-4 text-right animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center font-bold">
              <IdealLogoIcon className="w-7 h-7" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">הורדה והתקנה של IDEAL</h3>
              <p className="text-[11px] text-slate-400">
                התקנה כאפליקציה עצמאית במחשב (Windows/Mac) או בטלפון (אנדרואיד/iOS)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Selection Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
          <button
            onClick={() => setActiveTab('desktop')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'desktop'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Laptop className="w-4 h-4" />
            <span>מחשב (PC/Mac)</span>
          </button>

          <button
            onClick={() => setActiveTab('android')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'android'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>אנדרואיד (Android)</span>
          </button>

          <button
            onClick={() => setActiveTab('ios')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'ios'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Share className="w-4 h-4" />
            <span>אייפון (iOS)</span>
          </button>
        </div>

        {/* Tab 1: Desktop (PC / Windows / Mac) */}
        {activeTab === 'desktop' && (
          <div className="space-y-3.5 text-xs text-slate-300">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <Download className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <strong className="text-white block">שיטה 1: דרך שורת הכתובת בדפדפן (Chrome / Edge)</strong>
                <p className="text-slate-300 leading-relaxed">
                  הבט בקצה <strong>שורת הכתובת (URL)</strong> למעלה. בצד שמאל/ימין יופיע אייקון של{' '}
                  <strong>מחשב עם חץ למטה 💻⬇️</strong> או סמל <strong>"+"</strong>.
                </p>
                <p className="text-amber-300/90 font-medium">
                  לחץ על האייקון ➔ בחר <strong>"התקן"</strong> (Install). האפליקציה תותקן מיד על המחשב עם קיצור דרך בשולחן העבודה!
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <Monitor className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <strong className="text-white block">שיטה 2: דרך תפריט הדפדפן (3 נקודות ⋮)</strong>
                <p className="text-slate-300 leading-relaxed">
                  1. לחץ על תפריט 3 הנקודות <strong>(⋮)</strong> בפינה העליונה של Chrome או Edge.
                </p>
                <p className="text-slate-300 leading-relaxed">
                  2. בחר <strong>"שמור ושתף"</strong> (Cast, save and share) ➔ לחץ על <strong>"התקנת IDEAL..."</strong>.
                </p>
              </div>
            </div>

            {isInIframe && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <ExternalLink className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>נמצא בתוך חלונית התצוגה?</span>
                </div>
                <p className="text-[11px] text-amber-200/80 leading-relaxed">
                  דפדפנים מציגים את כפתור ההתקנה בשורת הכתובת רק כאשר האתר פתוח ישירות בכרטיסייה נפרדת.
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={onOpenInNewTab}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    פתח בלשונית נפרדת להתקנה
                  </button>
                  <button
                    onClick={onCopyLink}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'הקישור הועתק!' : 'העתק כתובת'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Android */}
        {activeTab === 'android' && (
          <div className="space-y-3.5 text-xs text-slate-300">
            {isInstallable && (
              <button
                onClick={onDirectInstall}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 active:scale-[0.99] transition-all"
              >
                <Download className="w-4 h-4" />
                לחץ כאן להתקנה ישירה באנדרואיד
              </button>
            )}

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                1
              </div>
              <div>
                <strong className="text-white block mb-0.5">פתיחה ב-Google Chrome בנייד</strong>
                <span className="leading-relaxed">
                  פתח את הקישור בדפדפן Chrome במכשיר האנדרואיד שלך (ניתן להעתיק את הקישור למטה).
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                2
              </div>
              <div>
                <strong className="text-white block mb-0.5">תפריט הדפדפן (3 נקודות ⋮)</strong>
                <span className="leading-relaxed">
                  לחץ על תפריט 3 הנקודות <strong>(⋮)</strong> בפינה העליונה של המסך בדפדפן.
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5 font-bold">
                3
              </div>
              <div>
                <strong className="text-white block mb-0.5">בחירת "התקנת אפליקציה"</strong>
                <span className="leading-relaxed">
                  בחר באפשרות <strong>"התקנת אפליקציה"</strong> (או "הוסף למסך הבית") ולחץ <strong>"התקן"</strong>.
                  האפליקציה תותקן עם סמל IDEAL ותפתח במסך מלא בדיוק כמו אפליקציה מ-Google Play!
                </span>
              </div>
            </div>

            {/* Quick Share / Copy URL button */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
              <div className="truncate">
                <span className="text-[11px] text-slate-400 block">קישור ישיר לפתיחה באנדרואיד:</span>
                <span className="font-mono text-[10px] text-slate-300 truncate block dir-ltr text-left">
                  {window.location.href}
                </span>
              </div>
              <button
                onClick={onCopyLink}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
              >
                {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'הועתק!' : 'העתק קישור'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: iOS */}
        {activeTab === 'ios' && (
          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                <Share className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block mb-0.5">שלב 1: פתח ב-Safari ולחץ 'שתף'</strong>
                <span>בסרגל התחתון של דפדפן Safari לחץ על כפתור השיתוף (ריבוע עם חץ כלפי מעלה).</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                <PlusSquare className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block mb-0.5">שלב 2: 'הוסף למסך הבית'</strong>
                <span>גלול מעט מטה ובחר באפשרות <strong>"הוסף למסך הבית" (Add to Home Screen)</strong>.</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <strong className="text-white block mb-0.5">שלב 3: אישור</strong>
                <span>לחץ על <strong>"הוסף"</strong> בפינה העליונה. אייקון IDEAL יתווסף למסך הבית של האייפון.</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3">
          <span className="text-[11px] text-slate-500">
            IDEAL פועלת גם במצב ללא אינטרנט (Offline) ושומרת את כל הנתונים במכשיר
          </span>
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors shrink-0"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-xl border border-amber-400 animate-bounce">
      <WifiOff className="w-4 h-4 text-slate-950" />
      <span>מצב לא מקוון (Offline) — הנתונים שמורים וזמינים לעבודה</span>
    </div>
  );
};
