import { useState } from 'react';
import { X, KeyRound, Copy, Check, MessageCircle, ShieldCheck, Download } from 'lucide-react';
import { LicenseState } from '../types';
import { getTrialDaysLeft, validateLicenseKey, computeLicenseKey } from '../utils/license';

interface ActivationModalProps {
  open: boolean;
  onClose: () => void;
  license: LicenseState;
  onActivate: (key: string, type: 'LIFE' | 'YEAR', expiresAt?: string) => void;
  notify: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
}

export function ActivationModal({
  open,
  onClose,
  license,
  onActivate,
  notify,
}: ActivationModalProps) {
  const [keyInput, setKeyInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const daysLeft = getTrialDaysLeft(license.trialStartDate, 15);

  const handleCopy = () => {
    navigator.clipboard?.writeText(license.machineId);
    setCopied(true);
    notify('تم نسخ كود الجهاز بنجاح');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleActivate = async () => {
    setErrorMsg('');
    if (!keyInput.trim()) {
      setErrorMsg('يرجى إدخال مفتاح التفعيل أولاً');
      return;
    }
    setChecking(true);
    try {
      const res = await validateLicenseKey(license.machineId, keyInput);
      if (res.valid && res.type) {
        onActivate(keyInput.trim().toUpperCase(), res.type, res.expiresAt);
        setKeyInput('');
        onClose();
      } else {
        setErrorMsg('مفتاح التفعيل غير صحيح أو غير مطابق لكود هذا الجهاز');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleFillDemoLifeKey = async () => {
    const key = await computeLicenseKey(license.machineId, 'LIFE');
    setKeyInput(key);
    notify('تم توليد مفتاح تجريبي للمطور (مدى الحياة)', 'info');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 no-print"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl p-6 text-center animate-fade-scale"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="w-8" />
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-amber-500" />
            <span>تفعيل النسخة وحالة الترخيص</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className={`rounded-xl p-3.5 mb-4 border text-sm font-bold ${
            license.isActivated
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
          }`}
        >
          {license.isActivated ? (
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              <span>
                نسخة مفعلة ({license.licenseType === 'LIFE' ? 'مدى الحياة' : `سنوي حتى ${license.expiresAt}`})
              </span>
            </div>
          ) : (
            <span>نسخة تجريبية مجانية — متبقي {daysLeft} يوم من أصل 15 يوماً</span>
          )}
        </div>

        <div className="space-y-3 text-center">
          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
              كود الجهاز الخاص بك (Hardware ID — SHA-256)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={license.machineId}
                className="flex-1 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-mono-num text-sm font-bold text-slate-900 dark:text-amber-400"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer hover:opacity-90 shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
              أدخل مفتاح التفعيل (HMAC-SHA256)
            </label>
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="LIFE-XXXX-XXXX-XXXX-XXXX"
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono-num text-sm font-bold text-slate-900 dark:text-emerald-400 focus:ring-2 focus:ring-teal-500 outline-none"
            />
            {errorMsg && <div className="text-xs font-bold text-rose-600 mt-1.5">{errorMsg}</div>}
          </div>

          <button
            type="button"
            disabled={checking}
            onClick={handleActivate}
            className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm cursor-pointer transition-colors disabled:opacity-60"
          >
            {checking ? 'جاري التحقق...' : 'تفعيل النسخة الآن'}
          </button>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <a
              href={`https://wa.me/201222355769?text=${encodeURIComponent(
                `السلام عليكم، أرغب في تفعيل برنامج ALG-CASH PRO\nكود الجهاز: ${license.machineId}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>طلب مفتاح واتساب</span>
            </a>
            <a
              href="/Keygen/AlTajerPro_Keygen.html"
              download="AlTajerPro_Keygen.html"
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-amber-400 text-xs font-bold"
            >
              <Download className="w-4 h-4" />
              <span>تحميل Keygen HTML</span>
            </a>
          </div>

          <button
            type="button"
            onClick={handleFillDemoLifeKey}
            className="text-xs text-slate-500 hover:text-teal-600 underline cursor-pointer pt-1"
          >
            اختبار سريع للمطور: توليد مفتاح مدى الحياة لهذا الجهاز
          </button>
        </div>
      </div>
    </div>
  );
}
