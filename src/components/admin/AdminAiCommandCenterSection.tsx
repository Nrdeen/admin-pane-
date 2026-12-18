import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Sparkles, Trash2 } from 'lucide-react';
import { api } from '../../lib/api';
import type {
  AdminAiConversationSummary,
  AdminAnalyticsSnapshot,
  AdminExecutiveBrief,
  AdminMetricReading,
  AdminPeriodPreset,
  AdminPeriodQuery,
} from '../../types/marketplace';

interface ChatLine {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  isEn?: boolean;
  onNotify?: (msg: string) => void;
  onOpenReports?: () => void;
}

const PERIODS: { id: AdminPeriodPreset; ar: string; en: string }[] = [
  { id: 'today', ar: 'اليوم', en: 'Today' },
  { id: 'yesterday', ar: 'أمس', en: 'Yesterday' },
  { id: '7d', ar: '٧ أيام', en: '7 days' },
  { id: '30d', ar: '٣٠ يوماً', en: '30 days' },
  { id: 'current_month', ar: 'الشهر الحالي', en: 'This month' },
  { id: 'previous_month', ar: 'الشهر السابق', en: 'Last month' },
  { id: 'year', ar: 'السنة', en: 'Year' },
];

function kpiMetrics(snapshot: AdminAnalyticsSnapshot | null, isEn: boolean): AdminMetricReading[] {
  if (!snapshot) return [];
  const want = ['users_total', 'listings_pending', 'reports_open', 'sellers_verified', 'commissions_pending'];
  return want
    .map((id) => snapshot.metrics.find((m) => m.id === id))
    .filter(Boolean) as AdminMetricReading[];
}

function chartRows(snapshot: AdminAnalyticsSnapshot | null, isEn: boolean): { label: string; value: number }[] {
  if (!snapshot) return [];
  const ids = ['listings_published', 'listings_pending', 'listings_rejected', 'listings_sold'];
  return ids.map((id) => {
    const m = snapshot.metrics.find((x) => x.id === id);
    const v = typeof m?.value === 'number' ? m.value : 0;
    return { label: m ? metricLabel(m, isEn) : id, value: v };
  });
}

function metricLabel(m: AdminMetricReading, isEn: boolean) {
  return isEn ? m.labelEn : m.labelAr;
}

function statusColor(status: AdminMetricReading['status']) {
  if (status === 'available' || status === 'zero') return 'text-[#2f6b3c]';
  if (status === 'partial') return 'text-[#8a6420]';
  return 'text-[#8b3a3a]';
}

