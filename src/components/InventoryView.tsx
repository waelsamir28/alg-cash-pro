import { useMemo, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Barcode,
  Printer,
  AlertTriangle,
  Layers,
  ClipboardCheck,
  RefreshCw,
  X,
  Search,
} from 'lucide-react';
import { AppSettings, ItemCategory, Product, UserRole } from '../types';
import { generateEan13Barcode } from '../utils/barcode';
import { BarcodeSvg } from './BarcodeSvg';
import { PrintPayload } from './PrintPreviewModal';

interface InventoryViewProps {
  tabMode: 'inventory' | 'bundles' | 'barcodes' | 'shortages' | 'stocktake';
  settings: AppSettings;
  products: Product[];
  userRole: UserRole;
  onSaveProduct: (product: Product) => boolean;
  onDeleteProduct: (id: string) => void;
  onUpdateStockCount: (updates: { productId: string; newStock: number }[]) => void;
  onPrint: (payload: PrintPayload) => void;
}

const CATEGORIES: ItemCategory[] = [
  'الأدوات المدرسية',
  'الأدوات المكتبية',
  'الخردوات',
  'لعب الأطفال',
  'باكدجات وعروض',
];

export function InventoryView({
  tabMode,
  settings,
  products,
  userRole,
  onSaveProduct,
  onDeleteProduct,
  onUpdateStockCount,
  onPrint,
}: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'الكل' | ItemCategory>('الكل');
  const [editing, setEditing] = useState<Product | null>(null);
  const [labelSize, setLabelSize] = useState<'38x25' | '50x25'>('38x25');
  const [labelCopies, setLabelCopies] = useState<number>(6);
  const [selectedBarcodeProductId, setSelectedBarcodeProductId] = useState<string>(products[0]?.id || '');
  const [stockCounts, setStockCounts] = useState<Record<string, number>>({});

  // Bundle builder state
  const [bundleName, setBundleName] = useState('');
  const [bundlePrice, setBundlePrice] = useState<number>(0);
  const [bundleComponents, setBundleComponents] = useState<{ productId: string; quantity: number }[]>([]);
  const [compPickId, setCompPickId] = useState<string>(products[0]?.id || '');
  const [compPickQty, setCompPickQty] = useState<number>(1);

  const isBento = settings.workspaceStyle === 'bento';
  const cardCls = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  const existingBarcodes = useMemo(() => new Set(products.map((p) => p.barcode)), [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (tabMode === 'bundles' && !p.isBundle) return false;
      if (tabMode === 'shortages' && (p.isBundle || p.stock > p.reorderLevel)) return false;
      if (catFilter !== 'الكل' && p.category !== catFilter) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.barcode.includes(q) || p.code.toLowerCase().includes(q);
    });
  }, [products, search, catFilter, tabMode]);

  const openNewItem = () => {
    const barcode = generateEan13Barcode(existingBarcodes);
    setEditing({
      id: `p-${Date.now()}`,
      code: String(1000 + products.length + 1),
      name: '',
      barcode,
      category: 'الأدوات المدرسية',
      purchasePrice: 0,
      retailPrice: 0,
      wholesalePrice: 0,
      dozenPrice: 0,
      piecesPerDozen: 12,
      stock: 0,
      reorderLevel: 10,
      isQuickItem: false,
    });
  };

  const handleSaveBundle = () => {
    if (!bundleName.trim() || bundleComponents.length === 0) return;
    const cost = bundleComponents.reduce((sum, c) => {
      const prod = products.find((p) => p.id === c.productId);
      return sum + (prod?.purchasePrice || 0) * c.quantity;
    }, 0);
    const barcode = generateEan13Barcode(existingBarcodes);
    const saved = onSaveProduct({
      id: `bundle-${Date.now()}`,
      code: `B-${Math.floor(200 + Math.random() * 799)}`,
      name: bundleName.trim(),
      barcode,
      category: 'باكدجات وعروض',
      purchasePrice: Number(cost.toFixed(2)),
      retailPrice: bundlePrice || Number((cost * 1.3).toFixed(2)),
      wholesalePrice: bundlePrice || Number((cost * 1.2).toFixed(2)),
      dozenPrice: Number(((bundlePrice || cost * 1.3) * 12).toFixed(2)),
      piecesPerDozen: 12,
      stock: 20,
      reorderLevel: 5,
      isQuickItem: true,
      isBundle: true,
      bundleItems: bundleComponents,
    });
    if (saved) {
      setBundleName('');
      setBundlePrice(0);
      setBundleComponents([]);
    }
  };

  const selectedBarcodeProduct =
    products.find((p) => p.id === selectedBarcodeProductId) || products[0];

  if (tabMode === 'barcodes') {
    return (
      <div className="p-4 lg:p-6 space-y-5 max-w-[1400px] mx-auto">
        <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold flex items-center gap-2">
              <Barcode className="w-5 h-5 text-teal-600" />
              <span>مصمم وطباعة ملصقات الباركود الحرارية</span>
            </h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer no-print"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة الملصقات الآن</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 no-print">
            <label className="text-xs font-bold">
              <div className="mb-1 text-slate-500">اختر الصنف</div>
              <select
                value={selectedBarcodeProductId}
                onChange={(e) => setSelectedBarcodeProductId(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.retailPrice} {settings.currency}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold">
              <div className="mb-1 text-slate-500">مقاس الملصق</div>
              <select
                value={labelSize}
                onChange={(e) => setLabelSize(e.target.value as '38x25' | '50x25')}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
              >
                <option value="38x25">38 × 25 مم (قياسي)</option>
                <option value="50x25">50 × 25 مم (عريض)</option>
              </select>
            </label>
            <label className="text-xs font-bold">
              <div className="mb-1 text-slate-500">عدد النسخ</div>
              <input
                type="number"
                min={1}
                max={40}
                value={labelCopies}
                onChange={(e) => setLabelCopies(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num"
              />
            </label>
          </div>

          {/* Live Sticker Sheet Preview */}
          {selectedBarcodeProduct && (
            <div className="flex flex-wrap justify-center gap-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50 print-only">
              {Array.from({ length: labelCopies }).map((_, i) => (
                <div
                  key={i}
                  className={`bg-white text-black border border-dashed border-slate-400 rounded-lg p-2 flex flex-col items-center justify-center text-center ${
                    labelSize === '50x25' ? 'w-[220px]' : 'w-[175px]'
                  }`}
                >
                  <div className="text-[10px] font-bold truncate w-full">{settings.storeName}</div>
                  <div className="text-[11px] font-extrabold truncate w-full">{selectedBarcodeProduct.name}</div>
                  <BarcodeSvg
                    value={selectedBarcodeProduct.barcode}
                    width={labelSize === '50x25' ? 175 : 140}
                    height={34}
                  />
                  <div className="text-xs font-black font-mono-num">
                    {selectedBarcodeProduct.retailPrice} {settings.currency}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1440px] mx-auto">
      {/* Header Toolbar */}
      <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardCls}`}>
        <div className="flex items-center gap-2">
          {tabMode === 'shortages' ? (
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          ) : tabMode === 'bundles' ? (
            <Layers className="w-5 h-5 text-purple-600" />
          ) : tabMode === 'stocktake' ? (
            <ClipboardCheck className="w-5 h-5 text-teal-600" />
          ) : (
            <Barcode className="w-5 h-5 text-blue-800 dark:text-amber-400" />
          )}
          <h2 className="text-lg font-extrabold">
            {tabMode === 'shortages'
              ? `كشف النواقص (${filteredProducts.length} صنف)`
              : tabMode === 'bundles'
              ? 'نظام الباكدج والعروض التجميعية'
              : tabMode === 'stocktake'
              ? 'جرد المخزن ومطابقة الأرصدة'
              : `الأصناف والمخزن (${products.length} صنف)`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو الباركود..."
              className="pr-9 pl-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            />
          </div>

          {tabMode === 'inventory' && (
            <>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as 'الكل' | ItemCategory)}
                className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <option value="الكل">كل الأقسام</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {userRole === 'admin' && (
                <button
                  type="button"
                  onClick={openNewItem}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>صنف جديد</span>
                </button>
              )}
            </>
          )}

          {tabMode === 'shortages' && (
            <button
              type="button"
              onClick={() =>
                onPrint({
                  kind: 'shortages',
                  data: filteredProducts.map((p) => ({
                    name: p.name,
                    barcode: p.barcode,
                    stock: p.stock,
                    reorderLevel: p.reorderLevel,
                  })),
                })
              }
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>طباعة طلب توريد</span>
            </button>
          )}

          {tabMode === 'stocktake' && (
            <button
              type="button"
              onClick={() => {
                const updates = Object.entries(stockCounts).map(([productId, newStock]) => ({
                  productId,
                  newStock,
                }));
                if (updates.length > 0) {
                  onUpdateStockCount(updates);
                  setStockCounts({});
                }
              }}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>اعتماد الجرد ({Object.keys(stockCounts).length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Bundle Builder Panel */}
      {tabMode === 'bundles' && (
        <div className={`rounded-2xl border p-4 space-y-3 ${cardCls}`}>
          <h3 className="text-sm font-extrabold text-purple-600 dark:text-purple-400">
            إنشاء باكدج / عرض تجميعي جديد (يخصم مكوناته تلقائياً عند البيع)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              value={bundleName}
              onChange={(e) => setBundleName(e.target.value)}
              placeholder="اسم الباكدج (مثال: عرض العودة للمدارس)"
              className="md:col-span-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
            />
            <input
              type="number"
              value={bundlePrice || ''}
              onChange={(e) => setBundlePrice(Number(e.target.value) || 0)}
              placeholder="سعر بيع الباكدج الموحد"
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono-num font-bold"
            />
            <button
              type="button"
              onClick={handleSaveBundle}
              className="p-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold cursor-pointer"
            >
              حفظ الباكدج
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={compPickId}
              onChange={(e) => setCompPickId(e.target.value)}
              className="flex-1 min-w-[200px] p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
            >
              {products.filter((p) => !p.isBundle).map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={compPickQty}
              onChange={(e) => setCompPickQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num"
            />
            <button
              type="button"
              onClick={() => {
                if (!compPickId) return;
                setBundleComponents((prev) => [...prev, { productId: compPickId, quantity: compPickQty }]);
              }}
              className="px-3 py-2 rounded-xl bg-teal-600 text-white font-bold cursor-pointer"
            >
              + إضافة مكون
            </button>
          </div>

          {bundleComponents.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {bundleComponents.map((c, idx) => {
                const p = products.find((x) => x.id === c.productId);
                return (
                  <div
                    key={idx}
                    className="px-3 py-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-200 text-xs font-bold flex items-center gap-2"
                  >
                    <span>{p?.name} × {c.quantity}</span>
                    <button
                      type="button"
                      onClick={() => setBundleComponents((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-500 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main Data Table */}
      <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
                <th className="p-2.5">الكود</th>
                <th className="p-2.5">الباركود</th>
                <th className="p-2.5">اسم الصنف</th>
                <th className="p-2.5">القسم</th>
                {userRole === 'admin' && <th className="p-2.5">سعر الشراء</th>}
                <th className="p-2.5">قطعة</th>
                <th className="p-2.5">دستة</th>
                <th className="p-2.5">الرصيد</th>
                {tabMode === 'stocktake' && <th className="p-2.5">الفعلي</th>}
                <th className="p-2.5">حد الطلب</th>
                {tabMode !== 'stocktake' && <th className="p-2.5">إجراءات</th>}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => {
                const isLow = p.stock <= p.reorderLevel && !p.isBundle;
                return (
                  <tr
                    key={p.id}
                    className={`border-b border-slate-100 dark:border-slate-800 hover:bg-blue-50/50 dark:hover:bg-slate-800/60 ${
                      isLow ? 'bg-rose-50/40 dark:bg-rose-950/20' : ''
                    }`}
                  >
                    <td className="p-2 font-mono-num">{p.code}</td>
                    <td className="p-2 font-mono-num text-[11px]">{p.barcode}</td>
                    <td className="p-2 font-extrabold">{p.name}</td>
                    <td className="p-2 text-slate-500 dark:text-slate-400">{p.category}</td>
                    {userRole === 'admin' && <td className="p-2 font-mono-num">{p.purchasePrice}</td>}
                    <td className="p-2 font-mono-num font-bold text-teal-700 dark:text-teal-400">{p.retailPrice}</td>
                    <td className="p-2 font-mono-num font-bold text-blue-800 dark:text-blue-400">{p.dozenPrice}</td>
                    <td className={`p-2 font-mono-num font-extrabold ${isLow ? 'text-rose-600' : ''}`}>
                      {p.stock}
                    </td>
                    {tabMode === 'stocktake' && (
                      <td className="p-2">
                        <input
                          type="number"
                          value={stockCounts[p.id] ?? p.stock}
                          onChange={(e) =>
                            setStockCounts((prev) => ({
                              ...prev,
                              [p.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="w-16 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border font-mono-num font-bold"
                        />
                      </td>
                    )}
                    <td className="p-2 font-mono-num">{p.reorderLevel}</td>
                    {tabMode !== 'stocktake' && (
                      <td className="p-2">
                        <div className="inline-flex items-center gap-1">
                          {userRole === 'admin' && (
                            <>
                              <button
                                type="button"
                                onClick={() => setEditing({ ...p })}
                                className="p-1.5 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-amber-400 cursor-pointer"
                                title="تعديل"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteProduct(p.id)}
                                className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 cursor-pointer"
                                title="حذف"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Item Modal with Auto-Barcode Graphic */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          onClick={() => setEditing(null)}
        >
          <div
            className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">بطاقة صنف</h3>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800">
              <BarcodeSvg value={editing.barcode} width={190} height={44} />
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    barcode: generateEan13Barcode(existingBarcodes),
                  })
                }
                className="mt-2 px-3 py-1 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>توليد باركود EAN-13 تلقائي</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="sm:col-span-2">
                <div className="mb-1 text-slate-500 font-bold">اسم الصنف *</div>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold"
                />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">الباركود</div>
                <input
                  type="text"
                  value={editing.barcode}
                  onChange={(e) => setEditing({ ...editing, barcode: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num"
                />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">القسم</div>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value as ItemCategory })}
                  className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">سعر الشراء</div>
                <input type="number" value={editing.purchasePrice} onChange={(e) => setEditing({ ...editing, purchasePrice: Number(e.target.value) || 0 })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">سعر القطعة (قطاعي)</div>
                <input type="number" value={editing.retailPrice} onChange={(e) => setEditing({ ...editing, retailPrice: Number(e.target.value) || 0 })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">سعر الجملة</div>
                <input type="number" value={editing.wholesalePrice} onChange={(e) => setEditing({ ...editing, wholesalePrice: Number(e.target.value) || 0 })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">سعر الدستة</div>
                <input type="number" value={editing.dozenPrice} onChange={(e) => setEditing({ ...editing, dozenPrice: Number(e.target.value) || 0 })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">عدد القطع في الدستة</div>
                <input type="number" value={editing.piecesPerDozen} onChange={(e) => setEditing({ ...editing, piecesPerDozen: Math.max(1, Number(e.target.value) || 12) })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">الرصيد الحالي (قطعة)</div>
                <input type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) || 0 })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label>
                <div className="mb-1 text-slate-500 font-bold">حد الطلب (التنبيه)</div>
                <input type="number" value={editing.reorderLevel} onChange={(e) => setEditing({ ...editing, reorderLevel: Number(e.target.value) || 0 })} className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
              </label>
              <label className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isQuickItem}
                  onChange={(e) => setEditing({ ...editing, isQuickItem: e.target.checked })}
                />
                <span className="font-bold">صنف سريع (بدون باركود)</span>
              </label>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onSaveProduct(editing)) {
                  setEditing(null);
                }
              }}
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm cursor-pointer"
            >
              حفظ الصنف
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
