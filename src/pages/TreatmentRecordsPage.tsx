import { useState, useMemo } from 'react';
import { FileText, Search, Pencil } from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { FloatingInput } from '../components/ui/FloatingInput';
import { FloatingSelect } from '../components/ui/FloatingSelect';
import { Button } from '../components/ui/Button';
import { DynamicFormRenderer } from '../components/templates/DynamicFormRenderer';
import { TreatmentSummaryEditPopup } from '../components/templates/TreatmentSummaryEditPopup';
import { useClinic } from '../context/ClinicContext';
import { useTemplates } from '../context/TemplateContext';
import type { DynamicTreatmentSummary, TreatmentTemplate } from '../types';
import { formatDate, formatDateTime, DATE_DISPLAY_CLASS } from '../data/mockData';

export function TreatmentRecordsPage() {
  const { treatmentSummaries } = useClinic();
  const { getTemplateById } = useTemplates();
  const [searchPatient, setSearchPatient] = useState('');
  const [filterNurse, setFilterNurse] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingSummary, setEditingSummary] = useState<DynamicTreatmentSummary | null>(null);

  const nurseNames = useMemo(
    () => [...new Set(treatmentSummaries.map((s) => s.nurseName))],
    [treatmentSummaries]
  );

  const filtered = useMemo(() => {
    const q = searchPatient.trim().toLowerCase();
    return treatmentSummaries.filter((s) => {
      if (
        q &&
        !s.phlNo.toLowerCase().includes(q) &&
        !s.patientName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (filterNurse && s.nurseName !== filterNurse) return false;
      if (filterDate && !s.createdAt.startsWith(filterDate)) return false;
      return true;
    });
  }, [treatmentSummaries, searchPatient, filterNurse, filterDate]);

  return (
    <PageTransition>
      <GlassCard className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853] to-[#2196F3]">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-text-primary">
              Submitted Treatment Summaries
            </h3>
            <p className="text-sm text-text-secondary">
              Search, view, and edit nurse-submitted treatment records
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative sm:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary z-10" />
            <FloatingInput
              label="PHN Number (Primary)"
              name="phl"
              value={searchPatient}
              onChange={setSearchPatient}
              placeholder="PHN-2024-001..."
            />
          </div>
          <FloatingSelect
            label="Nurse"
            name="nurse"
            value={filterNurse}
            onChange={setFilterNurse}
            options={[
              { value: '', label: 'All Nurses' },
              ...nurseNames.map((n) => ({ value: n, label: n })),
            ]}
          />
          <FloatingInput
            label="Date"
            name="date"
            type="date"
            value={filterDate}
            onChange={setFilterDate}
          />
        </div>
      </GlassCard>

      <div className="space-y-4">
        {filtered.map((summary) => (
          <SummaryCard
            key={summary.id}
            summary={summary}
            expanded={expandedId === summary.id}
            onToggle={() =>
              setExpandedId(expandedId === summary.id ? null : summary.id)
            }
            onEdit={() => setEditingSummary(summary)}
            template={getTemplateById(summary.templateId)}
          />
        ))}
        {filtered.length === 0 && (
          <GlassCard className="text-center py-12">
            <p className="text-text-secondary">No treatment summaries found</p>
          </GlassCard>
        )}
      </div>

      {editingSummary && (
        <TreatmentSummaryEditPopup
          summary={editingSummary}
          onClose={() => setEditingSummary(null)}
          onSaved={() => setEditingSummary(null)}
        />
      )}
    </PageTransition>
  );
}

function SummaryCard({
  summary,
  expanded,
  onToggle,
  onEdit,
  template,
}: {
  summary: DynamicTreatmentSummary;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  template: TreatmentTemplate | undefined;
}) {
  const fields = template?.fields ?? [];

  return (
    <GlassCard hover className="!p-0 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <button
          onClick={onToggle}
          className="flex-1 min-w-0 text-left hover:opacity-90 transition-opacity"
        >
          <p className="font-semibold text-text-primary">{summary.patientName}</p>
          <p className="text-sm text-text-secondary font-mono">
            PHN {summary.phlNo} · {summary.templateName} v{summary.templateVersion} ·{' '}
            {summary.nurseName}
          </p>
          {summary.updatedAt && (
            <p className="text-xs text-text-secondary mt-0.5">
              Last edited <span className={DATE_DISPLAY_CLASS}>{formatDateTime(summary.updatedAt)}</span>
            </p>
          )}
        </button>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className={`text-sm font-medium text-primary-blue ${DATE_DISPLAY_CLASS}`}>
              {formatDate(summary.createdAt.split('T')[0])}
            </p>
            <p className="text-xs text-text-secondary">
              {formatDateTime(summary.createdAt).split(', ')[1] ?? '—'}
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={onEdit}>
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
        </div>
      </div>
      {expanded && (
        <div className="px-6 pb-6 border-t border-white/15 pt-4">
          <DynamicFormRenderer
            fields={fields}
            values={summary.fieldValues}
            onChange={() => {}}
            readOnly
          />
          <div className="flex justify-end mt-4">
            <Button size="sm" variant="secondary" onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" />
              Edit Summary
            </Button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
