import { useState, useMemo } from 'react';
import { Search, Calendar, Pencil } from 'lucide-react';
import type { DynamicTreatmentSummary } from '../../types';
import { getSummaryPreview } from '../../utils/patientSearch';
import { formatDate, formatDateTime, DATE_DISPLAY_CLASS } from '../../data/mockData';
import { DynamicFormRenderer } from '../templates/DynamicFormRenderer';
import { TreatmentSummaryEditPopup } from '../templates/TreatmentSummaryEditPopup';
import { useTemplates } from '../../context/TemplateContext';
import { DEFAULT_TEMPLATES } from '../../data/defaultTemplates';
import { Button } from '../ui/Button';

interface TreatmentHistoryListProps {
  summaries: DynamicTreatmentSummary[];
  compact?: boolean;
  enableEdit?: boolean;
}

export function TreatmentHistoryList({
  summaries,
  compact = false,
  enableEdit = true,
}: TreatmentHistoryListProps) {
  const { getTemplateById } = useTemplates();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingSummary, setEditingSummary] = useState<DynamicTreatmentSummary | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return summaries.filter((s) => {
      if (dateFilter && !s.createdAt.startsWith(dateFilter)) return false;
      if (!q) return true;
      const preview = getSummaryPreview(s);
      return (
        s.phlNo.toLowerCase().includes(q) ||
        s.nurseName.toLowerCase().includes(q) ||
        preview.diagnosis.toLowerCase().includes(q) ||
        preview.medications.toLowerCase().includes(q) ||
        preview.notes.toLowerCase().includes(q) ||
        s.createdAt.includes(q)
      );
    });
  }, [summaries, search, dateFilter]);

  if (summaries.length === 0) {
    return (
      <p className="text-sm text-text-secondary py-4">
        No treatment summaries recorded for this PHN yet.
      </p>
    );
  }

  return (
    <div>
      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by nurse, diagnosis, notes..."
              className="glass-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="glass-input w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
            />
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filtered.length === 0 && (
          <p className="text-sm text-text-secondary py-4">No summaries match your search.</p>
        )}
        {filtered.map((summary) => {
          const preview = getSummaryPreview(summary);
          const template =
            getTemplateById(summary.templateId) ??
            DEFAULT_TEMPLATES.find((t) => t.id === summary.templateId) ??
            DEFAULT_TEMPLATES[0];
          const expanded = expandedId === summary.id;

          return (
            <div key={summary.id} className="glass rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : summary.id)}
                className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-text-primary">{preview.diagnosis}</p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      PHN {summary.phlNo} · Visit <span className={DATE_DISPLAY_CLASS}>{formatDate(summary.createdAt.split('T')[0])}</span> ·{' '}
                      {summary.nurseName}
                    </p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Created {formatDateTime(summary.createdAt)}
                      {summary.updatedAt && ` · Edited ${formatDateTime(summary.updatedAt)}`}
                      {preview.followUpDate && ` · Follow-up ${formatDate(preview.followUpDate)}`}
                    </p>
                  </div>
                  {enableEdit && !compact && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingSummary(summary)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </div>
                  )}
                </div>
                {!expanded && (
                  <p className="text-sm text-text-secondary mt-2 line-clamp-2">
                    Rx: {preview.medications} · Notes: {preview.notes}
                  </p>
                )}
              </button>
              {expanded && (
                <div className="px-4 pb-4 border-t border-white/15 pt-3">
                  <DynamicFormRenderer
                    fields={template.fields}
                    values={summary.fieldValues}
                    onChange={() => {}}
                    readOnly
                  />
                  {enableEdit && !compact && (
                    <div className="flex justify-end mt-3">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditingSummary(summary)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Summary
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {editingSummary && (
        <TreatmentSummaryEditPopup
          summary={editingSummary}
          onClose={() => setEditingSummary(null)}
          onSaved={() => setEditingSummary(null)}
        />
      )}
    </div>
  );
}
