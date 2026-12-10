'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CategoryChip } from '@/components/CategoryChip';
import { useDraftStore } from '@/stores/draftStore';

interface Step3DescribeProps {
  onNext: () => void;
  onBack: () => void;
}

const CATEGORIES = [
  ['POTHOLE', 'Pothole (गड्ढा)', 'Deep cavity or sunken patch'],
  ['CRACK', 'Road Crack (दरार)', 'Surface fissures or alligator cracking'],
  ['BROKEN_SURFACE', 'Broken Surface (टूटी सड़क)', 'Damaged asphalt or shoulder'],
  ['WATERLOGGING', 'Waterlogging (जलभराव)', 'Blocked drainage or flooding'],
  ['CAVE_IN', 'Cave-in (सड़क धंसना)', 'Major structural collapse']
] as const;

const SEVERITIES = [
  ['CRITICAL', 'Critical (24h SLA)', 'Immediate danger to vehicles/pedestrians'],
  ['HIGH', 'High (48h SLA)', 'Severe hazard on busy road'],
  ['MEDIUM', 'Medium (72h SLA)', 'Moderate surface damage'],
  ['LOW', 'Low (120h SLA)', 'Minor crack or marking']
] as const;

const step3Schema = z.object({
  category: z.enum(['POTHOLE', 'CRACK', 'BROKEN_SURFACE', 'WATERLOGGING', 'CAVE_IN']),
  severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
  roadCategory: z.enum(['NATIONAL_HIGHWAY', 'STATE_HIGHWAY', 'ARTERIAL', 'RESIDENTIAL']),
  description: z.string().max(1000, 'Description must be under 1000 characters').optional()
});

type Step3FormValues = z.infer<typeof step3Schema>;

export const Step3Describe: React.FC<Step3DescribeProps> = ({ onNext, onBack }) => {
  const { draft, setDraft } = useDraftStore();
  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm<Step3FormValues>({
    resolver: zodResolver(step3Schema),
    defaultValues: {
      category: (draft.category as Step3FormValues['category']) || 'POTHOLE',
      severity: (draft.severity as Step3FormValues['severity']) || 'HIGH',
      roadCategory: (draft.roadCategory as Step3FormValues['roadCategory']) || 'ARTERIAL',
      description: draft.description || ''
    }
  });

  const selectedCategory = watch('category');
  const selectedSeverity = watch('severity');

  const onSubmit = (values: Step3FormValues) => {
    setDraft({
      category: values.category,
      severity: values.severity,
      roadCategory: values.roadCategory,
      description: values.description ?? ''
    });
    onNext();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2 className="h5 fw-bold mb-1" style={{ color: '#2B313B' }}>
        Step 3: Hazard Category &amp; Severity
      </h2>
      <p className="small mb-3" style={{ color: '#5C636E' }}>
        Select the road damage type, severity SLA tier, and road classification.
      </p>

      <label className="form-label fw-semibold">Damage Category</label>
      <div className="row g-2 mb-3">
        {CATEGORIES.map(([id, label, sub]) => (
          <div key={id} className="col-6 col-md-4">
            <CategoryChip
              label={label}
              subtext={sub}
              selected={selectedCategory === id}
              onClick={() => {
                setValue('category', id, { shouldValidate: true });
                setDraft({ category: id });
              }}
            />
          </div>
        ))}
      </div>

      <label className="form-label fw-semibold">Severity (SLA Deadline)</label>
      <div className="row g-2 mb-3">
        {SEVERITIES.map(([id, label, sub]) => (
          <div key={id} className="col-6">
            <CategoryChip
              label={label}
              subtext={sub}
              selected={selectedSeverity === id}
              onClick={() => {
                setValue('severity', id, { shouldValidate: true });
                setDraft({ severity: id });
              }}
            />
          </div>
        ))}
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold" htmlFor="roadCatSelect">
          Road Hierarchy
        </label>
        <select
          id="roadCatSelect"
          className={`form-select ${errors.roadCategory ? 'is-invalid' : ''}`}
          {...register('roadCategory')}
        >
          <option value="NATIONAL_HIGHWAY">National Highway (NHAI)</option>
          <option value="STATE_HIGHWAY">State Highway (PWD)</option>
          <option value="ARTERIAL">Arterial / City Road</option>
          <option value="RESIDENTIAL">Residential Street</option>
        </select>
        {errors.roadCategory && (
          <div className="invalid-feedback">{errors.roadCategory.message}</div>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold" htmlFor="step3Desc">
          Additional Remarks (Optional)
        </label>
        <textarea
          id="step3Desc"
          rows={3}
          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          placeholder="Describe traffic impact, depth, or nearby school/hospital..."
          {...register('description')}
        />
        {errors.description && <div className="invalid-feedback">{errors.description.message}</div>}
      </div>

      <div className="d-flex justify-content-between mt-3">
        <button type="button" onClick={onBack} className="btn btn-outline-dark">
          Back
        </button>
        <button type="submit" className="btn fmr-btn-olive fw-semibold">
          Review &amp; Submit
        </button>
      </div>
    </form>
  );
};
