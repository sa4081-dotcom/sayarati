import { useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, Download, HardDrive, Upload } from 'lucide-react';
import type { AccountData } from '../types';
import {
  exportAccountBackup,
  getAccountStorageUsageKb,
  importAccountBackupFromText,
} from '../services/localStore';
import { ModalSheet } from './ModalSheet';

interface BackupModalProps {
  open: boolean;
  email: string;
  data: AccountData;
  onClose: () => void;
  onImported: (merged: AccountData) => void;
}

export function BackupModal({ open, email, data, onClose, onImported }: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [importing, setImporting] = useState(false);

  const storageKb = open ? getAccountStorageUsageKb(email) : 0;

  const handleExport = () => {
    setStatusMsg(null);
    try {
      const { filename } = exportAccountBackup(email);
      setStatusMsg({
        type: 'ok',
        text: `تم تنزيل النسخة الاحتياطية بنجاح (${filename}). احتفظ بالملف في مكان آمن.`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'تعذر تصدير النسخة الاحتياطية.',
      });
    }
  };

  const handleImportChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    setImporting(true);
    try {
      const text = await file.text();
      const summary = importAccountBackupFromText(email, text);
      onImported(summary.mergedData);
      setStatusMsg({
        type: 'ok',
        text: `تم استيراد البيانات ودمجها بدون حذف أي سجل (سيارات جديدة: ${summary.carsAdded} · قطع جديدة: ${summary.partsAdded} · سجلات جديدة: ${summary.logsAdded}).`,
      });
    } catch (err) {
      setStatusMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'تعذر استيراد ملف النسخة الاحتياطية.',
      });
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <ModalSheet
      open={open}
      onClose={() => {
        setStatusMsg(null);
        onClose();
      }}
      title="النسخ الاحتياطي ونقل البيانات"
      subtitle={`الحساب الحالي: ${email}`}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <HardDrive className="h-4 w-4 text-slate-700" />
            <span>ملخص بيانات هذا الحساب على جهازك</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
              <p className="tabular-nums text-lg font-bold text-slate-900">{data.cars.length}</p>
              <p className="text-[11px] text-slate-500">سيارة</p>
            </div>
            <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
              <p className="tabular-nums text-lg font-bold text-slate-900">{data.parts.length}</p>
              <p className="text-[11px] text-slate-500">قطعة</p>
            </div>
            <div className="rounded-lg bg-white p-2.5 border border-slate-200/70">
              <p className="tabular-nums text-lg font-bold text-slate-900">{data.logs.length}</p>
              <p className="text-[11px] text-slate-500">سجل</p>
            </div>
          </div>
          <p className="mt-2.5 text-center text-xs text-slate-500">
            المساحة المستخدمة على المتصفح: <span className="tabular-nums font-medium">{storageKb}</span> كيلوبايت
          </p>
        </div>

        {/* Export Backup */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-bold text-slate-900">تصدير نسخة احتياطية</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            ينزّل ملف JSON يحتوي على كل سياراتك وصورها وقطعها وسجل الصيانة الكامل لحفظه أو نقله إلى جوال آخر.
          </p>
          <button
            type="button"
            onClick={handleExport}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-[0.99]"
          >
            <Download className="h-4 w-4" />
            <span>تصدير نسخة احتياطية</span>
          </button>
        </div>

        {/* Import Backup */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="text-sm font-bold text-slate-900">استيراد نسخة احتياطية</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            يستورد بيانات من ملف نسخة احتياطية سابقة ويدمجها مع حسابك الحالي بدون حذف أي بيانات موجودة.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileRef.current?.click()}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 transition hover:bg-slate-50 active:scale-[0.99] disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            <span>{importing ? 'جاري الاستيراد...' : 'اختيار ملف واستيراد'}</span>
          </button>
        </div>

        {statusMsg && (
          <div
            className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 text-xs font-medium leading-relaxed ${
              statusMsg.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {statusMsg.type === 'ok' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>
    </ModalSheet>
  );
}
