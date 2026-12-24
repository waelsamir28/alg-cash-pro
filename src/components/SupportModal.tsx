import { X, Phone, MessageCircle, Download, ShieldCheck } from 'lucide-react';
import { APP_LOGO_URL } from '../data/seed';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
  logoUrl: string;
}

export function SupportModal({ open, onClose, logoUrl }: SupportModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 text-center animate-fade-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex-1 text-center">
            الدعم الفني والتواصل
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-20 h-20 mx-auto rounded-2xl bg-slate-50 dark:bg-slate-800 p-2 border border-slate-200 dark:border-slate-700 mb-4">
          <img
            src={logoUrl || APP_LOGO_URL}
            alt="شعار البرنامج"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        </div>

        <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
          ALG-CASH PRO | الجمال برو
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
          تصميم وتنفيذ: م/ وائل الجمال
        </p>

        <div className="bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4 border border-slate-200 dark:border-slate-700 space-y-2 mb-5">
          <div className="flex items-center justify-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
            <Phone className="w-4 h-4 text-teal-600" />
            <span className="font-mono-num">01222355769</span>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            متاح للتفعيل، الدعم الفني، وتخصيص التقارير والمقاسات
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          <a
            href="https://wa.me/201222355769"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>مراسلة واتساب مباشرة</span>
          </a>
          <a
            href="/Keygen/AlTajerPro_Keygen.html"
            download="AlTajerPro_Keygen.html"
            className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>تحميل مولد المفاتيح (للمطور فقط)</span>
          </a>
        </div>

        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-teal-500" />
          <span>نسخة سطح مكتب تفاعلية · حفظ محلي تلقائي + نسخ احتياطي</span>
        </div>
      </div>
    </div>
  );
}
