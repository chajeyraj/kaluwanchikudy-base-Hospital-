import { useState, useEffect, useCallback, useRef } from 'react';
import { Stethoscope, Save, CheckCircle, X } from 'lucide-react';
import type { Appointment, FieldValue } from '../../types';
import { useTemplates } from '../../context/TemplateContext';
import { useClinic } from '../../context/ClinicContext';
import { useAudit } from '../../context/AuditContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  DynamicFormRenderer,
  validateDynamicForm,
} from './DynamicFormRenderer';
import { TreatmentHistoryList } from '../patient/TreatmentHistoryList';
import { Button } from '../ui/Button';
import { ConfirmModal, Modal } from '../ui/Modal';
import { formatDate } from '../../data/mockData';
import { getPhn } from '../../utils/patientId';
import {
  isFollowUpRequired,
  getNextAppointmentFieldId,
} from '../../data/defaultTemplates';

interface TreatmentSummaryPopupProps {
  appointment: Appointment;
  onClose: () => void;
  onSaved: () => void;
}

function draftKey(appointmentId: string) {
  return `hcams_treatment_draft_${appointmentId}`;
}

export function TreatmentSummaryPopup({
  appointment,
  onClose,
  onSaved,
}: TreatmentSummaryPopupProps) {
  const { getActiveTemplate } = useTemplates();
  const { saveTreatmentSummary, scheduleFollowUp, completeVisit, getSummariesByPhl, getPatientById } =
    useClinic();
  const { logAction } = useAudit();
  const { getActorName } = useAuth();
  const { showToast } = useToast();

  const template = getActiveTemplate();
  const patient = getPatientById(appointment.patientId);
  const previousSummaries = patient ? getSummariesByPhl(getPhn(patient)) : [];

  const [fieldValues, setFieldValues] = useState<Record<string, FieldValue>>(() => {
    try {
      const stored = localStorage.getItem(draftKey(appointment.id));
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [showHistory, setShowHistory] = useState(previousSummaries.length > 0);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);

  const hasDraft = Object.keys(fieldValues).some(
    (k) => fieldValues[k] !== '' && fieldValues[k] !== undefined
  );

  const persistDraft = useCallback(
    (values: Record<string, FieldValue>) => {
      localStorage.setItem(draftKey(appointment.id), JSON.stringify(values));
      setDraftSaved(true);
      setTimeout(() => setDraftSaved(false), 2000);
    },
    [appointment.id]
  );

  useEffect(() => {
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(() => {
      if (Object.keys(fieldValues).length > 0) persistDraft(fieldValues);
    }, 800);
    return () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
    };
  }, [fieldValues, persistDraft]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const first = formRef.current?.querySelector<HTMLInputElement>(
        'input:not([type="radio"]):not([type="checkbox"])'
      );
      first?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [template]);

  const handleFieldChange = (fieldId: string, value: FieldValue) => {
    setFieldValues((prev) => ({ ...prev, [fieldId]: value }));
    setErrors((prev) => ({ ...prev, [fieldId]: '' }));
  };

  const requestClose = () => {
    if (hasDraft || Object.keys(fieldValues).length > 0) {
      setShowCloseConfirm(true);
    } else {
      onClose();
    }
  };

  const handleCloseWithoutSaving = () => {
    if (hasDraft) persistDraft(fieldValues);
    setShowCloseConfirm(false);
    onClose();
  };

  const handleSave = () => {
    if (!template || !patient || saving) return;
    const validationErrors = validateDynamicForm(template.fields, fieldValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    const nurseName = getActorName();

    const summary = saveTreatmentSummary({
      patientId: patient.id,
      patientName: patient.name,
      phlNo: getPhn(patient),
      appointmentId: appointment.id,
      templateId: template.id,
      templateVersion: template.version,
      templateName: template.name,
      fieldValues,
      createdBy: nurseName,
      nurseName,
    });

    logAction({
      actionType: 'treatment_summary',
      nurseName,
      patientId: patient.id,
      patientName: patient.name,
      phlNo: getPhn(patient),
      description: `${nurseName} submitted treatment summary for PHN ${getPhn(patient)}`,
      metadata: { summaryId: summary.id, visitId: summary.visitId },
    });

    if (isFollowUpRequired(template.fields, fieldValues)) {
      const nextDateId = getNextAppointmentFieldId(template.fields);
      const nextDate = nextDateId ? String(fieldValues[nextDateId] ?? '') : '';
      if (nextDate) {
        scheduleFollowUp({
          patientId: patient.id,
          appointmentId: appointment.id,
          nextDate,
          nextSession: appointment.session,
          nextTime: appointment.time,
          notes: 'From treatment summary',
        });
        logAction({
          actionType: 'follow_up',
          nurseName,
          patientId: patient.id,
          patientName: patient.name,
          phlNo: getPhn(patient),
          description: `Follow-up scheduled for PHN ${getPhn(patient)} on ${formatDate(nextDate)}`,
        });
      }
    }

    completeVisit(appointment.id);
    localStorage.removeItem(draftKey(appointment.id));

    logAction({
      actionType: 'visit_completed',
      nurseName,
      patientId: patient.id,
      patientName: patient.name,
      phlNo: getPhn(patient),
      description: `Visit completed for PHN ${getPhn(patient)}`,
    });

    setSaving(false);
    setSaved(true);
    showToast('Treatment Summary Added');
    window.setTimeout(() => {
      onSaved();
      onClose();
    }, 280);
  };

  if (!template) {
    return (
      <Modal size="md" onClose={onClose} title="Treatment Summary">
        <p className="modal-body text-center py-4">
          No active treatment template. Ask an admin to activate one in Template Builder.
        </p>
        <Button className="w-full mt-4" variant="secondary" onClick={onClose}>
          Close
        </Button>
      </Modal>
    );
  }

  return (
    <>
      <Modal
        size="xl"
        zIndex={60}
        closeOnBackdrop={false}
        scrollable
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C853] to-[#2196F3] shadow-lg">
              <Stethoscope className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-text-primary">Treatment Summary</h2>
              <p className="text-xs text-text-secondary truncate">
                PHN {patient ? getPhn(patient) : '—'} · {appointment.patientName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {draftSaved && (
              <span className="text-[10px] text-primary-green glass rounded-full px-2 py-0.5 hidden sm:inline">
                Draft saved
              </span>
            )}
            <button
              type="button"
              onClick={requestClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg glass hover:bg-white/20 text-text-secondary hover:text-text-primary transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {previousSummaries.length > 0 && (
          <div className="mb-3">
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="text-xs font-medium text-[#2196F3] hover:underline mb-1.5"
            >
              {showHistory ? 'Hide' : 'View'} Previous Treatment Summaries ({previousSummaries.length})
            </button>
            {showHistory && (
              <div className="max-h-32 overflow-y-auto glass rounded-xl p-2.5 mb-1">
                <TreatmentHistoryList summaries={previousSummaries} compact enableEdit={false} />
              </div>
            )}
          </div>
        )}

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
          <Button type="button" variant="secondary" onClick={requestClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={saved}>
            {saved ? (
              <>
                <CheckCircle className="h-4 w-4" /> Saved!
              </>
            ) : (
              <>
                <Save className="h-4 w-4" /> Save Summary
              </>
            )}
          </Button>
        </div>
        <p className="text-[10px] text-right text-text-secondary mt-1.5">
          Draft auto-saves · Press Enter to save
        </p>
        </form>
      </Modal>

      <ConfirmModal
        open={showCloseConfirm}
        onClose={handleCloseWithoutSaving}
        onConfirm={() => setShowCloseConfirm(false)}
        title="Close without saving?"
        confirmLabel="Continue Editing"
        cancelLabel="Close Without Saving"
        message="Are you sure you want to close without saving? Your draft will be kept and restored when you reopen."
      />
    </>
  );
}

export function TreatmentSummaryPopupWrapper({
  appointment,
  onClose,
  onSaved,
}: TreatmentSummaryPopupProps) {
  if (!appointment) return null;

  return (
    <TreatmentSummaryPopup
      key={appointment.id}
      appointment={appointment}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}