export function AdminAiCommandCenterSection({ isEn = false, onNotify, onOpenReports }: Props) {
  const [period, setPeriod] = useState<AdminPeriodPreset>('today');
  const [compare, setCompare] = useState(false);
  const periodQuery: AdminPeriodQuery = useMemo(
    () => ({ preset: period, compare: compare ? 'previous_period' : undefined }),
    [period, compare]
  );
  const [snapshot, setSnapshot] = useState<AdminAnalyticsSnapshot | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [lines, setLines] = useState<ChatLine[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [history, setHistory] = useState<AdminAiConversationSummary[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [brief, setBrief] = useState<AdminExecutiveBrief | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const res = await api.adminAiAnalytics(periodQuery);
      setSnapshot(res.snapshot);
    } catch (e: unknown) {
      onNotify?.(e instanceof Error ? e.message : 'تعذر تحميل التحليلات');
    } finally {
      setLoadingAnalytics(false);
    }
  }, [periodQuery, onNotify]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.adminAiListConversations();
      setHistory(res.conversations);
    } catch {
      // non-fatal
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const kpis = useMemo(() => kpiMetrics(snapshot, isEn), [snapshot, isEn]);
  const bars = useMemo(() => {
    const rows = chartRows(snapshot, isEn);
    const max = Math.max(1, ...rows.map((r) => r.value));
    return rows.map((r) => ({ ...r, pct: Math.round((r.value / max) * 100) }));
  }, [snapshot, isEn]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);
    setInput('');
    setLines((prev) => [...prev, { role: 'user', content: text }]);
    try {
      const res = await api.adminAiChat({
        message: text,
        locale: isEn ? 'en' : 'ar',
        conversationId,
        ...periodQuery,
      });
      if (res.conversationId) setConversationId(res.conversationId);
      setLines((prev) => [...prev, { role: 'assistant', content: res.reply }]);
      void loadHistory();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'فشل الطلب';
      onNotify?.(msg);
    } finally {
      setSending(false);
    }
  }, [input, sending, isEn, conversationId, periodQuery, onNotify, loadHistory]);

  const loadBrief = useCallback(async () => {
    setLoadingBrief(true);
    try {
      const res = await api.adminAiBrief(periodQuery);
      setBrief(res.brief);
    } catch (e: unknown) {
      onNotify?.(e instanceof Error ? e.message : 'تعذر إنشاء الملخص');
    } finally {
      setLoadingBrief(false);
    }
  }, [onNotify, periodQuery]);

  const reopenConversation = useCallback(
    async (id: string) => {
      try {
        const res = await api.adminAiGetConversation(id);
        setConversationId(res.conversation.id);
        setLines(res.conversation.messages.map((m) => ({ role: m.role, content: m.content })));
      } catch (e: unknown) {
        onNotify?.(e instanceof Error ? e.message : 'تعذر فتح المحادثة');
      }
    },
    [onNotify]
  );

  const deleteConversation = useCallback(
    async (id: string) => {
      try {
        await api.adminAiDeleteConversation(id);
        if (conversationId === id) {
          setConversationId(null);
          setLines([]);
        }
        void loadHistory();
      } catch (e: unknown) {
        onNotify?.(e instanceof Error ? e.message : 'تعذر الحذف');
      }
    },
    [conversationId, loadHistory, onNotify]
  );

  const startFreshChat = useCallback(() => {
    setConversationId(null);
    setLines([]);
  }, []);

  return (
    <div className="space-y-4" data-testid="admin-ai-command-center">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-[#4a2c1b] dark:text-[#f5efe4] flex items-center gap-2">
          <Sparkles size={20} aria-hidden />
          {isEn ? 'MIRBAH AI Command Center' : 'مركز الذكاء الإداري'}
        </h2>
        {onOpenReports && (
          <button
            type="button"
            className="text-xs font-semibold text-[#c19a4b] underline"
            onClick={onOpenReports}
            data-testid="admin-ai-link-reports-center"
          >
            {isEn ? 'Intelligent Reports Center' : 'مركز التقارير الذكية'}
          </button>
        )}
        <div className="flex flex-wrap items-center gap-2" data-testid="admin-ai-period-selector">
          <label className="flex items-center gap-1 text-xs font-semibold text-[#6b4b2a]" data-testid="admin-ai-compare-toggle">
            <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} />
            {isEn ? 'Compare prev.' : 'قارن السابق'}
          </label>
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                period === p.id
                  ? 'border-[#c19a4b] bg-[#fff6e8] text-[#4a2c1b]'
                  : 'border-[#dccbb0] text-[#6b4b2a]'
              }`}
              data-testid={`admin-ai-period-${p.id}`}
            >
              {isEn ? p.en : p.ar}
            </button>
          ))}
          <button
            type="button"
            disabled={loadingBrief}
            onClick={() => void loadBrief()}
            className="rounded-lg border border-[#c19a4b] px-3 py-1.5 text-sm font-semibold text-[#6b4b2a] hover:bg-[#fffaf3]"
            data-testid="admin-ai-brief-button"
          >
            {loadingBrief ? <Loader2 className="inline animate-spin" size={14} /> : null}{' '}
            {isEn ? 'Executive brief' : 'ملخص تنفيذي'}
          </button>
        </div>
      </div>

      {snapshot && (
        <div className="space-y-3" data-testid="admin-ai-kpi-row">
          <p className="text-xs text-[#7a6548]">
            {isEn ? 'Snapshot' : 'لقطة'}: {snapshot.asOfRiyadh} · {snapshot.periodLabelRiyadh.start} —{' '}
            {snapshot.periodLabelRiyadh.end}
            {snapshot.reconciliation?.compareActive ? (isEn ? ' · compare on' : ' · مقارنة مفعّلة') : null}
            {loadingAnalytics ? <Loader2 className="inline animate-spin ms-2" size={12} /> : null}
            <span className="block text-[10px] opacity-80" data-testid="admin-ai-freshness">
              {isEn ? 'Freshness' : 'حداثة'}: {snapshot.reconciliation?.dataFreshnessIso?.slice(0, 19) ?? snapshot.asOfIso.slice(0, 19)}
            </span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {kpis.map((m) => (
              <div
                key={m.id}
                className="rounded-lg border border-[#eee3d5] bg-white dark:bg-[#18110b] px-3 py-2"
                data-testid={`admin-ai-kpi-${m.id}`}
              >
                <p className="text-[10px] uppercase tracking-wide text-[#8a7560]">{metricLabel(m, isEn)}</p>
                <p className={`text-lg font-bold ${statusColor(m.status)}`}>{m.value ?? '—'}</p>
                <p className="text-[10px] text-[#9a8570]">{m.status}</p>
              </div>
            ))}
          </div>
          <div
            className="rounded-xl border border-[#eee3d5] bg-[#fffdf9] dark:bg-[#14100c] p-3"
            data-testid="admin-ai-listings-chart"
          >
            <p className="text-xs font-semibold mb-2">{isEn ? 'Listings mix' : 'توزيع الإعلانات'}</p>
            <div className="space-y-2">
              {bars.map((b) => (
                <div key={b.label} className="flex items-center gap-2 text-xs">
                  <span className="w-24 shrink-0 truncate">{b.label}</span>
                  <div className="flex-1 h-2 rounded bg-[#efe5d8] overflow-hidden">
                    <div className="h-full bg-[#c19a4b]" style={{ width: `${b.pct}%` }} />
                  </div>
                  <span className="w-8 text-end tabular-nums">{b.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {brief && (
        <div
          className="rounded-xl border border-[#eee3d5] bg-white dark:bg-[#18110b] p-4 text-sm space-y-3 max-h-64 overflow-y-auto"
          data-testid="admin-ai-brief-panel"
        >
          <p className="font-bold">{isEn ? brief.titleEn : brief.titleAr}</p>
          <div className="space-y-2">
            {(brief.sectionsV2?.length ? brief.sectionsV2 : brief.sectionsAr.map((bodyAr, i) => ({
              id: String(i),
              titleAr: '',
              titleEn: '',
              bodyAr,
              bodyEn: brief.sectionsEn[i] || '',
            }))).map((s) => (
              <div key={s.id}>
                <p className="font-semibold text-[#6b4b2a] text-xs">{isEn ? s.titleEn : s.titleAr}</p>
                <p className="text-[#3d2a18] dark:text-[#e8dfd3]">{isEn ? s.bodyEn : s.bodyAr}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[minmax(0,1fr)_200px] gap-3">
        <div className="rounded-xl border border-[#eee3d5] bg-[#fffdf9] dark:bg-[#14100c] min-h-[240px] p-3 space-y-2">
          {lines.length === 0 && (
            <p className="text-xs text-[#9a8570]">{isEn ? 'Ask or reopen a conversation.' : 'اسأل أو أعد فتح محادثة.'}</p>
          )}
          {lines.map((l, i) => (
            <div
              key={`${i}-${l.role}`}
              className={`text-sm rounded-lg px-3 py-2 ${
                l.role === 'user' ? 'bg-[#f5ede3] ms-8' : 'bg-white border border-[#eee3d5] me-8'
              }`}
              data-testid={l.role === 'assistant' ? 'admin-ai-structured-text' : undefined}
            >
              {l.content}
            </div>
          ))}
        </div>

        <aside className="rounded-xl border border-[#eee3d5] bg-white dark:bg-[#18110b] p-2 text-xs" data-testid="admin-ai-history">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold">{isEn ? 'History' : 'السجل'}</span>
            <button type="button" className="text-[#6b4b2a] underline" onClick={startFreshChat} data-testid="admin-ai-new-chat">
              {isEn ? 'New' : 'جديد'}
            </button>
          </div>
          <ul className="space-y-1 max-h-48 overflow-y-auto">
            {history.map((h) => (
              <li key={h.id} className="flex items-start gap-1 group">
                <button
                  type="button"
                  className="flex-1 text-start truncate hover:bg-[#fff6e8] rounded px-1 py-0.5"
                  onClick={() => void reopenConversation(h.id)}
                  data-testid="admin-ai-reopen-conversation"
                >
                  {h.title}
                </button>
                <button
                  type="button"
                  aria-label={isEn ? 'Delete' : 'حذف'}
                  className="opacity-60 hover:opacity-100 p-0.5"
                  onClick={() => void deleteConversation(h.id)}
                >
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 rounded-lg border border-[#dccbb0] px-3 py-2 text-sm"
          placeholder={isEn ? 'Ask about moderation, reports, commissions…' : 'اسأل عن المراجعة، البلاغات، العمولات…'}
          data-testid="admin-ai-input"
        />
        <button
          type="submit"
          disabled={sending}
          className="rounded-lg bg-[#6b4b2a] text-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
          data-testid="admin-ai-send"
        >
          {sending ? <Loader2 className="animate-spin" size={16} /> : isEn ? 'Send' : 'إرسال'}
        </button>
      </form>
    </div>
  );
}