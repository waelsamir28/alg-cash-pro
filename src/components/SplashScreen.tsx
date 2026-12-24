import { useEffect, useState } from 'react';
import { APP_LOGO_URL, HERO_BACKDROP_URL } from '../data/seed';

interface SplashScreenProps {
  storeName: string;
  logoUrl: string;
  onFinish: () => void;
}

export function SplashScreen({ storeName, logoUrl, onFinish }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const duration = 5000;
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed >= duration) {
        clearInterval(interval);
        setFading(true);
        setTimeout(onFinish, 450);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [onFinish]);

  const handleSkip = () => {
    setFading(true);
    setTimeout(onFinish, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0F172A] text-white transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <img
        src={HERO_BACKDROP_URL}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/70 to-[#1E3A8A]/50" />

      <div className="relative z-10 flex flex-col items-center justify-center max-w-md w-full px-8 text-center">
        <div className="w-28 h-28 rounded-2xl bg-white p-2 shadow-2xl mb-6 flex items-center justify-center overflow-hidden">
          <img
            src={logoUrl || APP_LOGO_URL}
            alt="شعار الجمال برو"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">
          ALG-CASH PRO | الجمال برو
        </h1>
        <p className="text-sm text-slate-300 mb-6">
          {storeName} — نظام إدارة المحلات التجارية ونقاط البيع والتقسيط
        </p>

        <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden border border-slate-700/80 mb-3">
          <div
            className="h-full bg-gradient-to-l from-[#F59E0B] via-[#0D9488] to-[#3B82F6] transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between w-full text-xs text-slate-400 tabular-nums mb-8">
          <span>
            {progress < 35
              ? 'جاري تهيئة قاعدة البيانات المحلية...'
              : progress < 70
              ? 'جاري تحميل الأصناف والباركود وإعدادات المظهر...'
              : 'جاري تشغيل مساحة العمل المتعددة الأنماط...'}
          </span>
          <span className="font-mono-num font-bold text-slate-200">{progress}%</span>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="px-5 py-2 text-xs font-bold text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
        >
          دخول مباشر الآن
        </button>

        <div className="mt-8 text-xs text-slate-400 leading-relaxed">
          <div>تصميم وتنفيذ: م/ وائل الجمال</div>
          <div className="text-amber-400 font-semibold mt-0.5">الدعم الفني: 01222355769</div>
        </div>
      </div>
    </div>
  );
}
