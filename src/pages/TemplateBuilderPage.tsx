import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  GripVertical,
  Trash2,
  Copy,
  Archive,
  Eye,
  CheckCircle,
  XCircle,
  Save,
} from 'lucide-react';
import { PageTransition } from '../components/ui/PageTransition';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { FloatingInput } from '../components/ui/FloatingInput';
import { FloatingSelect } from '../components/ui/FloatingSelect';
import { TemplatePreviewPanel } from '../components/templates/TemplatePreviewPanel';
import { useTemplates } from '../context/TemplateContext';
import { useAudit } from '../context/AuditContext';
import { useAuth } from '../context/AuthContext';
import {
  FIELD_TYPE_LABELS,
  CLINICS,
  TREATMENT_TYPES,
} from '../data/defaultTemplates';
import type { TemplateFieldType, TreatmentTemplate } from '../types';

const FIELD_TYPES = Object.keys(FIELD_TYPE_LABELS) as TemplateFieldType[];

export function TemplateBuilderPage() {
  const { user } = useAuth();
  const { logAction } = useAudit();
  const {
    templates,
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
  } = useTemplates();

  const [selectedId, setSelectedId] = useState(templates[0]?.id ?? '');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [newFieldType, setNewFieldType] = useState<TemplateFieldType>('text');

  const selected = templates.find((t) => t.id === selectedId);

  const handleCreateTemplate = () => {
    const created = createTemplate({
      name: 'New Template',
      description: '',
      clinicName: 'Main Clinic',
      treatmentType: 'General',
      status: 'draft',
      fields: [],
      createdBy: user?.username ?? 'admin',
      updatedBy: user?.username ?? 'admin',
    });
    setSelectedId(created.id);
    logAction({
      actionType: 'template_create',
      nurseName: user?.username ?? 'admin',
      description: `Created template "${created.name}"`,
      metadata: { templateId: created.id },
    });
  };

  const handleSaveMeta = () => {
    if (!selected) return;
    updateTemplate(selected.id, {}, user?.username ?? 'admin');
    logAction({
      actionType: 'template_update',
      nurseName: user?.username ?? 'admin',
      description: `Updated template "${selected.name}" to v${selected.version + 1}`,
      metadata: { templateId: selected.id },
    });
  };

  const handleDragStart = (index: number) => setDragIndex(index);

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex === null || !selected || dragIndex === index) return;
    const fields = [...selected.fields].sort((a, b) => a.order - b.order);
    const [moved] = fields.splice(dragIndex, 1);
    fields.splice(index, 0, moved);
    reorderFields(selected.id, fields);
    setDragIndex(index);
  };

  const handleAddField = () => {
    if (!selected) return;
    addField(selected.id, {
      label: 'New Field',
      type: newFieldType,
      required: false,
      options: ['dropdown', 'multiselect', 'radio'].includes(newFieldType)
        ? ['Option 1', 'Option 2']
        : undefined,
    });
  };

  if (!selected) {
    return (
      <PageTransition>
        <GlassCard className="text-center py-12">
          <p className="text-text-secondary mb-4">No templates yet</p>
          <Button onClick={handleCreateTemplate}>
            <Plus className="h-4 w-4" />
            Create Template
          </Button>
        </GlassCard>
      </PageTransition>
    );
  }

  const sortedFields = [...selected.fields].sort((a, b) => a.order - b.order);

  return (
    <PageTransition>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Template list */}
        <GlassCard className="xl:col-span-1 xl:max-h-[calc(100vh-12rem)] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-text-primary">Templates</h3>
            <Button size="sm" onClick={handleCreateTemplate}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedId(t.id)}
                className={`w-full text-left rounded-xl px-3 py-3 transition-all ${
                  selectedId === t.id
                    ? 'bg-gradient-to-r from-[#00C853]/20 to-[#2196F3]/20 ring-1 ring-[#2196F3]/30'
                    : 'glass hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-sm text-text-primary truncate">
                    {t.name}
                  </p>
                  <TemplateStatusBadge status={t.status} />
                </div>
                <p className="text-xs text-text-secondary mt-0.5">
                  v{t.version} · {t.fields.length} fields
                </p>
              </button>
            ))}
          </div>
        </GlassCard>

        {/* Builder */}
        <div className="xl:col-span-1 space-y-4">
          <GlassCard>
            <h3 className="font-semibold text-text-primary mb-4">
              Template Configuration
            </h3>
            <div className="space-y-4">
              <FloatingInput
                label="Template Name"
                name="name"
                value={selected.name}
                onChange={(v) =>
                  updateTemplate(selected.id, { name: v }, user?.username ?? 'admin')
                }
                required
              />
              <FloatingInput
                label="Description"
                name="description"
                value={selected.description ?? ''}
                onChange={(v) =>
                  updateTemplate(selected.id, { description: v }, user?.username ?? 'admin')
                }
              />
              <FloatingSelect
                label="Clinic"
                name="clinic"
                value={selected.clinicName ?? ''}
                onChange={(v) =>
                  updateTemplate(selected.id, { clinicName: v }, user?.username ?? 'admin')
                }
                options={CLINICS.map((c) => ({ value: c, label: c }))}
              />
              <FloatingSelect
                label="Treatment Type"
                name="treatmentType"
                value={selected.treatmentType ?? ''}
                onChange={(v) =>
                  updateTemplate(selected.id, { treatmentType: v }, user?.username ?? 'admin')
                }
                options={TREATMENT_TYPES.map((t) => ({ value: t, label: t }))}
              />
            </div>

            <div className="flex flex-wrap gap-2 mt-6">
              <Button size="sm" onClick={handleSaveMeta}>
                <Save className="h-4 w-4" />
                Save
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowPreview(true)}
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  const dup = duplicateTemplate(selected.id, user?.username ?? 'admin');
                  setSelectedId(dup.id);
                }}
              >
                <Copy className="h-4 w-4" />
              </Button>
              {selected.status !== 'active' ? (
                <Button
                  size="sm"
                  onClick={() => activateTemplate(selected.id, user?.username ?? 'admin')}
                >
                  <CheckCircle className="h-4 w-4" />
                  Activate
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => deactivateTemplate(selected.id, user?.username ?? 'admin')}
                >
                  <XCircle className="h-4 w-4" />
                  Deactivate
                </Button>
              )}
              {selected.status !== 'archived' && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => archiveTemplate(selected.id, user?.username ?? 'admin')}
                >
                  <Archive className="h-4 w-4" />
                  Archive
                </Button>
              )}
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary">Form Fields</h3>
              <span className="text-xs text-text-secondary">Drag to reorder</span>
            </div>

            <div className="space-y-2 mb-4">
              {sortedFields.map((field, index) => (
                <motion.div
                  key={field.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={() => setDragIndex(null)}
                  className={`glass rounded-xl p-3 cursor-grab active:cursor-grabbing ${
                    dragIndex === index ? 'ring-2 ring-[#2196F3]/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <GripVertical className="h-5 w-5 text-text-secondary shrink-0 mt-1" />
                    <div className="flex-1 space-y-2 min-w-0">
                      <input
                        value={field.label}
                        onChange={(e) =>
                          updateField(selected.id, field.id, { label: e.target.value })
                        }
                        className="w-full bg-transparent text-sm font-medium text-text-primary focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={field.type}
                          onChange={(e) =>
                            updateField(selected.id, field.id, {
                              type: e.target.value as TemplateFieldType,
                            })
                          }
                          className="glass-input rounded-lg px-2 py-1 text-xs"
                        >
                          {FIELD_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {FIELD_TYPE_LABELS[t]}
                            </option>
                          ))}
                        </select>
                        <label className="flex items-center gap-1 text-xs text-text-secondary">
                          <input
                            type="checkbox"
                            checked={field.required}
                            onChange={(e) =>
                              updateField(selected.id, field.id, {
                                required: e.target.checked,
                              })
                            }
                            className="accent-[#00C853]"
                          />
                          Required
                        </label>
                      </div>
                      {['dropdown', 'multiselect', 'radio'].includes(field.type) && (
                        <input
                          value={(field.options ?? []).join(', ')}
                          onChange={(e) =>
                            updateField(selected.id, field.id, {
                              options: e.target.value.split(',').map((s) => s.trim()),
                            })
                          }
                          placeholder="Options (comma separated)"
                          className="glass-input w-full rounded-lg px-2 py-1 text-xs"
                        />
                      )}
                    </div>
                    <button
                      onClick={() => removeField(selected.id, field.id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
              {sortedFields.length === 0 && (
                <p className="text-sm text-text-secondary text-center py-4">
                  No fields yet. Add your first field below.
                </p>
              )}
            </div>

            <div className="flex gap-2">
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as TemplateFieldType)}
                className="glass-input flex-1 rounded-xl px-3 py-2 text-sm"
              >
                {FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {FIELD_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
              <Button onClick={handleAddField}>
                <Plus className="h-4 w-4" />
                Add Field
              </Button>
            </div>
          </GlassCard>
        </div>

        {/* Preview panel */}
        <div className="xl:col-span-1">
          <TemplatePreviewPanel template={selected} />
        </div>
      </div>

      {showPreview && (
        <PreviewModal template={selected} onClose={() => setShowPreview(false)} />
      )}
    </PageTransition>
  );
}

function TemplateStatusBadge({ status }: { status: TreatmentTemplate['status'] }) {
  const map = {
    active: { label: 'Active', cls: 'bg-green-500/15 text-green-600 border-green-500/30' },
    draft: { label: 'Draft', cls: 'bg-blue-500/15 text-blue-600 border-blue-500/30' },
    archived: { label: 'Archived', cls: 'bg-gray-500/15 text-gray-600 border-gray-500/30' },
  };
  const c = map[status];
  return (
    <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${c.cls}`}>
      {c.label}
    </span>
  );
}

function PreviewModal({
  template,
  onClose,
}: {
  template: TreatmentTemplate;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-navy/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <TemplatePreviewPanel template={template} />
        <div className="mt-4 text-center">
          <Button variant="secondary" onClick={onClose}>
            Close Preview
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
