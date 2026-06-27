import { motion } from 'framer-motion';
import type { TreatmentTemplate } from '../../types';
import { DynamicFormRenderer } from './DynamicFormRenderer';
import { GlassCard } from '../ui/GlassCard';
import { StatusBadge } from '../ui/StatusBadge';

interface TemplatePreviewPanelProps {
  template: TreatmentTemplate;
  showMeta?: boolean;
}

export function TemplatePreviewPanel({
  template,
  showMeta = true,
}: TemplatePreviewPanelProps) {
  return (
    <GlassCard className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-text-primary">Live Preview</h3>
        {showMeta && (
          <StatusBadge
            status={
              template.status === 'active'
                ? 'present'
                : template.status === 'archived'
                  ? 'cancelled'
                  : 'scheduled'
            }
          />
        )}
      </div>

      {showMeta && (
        <div className="glass rounded-xl px-3 py-2 mb-4 text-xs text-text-secondary space-y-1">
          <p>
            <span className="font-medium text-text-primary">Template:</span>{' '}
            {template.name} v{template.version}
          </p>
          {template.clinicName && <p>Clinic: {template.clinicName}</p>}
          {template.treatmentType && <p>Type: {template.treatmentType}</p>}
          <p>{template.fields.length} fields</p>
        </div>
      )}

      <motion.div
        key={template.id + template.version + template.fields.length}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <DynamicFormRenderer
          fields={template.fields}
          values={{}}
          onChange={() => {}}
        />
      </motion.div>
    </GlassCard>
  );
}
