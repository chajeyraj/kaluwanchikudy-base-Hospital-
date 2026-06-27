import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type { TreatmentTemplate, TemplateField, TemplateFieldType } from '../types';
import { DEFAULT_TEMPLATES } from '../data/defaultTemplates';
import { generateId } from '../utils/deviceInfo';

interface TemplateContextType {
  templates: TreatmentTemplate[];
  getActiveTemplate: (clinicName?: string, treatmentType?: string) => TreatmentTemplate | null;
  getTemplateById: (id: string) => TreatmentTemplate | undefined;
  createTemplate: (template: Omit<TreatmentTemplate, 'id' | 'createdAt' | 'updatedAt' | 'version'>) => TreatmentTemplate;
  updateTemplate: (id: string, updates: Partial<TreatmentTemplate>, updatedBy: string) => void;
  archiveTemplate: (id: string, updatedBy: string) => void;
  activateTemplate: (id: string, updatedBy: string) => void;
  deactivateTemplate: (id: string, updatedBy: string) => void;
  reorderFields: (templateId: string, fields: TemplateField[]) => void;
  addField: (templateId: string, field: Omit<TemplateField, 'id' | 'order'>) => void;
  updateField: (templateId: string, fieldId: string, updates: Partial<TemplateField>) => void;
  removeField: (templateId: string, fieldId: string) => void;
  duplicateTemplate: (id: string, createdBy: string) => TreatmentTemplate;
}

const TemplateContext = createContext<TemplateContextType | null>(null);
const TEMPLATES_KEY = 'hcams_templates';

function loadTemplates(): TreatmentTemplate[] {
  try {
    const stored = localStorage.getItem(TEMPLATES_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as TreatmentTemplate[];
      const defaultDef = DEFAULT_TEMPLATES.find((t) => t.id === 'tpl_default');
      return parsed.map((t) =>
        t.id === 'tpl_default' && defaultDef
          ? {
              ...t,
              name: defaultDef.name,
              description: defaultDef.description,
              fields: defaultDef.fields,
            }
          : t
      );
    }
  } catch {
    /* use defaults */
  }
  return DEFAULT_TEMPLATES;
}

export function TemplateProvider({ children }: { children: ReactNode }) {
  const [templates, setTemplates] = useState<TreatmentTemplate[]>(loadTemplates);

  const persist = useCallback((next: TreatmentTemplate[]) => {
    setTemplates(next);
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(next));
  }, []);

  const getActiveTemplate = useCallback(
    (clinicName?: string, treatmentType?: string) => {
      const active = templates.filter((t) => t.status === 'active');
      if (clinicName) {
        const match = active.find((t) => t.clinicName === clinicName);
        if (match) return match;
      }
      if (treatmentType) {
        const match = active.find((t) => t.treatmentType === treatmentType);
        if (match) return match;
      }
      return active[0] ?? templates.find((t) => t.id === 'tpl_default') ?? DEFAULT_TEMPLATES[0] ?? null;
    },
    [templates]
  );

  const getTemplateById = useCallback(
    (id: string) => {
      const found = templates.find((t) => t.id === id);
      if (found) return found;
      return DEFAULT_TEMPLATES.find((t) => t.id === id) ?? DEFAULT_TEMPLATES[0];
    },
    [templates]
  );

  const createTemplate = useCallback(
    (
      template: Omit<TreatmentTemplate, 'id' | 'createdAt' | 'updatedAt' | 'version'>
    ) => {
      const now = new Date().toISOString();
      const created: TreatmentTemplate = {
        ...template,
        id: generateId('tpl'),
        version: 1,
        createdAt: now,
        updatedAt: now,
      };
      persist([created, ...templates]);
      return created;
    },
    [templates, persist]
  );

  const updateTemplate = useCallback(
    (id: string, updates: Partial<TreatmentTemplate>, updatedBy: string) => {
      const next = templates.map((t) =>
        t.id === id
          ? {
              ...t,
              ...updates,
              version: updates.fields ? t.version + 1 : t.version,
              updatedAt: new Date().toISOString(),
              updatedBy,
            }
          : t
      );
      persist(next);
    },
    [templates, persist]
  );

  const archiveTemplate = useCallback(
    (id: string, updatedBy: string) => {
      updateTemplate(id, { status: 'archived' }, updatedBy);
    },
    [updateTemplate]
  );

  const activateTemplate = useCallback(
    (id: string, updatedBy: string) => {
      updateTemplate(id, { status: 'active' }, updatedBy);
    },
    [updateTemplate]
  );

  const deactivateTemplate = useCallback(
    (id: string, updatedBy: string) => {
      updateTemplate(id, { status: 'draft' }, updatedBy);
    },
    [updateTemplate]
  );

  const reorderFields = useCallback(
    (templateId: string, fields: TemplateField[]) => {
      const ordered = fields.map((f, i) => ({ ...f, order: i }));
      updateTemplate(templateId, { fields: ordered }, 'admin');
    },
    [updateTemplate]
  );

  const addField = useCallback(
    (templateId: string, field: Omit<TemplateField, 'id' | 'order'>) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) return;
      const newField: TemplateField = {
        ...field,
        id: generateId('field'),
        order: template.fields.length,
      };
      updateTemplate(
        templateId,
        { fields: [...template.fields, newField] },
        'admin'
      );
    },
    [templates, updateTemplate]
  );

  const updateField = useCallback(
    (templateId: string, fieldId: string, updates: Partial<TemplateField>) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) return;
      const fields = template.fields.map((f) =>
        f.id === fieldId ? { ...f, ...updates } : f
      );
      updateTemplate(templateId, { fields }, 'admin');
    },
    [templates, updateTemplate]
  );

  const removeField = useCallback(
    (templateId: string, fieldId: string) => {
      const template = templates.find((t) => t.id === templateId);
      if (!template) return;
      const fields = template.fields
        .filter((f) => f.id !== fieldId)
        .map((f, i) => ({ ...f, order: i }));
      updateTemplate(templateId, { fields }, 'admin');
    },
    [templates, updateTemplate]
  );

  const duplicateTemplate = useCallback(
    (id: string, createdBy: string) => {
      const source = templates.find((t) => t.id === id);
      if (!source) throw new Error('Template not found');
      return createTemplate({
        ...source,
        name: `${source.name} (Copy)`,
        status: 'draft',
        createdBy,
        updatedBy: createdBy,
        fields: source.fields.map((f) => ({ ...f, id: generateId('field') })),
      });
    },
    [templates, createTemplate]
  );

  const value = useMemo(
    () => ({
      templates,
      getActiveTemplate,
      getTemplateById,
      createTemplate,
      updateTemplate,
      archiveTemplate,
      activateTemplate,
      deactivateTemplate,
      reorderFields,
      addField,
      updateField,
      removeField,
      duplicateTemplate,
    }),
    [
      templates,
      getActiveTemplate,
      getTemplateById,
      createTemplate,
      updateTemplate,
      archiveTemplate,
      activateTemplate,
      deactivateTemplate,
      reorderFields,
      addField,
      updateField,
      removeField,
      duplicateTemplate,
    ]
  );

  return (
    <TemplateContext.Provider value={value}>{children}</TemplateContext.Provider>
  );
}

export function useTemplates() {
  const ctx = useContext(TemplateContext);
  if (!ctx) throw new Error('useTemplates must be used within TemplateProvider');
  return ctx;
}

export type { TemplateFieldType };
