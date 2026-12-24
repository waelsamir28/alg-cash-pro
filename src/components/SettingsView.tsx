import { useState } from 'react';
import {
  Palette,
  MousePointerClick,
  LayoutPanelTop,
  Store,
  FileText,
  Image as ImageIcon,
  MonitorCheck,
  MessageSquareHeart,
  Save,
  Undo2,
  RefreshCw,
  HardDriveDownload,
  RotateCcw,
} from 'lucide-react';
import {
  AppSettings,
  BackupRecord,
  ButtonAnimation,
  InvoiceTemplateId,
  WorkspaceStyle,
} from '../types';
import {
  BUTTON_PRESETS,
  COLOR_THEMES,
  DEFAULT_SETTINGS,
  FONT_OPTIONS,
  MENU_PRESETS,
} from '../data/seed';

interface SettingsViewProps {
  settings: AppSettings;
  backups: BackupRecord[];
  onLivePreview: (next: AppSettings) => void;
  onApplyAndSave: (next: AppSettings) => void;
  onCreateBackup: () => BackupRecord;
  onRestoreBackup: (id: string) => void;
}

const TABS = [
  { id: 1, label: 'المظهر والأنماط', icon: Palette },
  { id: 2, label: 'الأزرار الفرعية', icon: MousePointerClick },
  { id: 3, label: 'القائمة والرئيسية', icon: LayoutPanelTop },
  { id: 4, label: 'بيانات المحل والنسخ', icon: Store },
  { id: 5, label: 'قوالب الفواتير', icon: FileText },
  { id: 6, label: 'الشعار والخلفية', icon: ImageIcon },
  { id: 7, label: 'شاشة المبيعات', icon: MonitorCheck },
  { id: 8, label: 'رسالة الترحيب', icon: MessageSquareHeart },
];

const ANIMATIONS: { id: ButtonAnimation; label: string }[] = [
  { id: 'soft-lift', label: 'رفع ناعم' },
  { id: 'smooth-scale', label: 'تكبير سلس' },
  { id: 'elastic-bounce', label: 'ارتداد مرن' },
  { id: 'light-shine', label: 'لمعة ضوئية' },
  { id: 'glow', label: 'توهج خفيف' },
  { id: 'pulse', label: 'نبض' },
  { id: 'tactile', label: 'ضغطة كاشير' },
  { id: 'none', label: 'بدون حركة' },
];

const TEMPLATES: { id: InvoiceTemplateId; label: string }[] = [
  { id: 'thermal80', label: 'رول حراري 80 مم' },
  { id: 'a5-classic', label: 'A5 كلاسيك' },
  { id: 'a5-modern', label: 'A5 حديث' },
  { id: 'a4-full', label: 'A4 كاملة' },
  { id: 'compact', label: 'إيصال مدمج' },
];

