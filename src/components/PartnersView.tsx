import { useState } from 'react';
import { Users, Plus, Wallet, Receipt } from 'lucide-react';
import {
  AppSettings,
  ExpenseRecord,
  Partner,
  PaymentMethod,
  UserAccount,
  VoucherRecord,
} from '../types';

interface PartnersViewProps {
  mode: 'customers' | 'suppliers' | 'vouchers' | 'expenses';
  settings: AppSettings;
  partners: Partner[];
  vouchers: VoucherRecord[];
  expenses: ExpenseRecord[];
  currentUser: UserAccount;
  onSavePartner: (p: Partner) => void;
  onAddVoucher: (v: VoucherRecord) => void;
  onAddExpense: (e: ExpenseRecord) => void;
}

export function PartnersView({
  mode,
  settings,
  partners,
  vouchers,
  expenses,
  currentUser,
  onSavePartner,
  onAddVoucher,
  onAddExpense,
}: PartnersViewProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vType, setVType] = useState<'receipt' | 'payment'>('receipt');
  const [vPartnerId, setVPartnerId] = useState<string>(partners[0]?.id || '');
  const [vAmount, setVAmount] = useState<number>(0);
  const [vMethod, setVMethod] = useState<PaymentMethod>('نقدي');
  const [vNote, setVNote] = useState('');
  const [expCat, setExpCat] = useState('إيجار ومرافق');
  const [expAmount, setExpAmount] = useState<number>(0);
  const [expDesc, setExpDesc] = useState('');

  const isBento = settings.workspaceStyle === 'bento';
  const cardCls = isBento
    ? 'bg-[#111827] border-white/[0.08] text-[#F3F4F6]'
    : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-[#F3F4F6]';

  if (mode === 'vouchers') {
    return (
      <div className="p-4 lg:p-6 space-y-4 max-w-[1300px] mx-auto">
        <div className={`rounded-2xl border p-4 space-y-3 ${cardCls}`}>
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-600" />
            <span>سندات القبض والصرف</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
            <select value={vType} onChange={(e) => setVType(e.target.value as 'receipt' | 'payment')} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold">
              <option value="receipt">سند قبض (وارد)</option>
              <option value="payment">سند صرف (صادر)</option>
            </select>
            <select value={vPartnerId} onChange={(e) => setVPartnerId(e.target.value)} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold">
              {partners.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input type="number" value={vAmount || ''} onChange={(e) => setVAmount(Number(e.target.value) || 0)} placeholder="المبلغ" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num font-bold" />
            <input type="text" value={vNote} onChange={(e) => setVNote(e.target.value)} placeholder="البيان / ملاحظة" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border" />
            <button
              type="button"
              onClick={() => {
                if (vAmount <= 0) return;
                const partner = partners.find((p) => p.id === vPartnerId);
                onAddVoucher({
                  id: `v-${Date.now()}`,
                  number: `V-${Math.floor(100 + Math.random() * 899)}`,
                  type: vType,
                  date: new Date().toISOString().slice(0, 10),
                  partnerId: partner?.id,
                  partnerName: partner?.name || 'عام',
                  amount: vAmount,
                  method: vMethod,
                  note: vNote || 'دفعة مالية',
                  user: currentUser.name,
                });
                setVAmount(0);
                setVNote('');
              }}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
            >
              حفظ السند
            </button>
          </div>
          <div className="flex justify-center gap-2 text-xs">
            <select value={vMethod} onChange={(e) => setVMethod(e.target.value as PaymentMethod)} className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border">
              <option value="نقدي">نقدي</option>
              <option value="محفظة إلكترونية">محفظة إلكترونية</option>
              <option value="تحويل بنكي">تحويل بنكي</option>
              <option value="شيك">شيك</option>
            </select>
          </div>
        </div>

        <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
                <th className="p-2.5">الرقم</th>
                <th className="p-2.5">النوع</th>
                <th className="p-2.5">التاريخ</th>
                <th className="p-2.5">الطرف</th>
                <th className="p-2.5">المبلغ</th>
                <th className="p-2.5">البيان</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-2.5 font-mono-num font-bold">{v.number}</td>
                  <td className={`p-2.5 font-bold ${v.type === 'receipt' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {v.type === 'receipt' ? 'قبض' : 'صرف'}
                  </td>
                  <td className="p-2.5 font-mono-num">{v.date}</td>
                  <td className="p-2.5 font-bold">{v.partnerName}</td>
                  <td className="p-2.5 font-mono-num font-bold">{v.amount} {settings.currency}</td>
                  <td className="p-2.5">{v.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (mode === 'expenses') {
    return (
      <div className="p-4 lg:p-6 space-y-4 max-w-[1300px] mx-auto">
        <div className={`rounded-2xl border p-4 space-y-3 ${cardCls}`}>
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Receipt className="w-5 h-5 text-rose-500" />
            <span>مصروفات المحل اليومية</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
            <select value={expCat} onChange={(e) => setExpCat(e.target.value)} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold">
              <option value="إيجار ومرافق">إيجار ومرافق</option>
              <option value="كهرباء ومرافق">كهرباء ومرافق</option>
              <option value="رواتب وأجور">رواتب وأجور</option>
              <option value="نقل ومشال">نقل ومشال</option>
              <option value="نثريات وصيانة">نثريات وصيانة</option>
            </select>
            <input type="number" value={expAmount || ''} onChange={(e) => setExpAmount(Number(e.target.value) || 0)} placeholder="المبلغ" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num font-bold" />
            <input type="text" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} placeholder="وصف المصروف" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border" />
            <button
              type="button"
              onClick={() => {
                if (expAmount <= 0) return;
                onAddExpense({
                  id: `e-${Date.now()}`,
                  date: new Date().toISOString().slice(0, 10),
                  category: expCat,
                  amount: expAmount,
                  description: expDesc || expCat,
                  user: currentUser.name,
                });
                setExpAmount(0);
                setExpDesc('');
              }}
              className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
            >
              تسجيل المصروف
            </button>
          </div>
        </div>

        <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
                <th className="p-2.5">التاريخ</th>
                <th className="p-2.5">البند</th>
                <th className="p-2.5">الوصف</th>
                <th className="p-2.5">المبلغ</th>
                <th className="p-2.5">المستخدم</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((ex) => (
                <tr key={ex.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-2.5 font-mono-num">{ex.date}</td>
                  <td className="p-2.5 font-bold">{ex.category}</td>
                  <td className="p-2.5">{ex.description}</td>
                  <td className="p-2.5 font-mono-num font-bold text-rose-600">{ex.amount} {settings.currency}</td>
                  <td className="p-2.5">{ex.user}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const targetType = mode === 'suppliers' ? 'supplier' : 'customer';
  const list = partners.filter((p) => p.type === targetType);

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-[1300px] mx-auto">
      <div className={`rounded-2xl border p-4 space-y-3 ${cardCls}`}>
        <h2 className="text-lg font-extrabold flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-800 dark:text-amber-400" />
          <span>{targetType === 'customer' ? 'العملاء وكشف الحساب' : 'الموردون وحساباتهم'}</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-xs">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم بالكامل" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-bold" />
          <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="رقم الهاتف" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border font-mono-num" />
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="العنوان" className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border" />
          <button
            type="button"
            onClick={() => {
              if (!name.trim()) return;
              onSavePartner({
                id: `${targetType}-${Date.now()}`,
                code: `${targetType === 'customer' ? 'C' : 'S'}-${Math.floor(100 + Math.random() * 899)}`,
                name: name.trim(),
                type: targetType,
                phone: phone.trim(),
                address: address.trim(),
                balance: 0,
                totalInvoices: 0,
                createdAt: new Date().toISOString().slice(0, 10),
              });
              setName('');
              setPhone('');
              setAddress('');
            }}
            className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> إضافة
          </button>
        </div>
      </div>

      <div className={`rounded-2xl border overflow-hidden ${cardCls}`}>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr style={{ backgroundColor: settings.tableHeaderBg, color: settings.tableHeaderText }}>
              <th className="p-2.5">الكود</th>
              <th className="p-2.5">الاسم</th>
              <th className="p-2.5">الهاتف</th>
              <th className="p-2.5">العنوان</th>
              <th className="p-2.5">الفواتير</th>
              <th className="p-2.5">الرصيد الحالي</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-2.5 font-mono-num">{p.code}</td>
                <td className="p-2.5 font-extrabold">{p.name}</td>
                <td className="p-2.5 font-mono-num">{p.phone || '—'}</td>
                <td className="p-2.5">{p.address || '—'}</td>
                <td className="p-2.5 font-mono-num">{p.totalInvoices}</td>
                <td
                  className={`p-2.5 font-mono-num font-extrabold ${
                    p.balance > 0 ? 'text-rose-600' : p.balance < 0 ? 'text-emerald-600' : ''
                  }`}
                >
                  {p.balance.toFixed(2)} {settings.currency}{' '}
                  {p.balance > 0 ? '(مدين)' : p.balance < 0 ? '(دائن)' : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
