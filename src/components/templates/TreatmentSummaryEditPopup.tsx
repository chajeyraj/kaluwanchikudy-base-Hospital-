import { useState, useEffect, useRef } from 'react';
import { Stethoscope, Save, CheckCircle, X } from 'lucide-react';
import type { DynamicTreatmentSummary, FieldValue } from '../../types';
import { useTemplates } from '../../context/TemplateContext';
import { useClinic } from '../../context/ClinicContext';
import { useAudit } from '../../context/AuditContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  DynamicFormRenderer,
  validateDynamicForm,
} from './DynamicFormRenderer';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { formatDate, formatDateTime } from '../../data/mockData';
import { DEFAULT_TEMPLATES } from '../../data/defaultTemplates';

interface TreatmentSummaryEditPopupProps {
  summary: DynamicTreatmentSummary;
  onClose: () => void;
  onSaved?: () => void;
}

export function TreatmentSummaryEditPopup({
  summary,
  onClose,
  onSaved,
}: TreatmentSummaryEditPopupProps) {
  const { getTemplateById } = useTemplates();
  const { updateTreatmentSummary } = useClinic();
  const { logAction } = useAudit();
  const { getActorName } = useAuth();
  const { showToast } = useToast();

  const template =
    getTemplateById(summary.templateId) ??
    DEFAULT_TEMPLATES.find((t) => t.id === summary.templateId) ??
    DEFAULT_TEMPLATES[0];

  const [fieldValues, setFieldValues] = useState<Record<string, FieldValue>>(summary.fieldValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setFieldValues(summary.fieldValues);
  }, [summary]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const first = formRef.current?.querySelector<HTMLInputElement>(
        'input:not([type="radio"]):not([type="checkbox"])'
      );
      first?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [summary.id]);

  const handleFieldChange = (fieldId: string, value: FieldValue) => {
    setFieldValues((prev) => ({ ...prev, [fieldId]: value }));
    setErrors((prev) => ({ ...prev, [fieldId]: '' }));
  };

  const handleSave = () => {
    if (!template || saving) return;
    const validationErrors = validateDynamicForm(template.fields, fieldValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    const nurseName = getActorName();
    const updated = updateTreatmentSummary(summary.id, {
      fieldValues,
      modifiedBy: nurseName,
    });

    if (!updated) {
      setSaving(false);
      showToast('Failed to update treatment summary', 'error');
      return;
    }

    logAction({
      actionType: 'treatment_summary_update',
      nurseName,
      patientId: summary.patientId,
      patientName: summary.patientName,
      phlNo: summary.phlNo,
      description: `${nurseName} updated treatment summary for PHN ${summary.phlNo}`,
      metadata: { summaryId: summary.id, visitId: summary.visitId },
    });

    setSaving(false);
    setSaved(true);
    showToast('Treatment Summary Updated');
    window.setTimeout(() => {
      onSaved?.();
      onClose();
    }, 280);
  };

  return (
    <Modal
      size="xl"
      zIndex={60}
      closeOnBackdrop={false}
      scrollable
      onClose={onClose}
      panelClassName="shadow-blue-500/10 gradient-border p-5 sm:p-6"
    >
          <form
            ref={formRef}
            onSubmit={(e) => {
              e.preventDefault();
              handleSave();
            }}
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2196F3] to-[#4B7BEC] shadow-lg">
                  <Stethoscope className="h-4 w-4 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-text-primary">Edit Treatment Summary</h2>
                  <p className="text-xs text-text-secondary truncate">
                    PHN {summary.phlNo} · {summary.patientName}
                  </p>
                  <p className="text-[10px] text-text-secondary mt-0.5">
                    Original: {formatDate(summary.createdAt.split('T')[0])} · {summary.nurseName}
                    {summary.updatedAt && ` · Last edited ${formatDateTime(summary.updatedAt)}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg glass hover:bg-white/20 text-text-secondary hover:text-text-primary transition-colors"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[50vh] overflow-y-auto pr-1">
              <DynamicFormRenderer
                fields={template.fields}
                values={fieldValues}
                onChange={handleFieldChange}
                errors={errors}
                compact
              />
            </div>

            <div className="flex justify-end gap-2.5 mt-4 pt-3 border-t border-white/20">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" loading={saving} disabled={saved}>
                {saved ? (
                  <>
                    <CheckCircle className="h-4 w-4" /> Updated!
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" /> Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
    </Modal>
  );
}
