'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { CategoryChip } from '@/components/CategoryChip';
import { CustomSelect } from '@/components/CustomSelect';
import { useDraftStore } from '@/stores/draftStore';

interface Step3DescribeProps {
  onNext: () => void;
  onBack: () => void;
}

const CATEGORIES = [
  ['POTHOLE', 'Pothole (गड्ढा)', 'Deep hole or sunken spot in the road'],
  ['CRACK', 'Road Crack (दरार)', 'Long or criss-cross cracks in the road'],
  ['BROKEN_SURFACE', 'Broken Surface (टूटी सड़क)', 'Broken pavement or crumbling road edge'],
  ['WATERLOGGING', 'Waterlogging (जलभराव)', 'Standing water or blocked drains'],
  ['CAVE_IN', 'Cave-in (सड़क धंसना)', 'Part of the road has sunk or caved in']
] as const;

const SEVERITIES = [
  ['CRITICAL', 'Urgent (fix in 24 hours)', 'Immediate danger to drivers or people walking'],
  ['HIGH', 'High (fix in 2 days)', 'Serious problem on a busy road'],
  ['MEDIUM', 'Medium (fix in 3 days)', 'Noticeable damage that slows traffic'],
  ['LOW', 'Low (fix in 5 days)', 'Small crack or faded road paint']
] as const;

const step3Schema = z.object({
  category: z.enum(['POTHOLE', 'CRACK', 'BROKEN_SURFACE', 'WATERLOGGING', 'CAVE_IN']),
  severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
  roadCategory: z.enum(['NATIONAL_HIGHWAY', 'STATE_HIGHWAY', 'ARTERIAL', 'RESIDENTIAL']),
  description: z.string().max(1000, 'Keep your note under 1,000 characters.').optional()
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
        Step 3: Describe the problem
      </h2>
      <p className="small mb-3" style={{ color: '#5C636E' }}>
        Choose what kind of damage you see, how urgent it is, and what type of road it is on.
      </p>

      <label className="form-label fw-semibold">What kind of problem is it?</label>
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

      <label className="form-label fw-semibold">How urgent is this?</label>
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
          Type of road
        </label>
        <CustomSelect
          id="roadCatSelect"
          ariaLabel="Type of road"
          value={watch('roadCategory')}
          onChange={(val) => {
            const typed = val as Step3FormValues['roadCategory'];
            setValue('roadCategory', typed, { shouldValidate: true });
            setDraft({ roadCategory: typed });
          }}
          options={[
            { value: 'NATIONAL_HIGHWAY', label: 'National Highway (NHAI)' },
            { value: 'STATE_HIGHWAY', label: 'State Highway (PWD)' },
            { value: 'ARTERIAL', label: 'Main city road' },
            { value: 'RESIDENTIAL', label: 'Residential Street' }
          ]}
        />
        {errors.roadCategory && (
          <div className="invalid-feedback">{errors.roadCategory.message}</div>
        )}
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold" htmlFor="step3Desc">
          More details (optional)
        </label>
        <textarea
          id="step3Desc"
          rows={3}
          className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          placeholder="Tell us how deep it is, how it affects traffic, or if a school or hospital is nearby…"
          {...register('description')}
        />
        {errors.description && <div className="invalid-feedback">{errors.description.message}</div>}
      </div>

      <div className="d-flex justify-content-between mt-3">
        <button type="button" onClick={onBack} className="btn btn-outline-dark">
          ← Back to location
        </button>
        <button type="submit" className="btn fmr-btn-olive fw-semibold">
          Next: Review report →
        </button>
      </div>
    </form>
  );
};
