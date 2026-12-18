import { useCallback, useEffect, useState } from 'react';
import { Download, FileText, Loader2, Trash2 } from 'lucide-react';
import { api, getCsrfToken } from '../../lib/api';
import type {
  AdminPeriodPreset,
  AdminReportCapabilities,
  AdminReportFormat,
  AdminReportJobSummary,
  AdminReportTypeId,
} from '../../types/marketplace';

interface Props {
  isEn?: boolean;
  onNotify?: (msg: string) => void;
  onOpenAiCommand?: () => void;
}

const PERIODS: { id: AdminPeriodPreset; ar: string; en: string }[] = [
  { id: 'today', ar: 'اليوم', en: 'Today' },
  { id: '7d', ar: '٧ أيام', en: '7 days' },
  { id: '30d', ar: '٣٠ يوماً', en: '30 days' },
  { id: 'previous_month', ar: 'الشهر السابق', en: 'Last month' },
];

export function AdminIntelligentReportsSection({ isEn = false, onNotify, onOpenAiCommand }: Props) {
  const [caps, setCaps] = useState<AdminReportCapabilities | null>(null);
  const [jobs, setJobs] = useState<AdminReportJobSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [reportType, setReportType] = useState<AdminReportTypeId>('executive');
  const [format, setFormat] = useState<AdminReportFormat>('pdf');
  const [preset, setPreset] = useState<AdminPeriodPreset>('7d');
  const [confirmed, setConfirmed] = useState(false);
  const [search, setSearch] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [c, j] = await Promise.all([api.adminReportsCapabilities(), api.adminReportsListJobs()]);
      setCaps(c.capabilities);
      setJobs(j.jobs);
    } catch (e) {
      onNotify?.(e instanceof Error ? e.message : 'تعذر تحميل التقارير');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const filtered = jobs.filter((job) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return job.titleAr.includes(search) || job.titleEn.toLowerCase().includes(q) || job.reportType.includes(q);
  });

  async function handleCreate() {
    if (!confirmed) {
      onNotify?.(isEn ? 'Confirm generation before creating a file.' : 'أكّد التوليد قبل إنشاء الملف.');
      return;
    }
    setCreating(true);
    try {
      await api.adminReportsPreviewIntent({
        reportType,
        format,
        locale: isEn ? 'en' : 'ar',
        preset,
      });
      const { job } = await api.adminReportsCreateJob({
        reportType,
        format,
        locale: isEn ? 'en' : 'ar',
        preset,
        confirmed: true,
      });
      onNotify?.(isEn ? `Report ready: ${job.id.slice(0, 8)}` : `التقرير جاهز: ${job.id.slice(0, 8)}`);
      setConfirmed(false);
      await refresh();
    } catch (e) {
      onNotify?.(e instanceof Error ? e.message : 'فشل إنشاء التقرير');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.adminReportsDeleteJob(id);
      await refresh();
    } catch (e) {
      onNotify?.(e instanceof Error ? e.message : 'تعذر الحذف');
    }
  }

  function download(id: string, fmt: AdminReportFormat) {
    const url = api.adminReportsDownloadUrl(id, fmt);
    const token = getCsrfToken();
    const a = document.createElement('a');
    a.href = token ? `${url}&_csrf=${encodeURIComponent(token)}` : url;
    a.rel = 'noopener';
    a.click();
  }

  const t = (ar: string, en: string) => (isEn ? en : ar);

  return (
    <div className="space-y-5" data-testid="admin-intelligent-reports-center">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#4E3B29]">
            {t('مركز التقارير الذكية', 'Intelligent Reports Center')}
          </h2>
          <p className="text-sm text-neutral-600">
            {t('تصدير PDF / Excel / CSV من لقطة تحليلات ثابتة — بلا جدولة (006E).', 'Export PDF/Excel/CSV from a fixed analytics snapshot — no scheduling (006E).')}
          </p>
        </div>
        {onOpenAiCommand && (
          <button
            type="button"
            className="text-sm text-[#C79A54] underline"
            onClick={onOpenAiCommand}
            data-testid="admin-reports-link-ai-command"
          >
            {t('مركز الذكاء الإداري', 'Admin AI command center')}
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[#E8DFD0] bg-white p-4 shadow-sm grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">
          <span className="block mb-1">{t('نوع التقرير', 'Report type')}</span>
          <select
            className="w-full border rounded-lg px-2 py-2"
            value={reportType}
            onChange={(e) => setReportType(e.target.value as AdminReportTypeId)}
            data-testid="admin-reports-type"
          >
            {(caps?.reportTypes || []).map((rt) => (
              <option key={rt.id} value={rt.id}>
                {isEn ? rt.titleEn : rt.titleAr}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="block mb-1">{t('الصيغة', 'Format')}</span>
          <select
            className="w-full border rounded-lg px-2 py-2"
            value={format}
            onChange={(e) => setFormat(e.target.value as AdminReportFormat)}
            data-testid="admin-reports-format"
          >
            <option value="pdf">PDF</option>
            <option value="xlsx">Excel</option>
            <option value="csv">CSV</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="block mb-1">{t('الفترة', 'Period')}</span>
          <select
            className="w-full border rounded-lg px-2 py-2"
            value={preset}
            onChange={(e) => setPreset(e.target.value as AdminPeriodPreset)}
            data-testid="admin-reports-period"
          >
            {PERIODS.map((p) => (
              <option key={p.id} value={p.id}>
                {isEn ? p.en : p.ar}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col justify-end gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              data-testid="admin-reports-confirm"
            />
            {t('أؤكد توليد الملف', 'I confirm file generation')}
          </label>
          <button
            type="button"
            disabled={creating}
            onClick={() => void handleCreate()}
            className="rounded-lg bg-[#4E3B29] text-white px-4 py-2 text-sm disabled:opacity-50"
            data-testid="admin-reports-create"
          >
            {creating ? <Loader2 className="inline w-4 h-4 animate-spin" /> : t('إنشاء تقرير', 'Create report')}
          </button>
        </div>
      </div>

      <div className="flex gap-2 items-center">
        <FileText className="w-4 h-4 text-[#C79A54]" />
        <input
          className="flex-1 border rounded-lg px-3 py-2 text-sm"
          placeholder={t('بحث في الأرشيف…', 'Search archive…')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="admin-reports-search"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-[#C79A54]" />
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="min-w-full text-sm">
            <thead className="bg-[#F7F2EA] text-[#4E3B29]">
              <tr>
                <th className="p-2 text-start">{t('التقرير', 'Report')}</th>
                <th className="p-2">{t('الصيغة', 'Format')}</th>
                <th className="p-2">{t('الحالة', 'Status')}</th>
                <th className="p-2">{t('إجراءات', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((job) => (
                <tr key={job.id} className="border-t" data-testid={`admin-report-row-${job.id.slice(0, 8)}`}>
                  <td className="p-2">
                    <div className="font-medium">{isEn ? job.titleEn : job.titleAr}</div>
                    <div className="text-xs text-neutral-500">{job.id.slice(0, 12)}…</div>
                  </td>
                  <td className="p-2 text-center uppercase">{job.format}</td>
                  <td className="p-2 text-center" data-testid="admin-reports-job-status">
                    {job.status}
                  </td>
                  <td className="p-2 flex gap-2 justify-center">
                    {job.status === 'ready' && (
                      <button
                        type="button"
                        className="p-1 rounded border"
                        onClick={() => download(job.id, job.format)}
                        data-testid="admin-reports-download"
                        aria-label={t('تنزيل', 'Download')}
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      className="p-1 rounded border text-red-700"
                      onClick={() => void handleDelete(job.id)}
                      data-testid="admin-reports-delete"
                      aria-label={t('حذف', 'Delete')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-neutral-500">
                    {t('لا توجد تقارير بعد.', 'No reports yet.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}