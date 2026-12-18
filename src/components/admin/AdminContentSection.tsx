import { useState } from 'react';
import { HelpCircle, Pencil, Plus, Trash2 } from 'lucide-react';
import type { FAQ } from '../../types/marketplace';
import { api } from '../../lib/api';
import { Modal } from '../Modal';

interface AdminContentSectionProps {
  faqs: FAQ[];
  onRefreshData?: () => Promise<void>;
  onNotify?: (message: string) => void;
}

export function AdminContentSection({
  faqs,
  onRefreshData,
  onNotify,
}: AdminContentSectionProps) {
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editFaqTarget, setEditFaqTarget] = useState<FAQ | null>(null);
  const [deleteFaqTarget, setDeleteFaqTarget] = useState<FAQ | null>(null);
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');
  const [faqBusy, setFaqBusy] = useState(false);
  const [faqError, setFaqError] = useState('');

  const openCreateFaq = () => {
    setEditFaqTarget(null);
    setFaqQuestion('');
    setFaqAnswer('');
    setFaqError('');
    setFaqModalOpen(true);
  };

  const openEditFaq = (faq: FAQ) => {
    setEditFaqTarget(faq);
    setFaqQuestion(faq.question);
    setFaqAnswer(faq.answer);
    setFaqError('');
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (faqBusy) return;
    setFaqBusy(true);
    setFaqError('');
    try {
      const payload = { question: faqQuestion.trim(), answer: faqAnswer.trim() };
      if (editFaqTarget) {
        await api.updateFaq(editFaqTarget.id, payload);
        onNotify?.('تم تحديث السؤال الشائع');
      } else {
        await api.createFaq(payload);
        onNotify?.('تمت إضافة السؤال الشائع الجديد');
      }
      await onRefreshData?.();
      setFaqModalOpen(false);
    } catch (err: any) {
      setFaqError(err?.message || 'تعذر حفظ السؤال الشائع');
    } finally {
      setFaqBusy(false);
    }
  };

  const handleDeleteFaq = async () => {
    if (!deleteFaqTarget || faqBusy) return;
    setFaqBusy(true);
    try {
      await api.deleteFaq(deleteFaqTarget.id);
      await onRefreshData?.();
      onNotify?.('تم حذف السؤال الشائع');
      setDeleteFaqTarget(null);
    } catch (err: any) {
      onNotify?.(err?.message || 'تعذر حذف السؤال الشائع');
    } finally {
      setFaqBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-ink)]">
          <HelpCircle size={16} className="text-[var(--color-green-ink)]" aria-hidden="true" />
          <span>الأسئلة الشائعة ({faqs.length})</span>
        </div>
        <button
          type="button"
          onClick={openCreateFaq}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--color-green)] hover:bg-[var(--color-green-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Plus size={14} aria-hidden="true" />
          <span>سؤال جديد</span>
        </button>
      </div>

      <div className="bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] divide-y divide-[var(--color-border)]">
        {faqs.length === 0 ? (
          <p className="p-8 text-center text-xs text-[var(--color-muted)]">لا توجد أسئلة شائعة مضافة.</p>
        ) : (
          faqs.map((item) => (
            <div
              key={item.id}
              className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="text-sm font-bold text-[var(--color-ink)]">{item.question}</p>
                <p className="text-xs text-[var(--color-muted)] leading-relaxed">{item.answer}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditFaq(item)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Pencil size={13} aria-hidden="true" />
                  <span>تعديل</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteFaqTarget(item)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 size={13} aria-hidden="true" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal
        open={faqModalOpen}
        onClose={() => setFaqModalOpen(false)}
        title={editFaqTarget ? 'تعديل السؤال الشائع' : 'إضافة سؤال شائع'}
        size="md"
      >
        <form onSubmit={handleSaveFaq} className="space-y-4">
          {faqError && (
            <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {faqError}
            </p>
          )}
          <div>
            <label className="block text-xs font-bold mb-1">نص السؤال</label>
            <input
              type="text"
              value={faqQuestion}
              onChange={(e) => setFaqQuestion(e.target.value)}
              required
              className="w-full h-11 px-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">الإجابة</label>
            <textarea
              rows={4}
              value={faqAnswer}
              onChange={(e) => setFaqAnswer(e.target.value)}
              required
              className="w-full p-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFaqModalOpen(false)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={faqBusy}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[var(--color-green)] text-white text-xs font-bold cursor-pointer"
            >
              {faqBusy ? 'جاري الحفظ...' : 'حفظ السؤال'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteFaqTarget)}
        onClose={() => setDeleteFaqTarget(null)}
        title="حذف السؤال الشائع"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--color-muted)]">هل أنت متأكد من حذف هذا السؤال؟</p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteFaqTarget(null)}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--color-border)] text-xs font-semibold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              disabled={faqBusy}
              onClick={handleDeleteFaq}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              حذف
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}