export function SettingsView({
  settings,
  backups,
  onLivePreview,
  onApplyAndSave,
  onCreateBackup,
  onRestoreBackup,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState(1);
  const [savedSnapshot] = useState<AppSettings>(() => JSON.parse(JSON.stringify(settings)));

  const patch = (partial: Partial<AppSettings>) => {
    onLivePreview({ ...settings, ...partial });
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'homeWallpaperUrl' | 'loginWallpaperUrl' | 'lockWallpaperUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        patch({ [field]: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const downloadBackupJson = (bk: BackupRecord) => {
    const blob = new Blob([bk.snapshotJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = bk.fileName.replace(/\.db$/, '.json');
    a.click();
    URL.revokeObjectURL(url);
  };

  const isBento = settings.workspaceStyle === 'bento';
  const cardCls = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1400px] mx-auto">
      {/* Top Action Bar */}
      <div className={`rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-3 ${cardCls}`}>
        <h2 className="text-lg font-extrabold">مركز الإعدادات والتخصيص المباشر (8 تبويبات)</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onApplyAndSave(settings)}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" /> تطبيق وحفظ
          </button>
          <button
            type="button"
            onClick={() => onLivePreview(savedSnapshot)}
            className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Undo2 className="w-4 h-4" /> تراجع
          </button>
          <button
            type="button"
            onClick={() => onLivePreview(DEFAULT_SETTINGS)}
            className="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" /> إعادة تحميل الافتراضي
          </button>
        </div>
      </div>

      {/* 8 Tab Strip */}
      <div className={`rounded-2xl border p-2 flex flex-wrap gap-1.5 ${cardCls}`}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-blue-900 dark:bg-amber-500 text-white dark:text-slate-950'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className={`rounded-2xl border p-5 space-y-5 ${cardCls}`}>
        {/* TAB 1: Appearance, Layout Style & Themes */}
        {activeTab === 1 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-sm font-extrabold mb-3">نمط مساحة العمل (تبديل فوري)</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'fluent', title: '1. Modern Fluent ERP', desc: 'أبيض هادئ، كروت ناعمة، شريط جانبي رفيع' },
                    { id: 'touch', title: '2. Touch-First Smart Retail', desc: 'أزرار لمس كبيرة، شاشة LED علوية، ألوان أقسام' },
                    { id: 'bento', title: '3. Executive Dark & Gold Bento', desc: 'فحمي وذهبي فاخر مع رسوم بيانية وموجه أوامر' },
                  ] as { id: WorkspaceStyle; title: string; desc: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      patch({
                        workspaceStyle: st.id,
                        themeMode: st.id === 'bento' ? 'dark' : settings.themeMode,
                      })
                    }
                    className={`p-4 rounded-xl border-2 text-center cursor-pointer transition-all ${
                      settings.workspaceStyle === st.id
                        ? 'border-teal-500 bg-teal-50/50 dark:bg-slate-800'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <div className="font-extrabold text-sm">{st.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{st.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div>
                <div className="font-bold mb-2 text-slate-500">الوضع الضوئي</div>
                <div className="flex gap-2">
                  {(['light', 'dark'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => patch({ themeMode: m })}
                      className={`flex-1 py-2.5 rounded-xl font-bold cursor-pointer ${
                        settings.themeMode === m ? 'bg-blue-900 text-white' : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      {m === 'light' ? 'فاتح (Light)' : 'داكن (Dark)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-bold mb-2 text-slate-500">حجم الخط ({settings.fontSizePx}px)</div>
                <input
                  type="range"
                  min={12}
                  max={20}
                  value={settings.fontSizePx}
                  onChange={(e) => patch({ fontSizePx: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <div className="font-bold mb-2 text-slate-500">سمك الخط</div>
                <select
                  value={settings.fontWeight}
                  onChange={(e) => patch({ fontWeight: Number(e.target.value) })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold"
                >
                  <option value={300}>خفيف (Light)</option>
                  <option value={400}>عادي (Regular)</option>
                  <option value={500}>متوسط (Medium)</option>
                  <option value={700}>عريض (Bold)</option>
                  <option value={800}>عريض جداً (ExtraBold)</option>
                </select>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-2 text-slate-500">مكتبة الخطوط (11 خطاً معروضاً بنفس شكله)</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {FONT_OPTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => patch({ fontFamily: f.id })}
                    style={{ fontFamily: f.css }}
                    className={`p-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      settings.fontFamily === f.id
                        ? 'border-teal-500 bg-teal-50 dark:bg-slate-800 text-teal-800 dark:text-amber-400'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold mb-2 text-slate-500">9 ثيمات لونية جاهزة</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
                {COLOR_THEMES.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() =>
                      patch({
                        colorThemeId: th.id,
                        tableHeaderBg: th.primary,
                        menuBtnActive: th.primary,
                        posBoxColors: { ...settings.posBoxColors, netBg: th.primary },
                      })
                    }
                    className={`p-2 rounded-xl border cursor-pointer text-[11px] font-bold flex flex-col items-center gap-1.5 ${
                      settings.colorThemeId === th.id ? 'border-amber-500 ring-2 ring-amber-400/40' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex gap-1">
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: th.primary }} />
                      <span className="w-4 h-4 rounded-full" style={{ backgroundColor: th.secondary }} />
                    </div>
                    <span className="truncate w-full">{th.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <span className="font-bold">لون رأس الجدول</span>
                <input type="color" value={settings.tableHeaderBg} onChange={(e) => patch({ tableHeaderBg: e.target.value })} />
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <span className="font-bold">لون نص رأس الجدول</span>
                <input type="color" value={settings.tableHeaderText} onChange={(e) => patch({ tableHeaderText: e.target.value })} />
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <span className="font-bold">لون تحديد الصف</span>
                <input type="color" value={settings.tableRowHover} onChange={(e) => patch({ tableRowHover: e.target.value })} />
              </label>
            </div>
          </div>
        )}

        {/* TAB 2: Buttons Customization */}
        {activeTab === 2 && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/60 flex flex-wrap items-center justify-center gap-3">
              {(
                [
                  { key: 'save', label: 'حفظ الفاتورة' },
                  { key: 'print', label: 'طباعة' },
                  { key: 'delete', label: 'حذف' },
                  { key: 'hold', label: 'تعليق' },
                  { key: 'secondary', label: 'زر ثانوي' },
                ] as const
              ).map((b) => {
                const c = settings.buttonsUnified ? settings.buttonColors.save : settings.buttonColors[b.key];
                return (
                  <button
                    key={b.key}
                    type="button"
                    className={`px-5 py-2.5 text-xs cursor-pointer btn-anim-${settings.buttonAnimation}`}
                    style={{
                      backgroundColor: c.bg,
                      color: c.text,
                      borderRadius: `${settings.buttonRadius}px`,
                      borderWidth: `${settings.buttonBorderWidth}px`,
                      fontWeight: settings.buttonFontWeight,
                      boxShadow: settings.buttonShadow ? '0 4px 12px rgba(0,0,0,0.2)' : 'none',
                    }}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {BUTTON_PRESETS.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => patch({ buttonPresetId: pr.id, buttonColors: pr.colors })}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer hover:border-teal-500"
                >
                  {pr.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {ANIMATIONS.map((an) => (
                <button
                  key={an.id}
                  type="button"
                  onClick={() => patch({ buttonAnimation: an.id })}
                  className={`py-2 px-3 rounded-xl border font-bold cursor-pointer ${
                    settings.buttonAnimation === an.id
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {an.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <div className="font-bold">تدوير الحواف ({settings.buttonRadius}px)</div>
                <input type="range" min={0} max={24} value={settings.buttonRadius} onChange={(e) => patch({ buttonRadius: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <div className="font-bold">سمك الإطار ({settings.buttonBorderWidth}px)</div>
                <input type="range" min={0} max={4} value={settings.buttonBorderWidth} onChange={(e) => patch({ buttonBorderWidth: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer">
                <input type="checkbox" checked={settings.buttonShadow} onChange={(e) => patch({ buttonShadow: e.target.checked })} />
                <span className="font-bold">تفعيل الظل</span>
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer">
                <input type="checkbox" checked={settings.buttonsUnified} onChange={(e) => patch({ buttonsUnified: e.target.checked })} />
                <span className="font-bold">توحيد لون الأزرار</span>
              </label>
            </div>
          </div>
        )}

        {/* TAB 3: Menu & Home Layout */}
        {activeTab === 3 && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <span className="font-bold">نمط كروت الرئيسية</span>
                <select
                  value={settings.homeCardStyle}
                  onChange={(e) => patch({ homeCardStyle: e.target.value as 'filled' | 'glass' })}
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border font-bold"
                >
                  <option value="filled">ملون كامل</option>
                  <option value="glass">زجاجي شفاف (Glass)</option>
                </select>
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer">
                <input type="checkbox" checked={settings.showTopBanner} onChange={(e) => patch({ showTopBanner: e.target.checked })} />
                <span className="font-bold">إظهار البانر العلوي</span>
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <div className="font-bold">شفافية القائمة ({Math.round(settings.menuGlassOpacity * 100)}%)</div>
                <input type="range" min={0.5} max={1} step={0.05} value={settings.menuGlassOpacity} onChange={(e) => patch({ menuGlassOpacity: Number(e.target.value) })} className="w-full" />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {MENU_PRESETS.map((mp) => (
                <button
                  key={mp.id}
                  type="button"
                  onClick={() =>
                    patch({
                      menuPresetId: mp.id,
                      menuBg: mp.bg,
                      menuBtnBg: mp.btnBg,
                      menuBtnHover: mp.btnHover,
                      menuBtnActive: mp.btnActive,
                    })
                  }
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  {mp.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: Store Info & Backup Path */}
        {activeTab === 4 && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { label: 'اسم المحل / الشركة', key: 'storeName' },
                { label: 'اسم المدير / المالك', key: 'ownerName' },
                { label: 'الهاتف الأساسي', key: 'phonePrimary' },
                { label: 'الهاتف الثانوي (يختفي لو فارغ)', key: 'phoneSecondary' },
                { label: 'العنوان التجاري', key: 'address' },
                { label: 'الرقم الضريبي', key: 'taxNumber' },
                { label: 'السجل التجاري', key: 'commercialRegister' },
                { label: 'الفرع', key: 'branchName' },
                { label: 'العملة', key: 'currency' },
                { label: 'مسار النسخ السحابي التلقائي', key: 'backupFolderPath' },
              ].map((f) => (
                <label key={f.key}>
                  <div className="mb-1 text-slate-500 font-bold">{f.label}</div>
                  <input
                    type="text"
                    value={(settings[f.key as keyof AppSettings] as string) || ''}
                    onChange={(e) => patch({ [f.key]: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                  />
                </label>
              ))}
              <label>
                <div className="mb-1 text-slate-500 font-bold">نسبة الضريبة VAT (%)</div>
                <input
                  type="number"
                  value={settings.vatPercent}
                  onChange={(e) => patch({ vatPercent: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num font-bold"
                />
              </label>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-extrabold text-sm">النسخ الاحتياطي التلقائي (يحتفظ بآخر 30 نسخة تلقائياً)</h4>
                <button
                  type="button"
                  onClick={() => {
                    const bk = onCreateBackup();
                    downloadBackupJson(bk);
                  }}
                  className="px-4 py-2 rounded-xl bg-teal-600 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <HardDriveDownload className="w-4 h-4" /> إنشاء وتحميل نسخة الآن
                </button>
              </div>
              {backups.length === 0 ? (
                <div className="text-slate-400 py-4 text-center">يتم حفظ نسخة تلقائية عند إغلاق البرنامج أو الضغط على الزر أعلاه</div>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {backups.map((bk) => (
                    <div key={bk.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-num font-bold">{bk.fileName}</span>
                        <span className="text-slate-400 mr-2">({bk.sizeLabel} · {bk.reason})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onRestoreBackup(bk.id)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> استعادة
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadBackupJson(bk)}
                          className="px-2.5 py-1 rounded-lg bg-blue-900 text-white font-bold cursor-pointer"
                        >
                          تحميل
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Invoice Templates */}
        {activeTab === 5 && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => patch({ invoiceTemplate: tpl.id })}
                  className={`p-3 rounded-xl border font-bold cursor-pointer ${
                    settings.invoiceTemplate === tpl.id
                      ? 'bg-blue-900 text-white border-blue-900'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {tpl.label}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
                <span className="font-bold">لون الفاتورة الأساسي</span>
                <input type="color" value={settings.templatePrimaryColor} onChange={(e) => patch({ templatePrimaryColor: e.target.value })} />
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
                <div className="font-bold">هوامش الورقة ({settings.templateMarginMm} مم)</div>
                <input type="range" min={2} max={18} value={settings.templateMarginMm} onChange={(e) => patch({ templateMarginMm: Number(e.target.value) })} className="w-full" />
              </label>
              <label className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer">
                <input type="checkbox" checked={settings.templateShowQr} onChange={(e) => patch({ templateShowQr: e.target.checked })} />
                <span className="font-bold">إظهار باركود / QR بالفاتورة</span>
              </label>
            </div>
          </div>
        )}

        {/* TAB 6: Logo & Wallpapers */}
        {activeTab === 6 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { label: 'شعار المحل (PNG / JPG)', key: 'logoUrl' as const },
              { label: 'خلفية الشاشة الرئيسية', key: 'homeWallpaperUrl' as const },
              { label: 'خلفية شاشة الدخول', key: 'loginWallpaperUrl' as const },
              { label: 'خلفية شاشة القفل', key: 'lockWallpaperUrl' as const },
            ].map((item) => (
              <div key={item.key} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-3 text-center">
                <div className="font-bold">{item.label}</div>
                {settings[item.key] ? (
                  <img
                    src={settings[item.key]}
                    alt={item.label}
                    className="h-24 mx-auto rounded-lg object-contain border border-slate-200 dark:border-slate-700 bg-white"
                  />
                ) : (
                  <div className="h-24 rounded-lg border border-dashed border-slate-400 flex items-center justify-center text-slate-400">
                    لا توجد صورة مخصصة
                  </div>
                )}
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, item.key)} className="text-[11px] w-full" />
              </div>
            ))}
          </div>
        )}

        {/* TAB 7: POS Screen Customization */}
        {activeTab === 7 && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: 'showBarcodeCol', label: 'إظهار عمود الباركود' },
                { key: 'showStockCol', label: 'إظهار عمود الرصيد' },
                { key: 'showQuickPanel', label: 'إظهار لوحة الأصناف السريعة' },
                { key: 'showPreviousBalance', label: 'إظهار الرصيد السابق' },
                { key: 'showUnitPopup', label: 'نافذة اختيار قطعة/دستة' },
                { key: 'showTopTools', label: 'إظهار شريط الأدوات العلوي' },
                { key: 'showNotes', label: 'إظهار حقل الملاحظات' },
              ].map((t) => (
                <label key={t.key} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.posVisibility[t.key as keyof typeof settings.posVisibility]}
                    onChange={(e) =>
                      patch({
                        posVisibility: {
                          ...settings.posVisibility,
                          [t.key]: e.target.checked,
                        },
                      })
                    }
                  />
                  <span className="font-bold">{t.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { bg: 'subtotalBg', text: 'subtotalText', label: 'الفرعي' },
                { bg: 'netBg', text: 'netText', label: 'الصافي' },
                { bg: 'paidBg', text: 'paidText', label: 'المدفوع' },
                { bg: 'changeBg', text: 'changeText', label: 'الباقي' },
                { bg: 'prevBalanceBg', text: 'prevBalanceText', label: 'الرصيد السابق' },
              ].map((box) => (
                <div key={box.bg} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-2">
                  <div className="font-bold">{box.label}</div>
                  <div className="flex items-center justify-around">
                    <label className="text-[10px]">
                      خلفية
                      <input
                        type="color"
                        value={settings.posBoxColors[box.bg as keyof typeof settings.posBoxColors]}
                        onChange={(e) =>
                          patch({
                            posBoxColors: { ...settings.posBoxColors, [box.bg]: e.target.value },
                          })
                        }
                      />
                    </label>
                    <label className="text-[10px]">
                      نص
                      <input
                        type="color"
                        value={settings.posBoxColors[box.text as keyof typeof settings.posBoxColors]}
                        onChange={(e) =>
                          patch({
                            posBoxColors: { ...settings.posBoxColors, [box.text]: e.target.value },
                          })
                        }
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: Customer Welcome Message */}
        {activeTab === 8 && (
          <div className="space-y-4 text-xs max-w-xl mx-auto">
            <label className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.welcomeEnabled}
                onChange={(e) => patch({ welcomeEnabled: e.target.checked })}
              />
              <span className="font-bold">طباعة رسالة الترحيب وكود الخصم أسفل الفاتورة</span>
            </label>
            <label className="block">
              <div className="mb-1 text-slate-500 font-bold">نص رسالة الترحيب والشكر</div>
              <textarea
                rows={3}
                value={settings.welcomeMessage}
                onChange={(e) => patch({ welcomeMessage: e.target.value })}
                className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold"
              />
            </label>
            <label className="block">
              <div className="mb-1 text-slate-500 font-bold">كود الخصم (Promo Code)</div>
              <input
                type="text"
                value={settings.welcomePromoCode}
                onChange={(e) => patch({ welcomePromoCode: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num font-bold"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
