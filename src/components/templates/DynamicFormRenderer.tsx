import { useState } from 'react';
import { clsx } from 'clsx';
import { Bold, Italic, List, Upload, PenLine } from 'lucide-react';
import type { TemplateField, FieldValue } from '../../types';
import {
  FIELD_IDS,
  isFollowUpRequired,
  getNextAppointmentFieldId,
} from '../../data/defaultTemplates';
import { formatDate, formatDateTime } from '../../utils/dateFormat';
import { FloatingInput } from '../ui/FloatingInput';
import { FloatingSelect } from '../ui/FloatingSelect';

interface DynamicFormRendererProps {
  fields: TemplateField[];
  values: Record<string, FieldValue>;
  onChange: (fieldId: string, value: FieldValue) => void;
  errors?: Record<string, string>;
  readOnly?: boolean;
  largeNotes?: boolean;
  compact?: boolean;
}

const COMPACT_PAIR_TYPES = new Set(['text', 'textarea', 'number']);

export function DynamicFormRenderer({
  fields,
  values,
  onChange,
  errors = {},
  readOnly = false,
  largeNotes = false,
  compact = false,
}: DynamicFormRendererProps) {
  const sorted = [...fields].sort((a, b) => a.order - b.order);
  const followUpRequired = isFollowUpRequired(fields, values);
  const nextDateFieldId = getNextAppointmentFieldId(fields);

  const visibleFields = sorted.filter((field) => {
    if (field.id === nextDateFieldId && !followUpRequired) return false;
    return true;
  });

  if (compact) {
    const rows = groupFieldsForCompact(visibleFields, nextDateFieldId);

    return (
      <div className="space-y-3">
        {rows.map((row, index) => {
          if (Array.isArray(row)) {
            return (
              <div key={`row-${index}`} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {row.map((field) => (
                  <FieldRenderer
                    key={field.id}
                    field={field}
                    value={values[field.id]}
                    onChange={(v) => onChange(field.id, v)}
                    error={errors[field.id]}
                    readOnly={readOnly}
                    compact
                  />
                ))}
              </div>
            );
          }

          return (
            <FieldRenderer
              key={row.id}
              field={row}
              value={values[row.id]}
              onChange={(v) => onChange(row.id, v)}
              error={errors[row.id]}
              readOnly={readOnly}
              compact
            />
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {visibleFields.map((field) => (
        <FieldRenderer
          key={field.id}
          field={field}
          value={values[field.id]}
          onChange={(v) => onChange(field.id, v)}
          error={errors[field.id]}
          readOnly={readOnly}
          largeNotes={largeNotes}
        />
      ))}
    </div>
  );
}

function groupFieldsForCompact(
  fields: TemplateField[],
  nextDateFieldId?: string
): Array<TemplateField | TemplateField[]> {
  const rows: Array<TemplateField | TemplateField[]> = [];
  let pairBuffer: TemplateField[] = [];

  const flushPair = () => {
    if (pairBuffer.length === 0) return;
    rows.push(pairBuffer.length === 1 ? pairBuffer[0] : [...pairBuffer]);
    pairBuffer = [];
  };

  for (const field of fields) {
    const isFullWidth =
      !COMPACT_PAIR_TYPES.has(field.type) ||
      field.id === FIELD_IDS.FOLLOW_UP_REQUIRED ||
      field.id === nextDateFieldId;

    if (isFullWidth) {
      flushPair();
      rows.push(field);
      continue;
    }

    pairBuffer.push(field);
    if (pairBuffer.length === 2) {
      flushPair();
    }
  }

  flushPair();
  return rows;
}

function FieldRenderer({
  field,
  value,
  onChange,
  error,
  readOnly,
  largeNotes,
  compact,
}: {
  field: TemplateField;
  value: FieldValue | undefined;
  onChange: (v: FieldValue) => void;
  error?: string;
  readOnly?: boolean;
  largeNotes?: boolean;
  compact?: boolean;
}) {
  const label = (
    <label className="text-sm font-medium text-text-primary mb-2 block">
      {field.label}
      {field.required && <span className="text-red-400 ml-1">*</span>}
    </label>
  );

  if (readOnly) {
    const display =
      field.type === 'date'
        ? formatDate(String(value ?? ''))
        : formatValue(value);
    return (
      <div className={clsx('glass rounded-2xl px-4 py-3', compact && 'rounded-xl px-3 py-2')}>
        {label}
        <p className={`text-sm text-text-secondary ${field.type === 'date' ? 'date-text tabular-nums whitespace-nowrap' : ''}`}>
          {display}
        </p>
      </div>
    );
  }

  switch (field.type) {
    case 'text':
      if (compact) {
        return (
          <CompactInput
            label={field.label}
            name={field.id}
            value={String(value ?? '')}
            onChange={onChange}
            error={error}
            required={field.required}
            placeholder={field.placeholder}
          />
        );
      }
      return (
        <FloatingInput
          label={field.label}
          name={field.id}
          value={String(value ?? '')}
          onChange={(v) => onChange(v)}
          error={error}
          required={field.required}
          placeholder={field.placeholder}
        />
      );

    case 'number':
      if (compact) {
        return (
          <CompactInput
            label={field.label}
            name={field.id}
            type="number"
            value={String(value ?? '')}
            onChange={(v) => onChange(v ? Number(v) : '')}
            error={error}
            required={field.required}
            placeholder={field.placeholder}
          />
        );
      }
      return (
        <FloatingInput
          label={field.label}
          name={field.id}
          type="number"
          value={String(value ?? '')}
          onChange={(v) => onChange(v ? Number(v) : '')}
          error={error}
          required={field.required}
        />
      );

    case 'date':
      if (compact) {
        return (
          <CompactInput
            label={field.label}
            name={field.id}
            type="date"
            value={String(value ?? '')}
            onChange={onChange}
            error={error}
            required={field.required}
          />
        );
      }
      return (
        <FloatingInput
          label={field.label}
          name={field.id}
          type="date"
          value={String(value ?? '')}
          onChange={onChange}
          error={error}
          required={field.required}
        />
      );

    case 'textarea':
      if (compact) {
        return (
          <CompactInput
            label={field.label}
            name={field.id}
            value={String(value ?? '')}
            onChange={onChange}
            error={error}
            required={field.required}
            placeholder={field.placeholder}
          />
        );
      }
      return (
        <div>
          {label}
          <textarea
            value={String(value ?? '')}
            onChange={(e) => onChange(e.target.value)}
            rows={largeNotes ? 5 : 4}
            placeholder={field.placeholder}
            className={clsx(
              'glass-input w-full rounded-2xl px-4 py-3 text-sm resize-none',
              largeNotes && 'min-h-[120px]',
              error && 'border-red-400/60'
            )}
          />
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
      );

    case 'richtext':
      return (
        <div>
          {label}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex gap-1 px-3 py-2 border-b border-white/20">
              {[Bold, Italic, List].map((Icon, i) => (
                <button
                  key={i}
                  type="button"
                  className="p-1.5 rounded-lg hover:bg-white/15 text-text-secondary"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
            <textarea
              value={String(value ?? '')}
              onChange={(e) => onChange(e.target.value)}
              rows={compact ? 2 : 4}
              placeholder={field.placeholder}
              className="w-full bg-transparent px-4 py-3 text-sm resize-none focus:outline-none"
            />
          </div>
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
      );

    case 'dropdown':
      if (compact) {
        return (
          <div>
            {label}
            <select
              value={String(value ?? '')}
              onChange={(e) => onChange(e.target.value)}
              className={clsx(
                'glass-input h-10 w-full rounded-xl px-3 text-sm',
                error && 'border-red-400/60'
              )}
            >
              <option value="">Select...</option>
              {(field.options ?? []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
          </div>
        );
      }
      return (
        <FloatingSelect
          label={field.label}
          name={field.id}
          value={String(value ?? '')}
          onChange={onChange}
          options={(field.options ?? []).map((o) => ({ value: o, label: o }))}
          error={error}
          required={field.required}
        />
      );

    case 'multiselect':
      return (
        <MultiSelectField
          field={field}
          value={(value as string[]) ?? []}
          onChange={onChange}
          error={error}
          compact={compact}
        />
      );

    case 'checkbox':
      return (
        <label
          className={clsx(
            'flex items-center gap-3 glass rounded-2xl px-4 py-3 cursor-pointer',
            compact && 'rounded-xl px-3 py-2'
          )}
        >
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded accent-[#00C853]"
          />
          <span className="text-sm text-text-primary">
            {field.label}
            {field.required && <span className="text-red-400 ml-1">*</span>}
          </span>
        </label>
      );

    case 'radio':
      return (
        <div>
          <label
            className={clsx(
              'font-medium text-text-primary block',
              compact ? 'text-xs mb-1.5' : 'text-sm mb-2'
            )}
          >
            {field.label}
            {field.required && <span className="text-red-400 ml-1">*</span>}
          </label>
          <div className={clsx('flex flex-wrap gap-3', compact && 'gap-4')}>
            {(field.options ?? []).map((opt) => (
              <label
                key={opt}
                className={clsx(
                  'flex items-center gap-2 cursor-pointer transition-colors',
                  !compact && 'glass rounded-xl px-4 py-2',
                  compact && value === opt && 'text-[#2196F3]',
                  !compact && value === opt && 'ring-2 ring-[#2196F3]/50 bg-white/20'
                )}
              >
                <input
                  type="radio"
                  name={field.id}
                  checked={value === opt}
                  onChange={() => onChange(opt)}
                  className="h-4 w-4 accent-[#2196F3]"
                />
                <span className={clsx('text-sm', compact && 'text-text-primary')}>{opt}</span>
              </label>
            ))}
          </div>
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
      );

    case 'file':
      return (
        <div>
          {label}
          <label
            className={clsx(
              'flex flex-col items-center justify-center glass rounded-2xl px-4 cursor-pointer hover:bg-white/15 transition-colors border-2 border-dashed border-white/25',
              compact ? 'py-4' : 'py-8'
            )}
          >
            <Upload className={clsx('text-primary-blue mb-2', compact ? 'h-5 w-5' : 'h-8 w-8')} />
            <span className="text-sm text-text-secondary">
              {value ? String(value) : 'Click to upload file'}
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => onChange(e.target.files?.[0]?.name ?? '')}
            />
          </label>
          {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
      );

    case 'signature':
      return (
        <SignatureField
          field={field}
          value={String(value ?? '')}
          onChange={onChange}
          error={error}
          compact={compact}
        />
      );

    default:
      return null;
  }
}

function CompactInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: FieldValue) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-xs font-medium text-text-primary mb-1 block">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className={clsx(
          'glass-input h-10 w-full rounded-xl px-3 text-sm text-text-primary',
          error && 'border-red-400/60'
        )}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function MultiSelectField({
  field,
  value,
  onChange,
  error,
  compact,
}: {
  field: TemplateField;
  value: string[];
  onChange: (v: FieldValue) => void;
  error?: string;
  compact?: boolean;
}) {
  const toggle = (opt: string) => {
    if (value.includes(opt)) {
      onChange(value.filter((v) => v !== opt));
    } else {
      onChange([...value, opt]);
    }
  };

  return (
    <div>
      <label
        className={clsx(
          'font-medium text-text-primary block',
          compact ? 'text-xs mb-1.5' : 'text-sm mb-2'
        )}
      >
        {field.label}
        {field.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <div className="flex flex-wrap gap-2">
        {(field.options ?? []).map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => toggle(opt)}
            className={clsx(
              'rounded-xl text-sm transition-all',
              compact ? 'px-2.5 py-1' : 'px-3 py-1.5',
              value.includes(opt)
                ? 'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white'
                : 'glass hover:bg-white/15'
            )}
          >
            {opt}
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function SignatureField({
  field,
  value,
  onChange,
  error,
  compact,
}: {
  field: TemplateField;
  value: string;
  onChange: (v: FieldValue) => void;
  error?: string;
  compact?: boolean;
}) {
  const [drawing, setDrawing] = useState(false);

  return (
    <div>
      <label
        className={clsx(
          'font-medium text-text-primary block',
          compact ? 'text-xs mb-1.5' : 'text-sm mb-2'
        )}
      >
        {field.label}
        {field.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <div
        className={clsx(
          'glass rounded-2xl flex items-center justify-center cursor-crosshair',
          compact ? 'h-20 rounded-xl' : 'h-32',
          drawing && 'ring-2 ring-[#00C853]/50'
        )}
        onClick={() => {
          setDrawing(true);
          if (!value) onChange(`Signed digitally — ${formatDateTime(new Date().toISOString())}`);
        }}
      >
        {value ? (
          <div className="text-center">
            <PenLine className="h-6 w-6 text-primary-green mx-auto mb-1" />
            <p className="text-xs text-text-secondary">{value}</p>
          </div>
        ) : (
          <p className="text-sm text-text-secondary">Click to sign</p>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

function formatValue(value: FieldValue | undefined): string {
  if (value === undefined || value === '') return '—';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export function validateDynamicForm(
  fields: TemplateField[],
  values: Record<string, FieldValue>
): Record<string, string> {
  const errors: Record<string, string> = {};
  fields.forEach((field) => {
    if (!field.required) return;
    const val = values[field.id];
    if (val === undefined || val === '' || val === false) {
      errors[field.id] = `${field.label} is required`;
    }
    if (field.type === 'multiselect' && Array.isArray(val) && val.length === 0) {
      errors[field.id] = `Select at least one ${field.label.toLowerCase()}`;
    }
  });

  if (isFollowUpRequired(fields, values)) {
    const nextDateId = getNextAppointmentFieldId(fields);
    if (nextDateId && !values[nextDateId]) {
      errors[nextDateId] = 'Next Appointment Date is required when follow-up is needed';
    }
  }

  return errors;
}
