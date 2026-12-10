'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera, faCheckSquare, faMapPin, faTag } from '@fortawesome/free-solid-svg-icons';
import React, { useState } from 'react';
import { useDraftStore } from '@/stores/draftStore';
import { Step1Photo } from './Step1Photo';
import { Step2Location } from './Step2Location';
import { Step3Describe } from './Step3Describe';
import { Step4Confirm } from './Step4Confirm';
import { Success } from './Success';

export const ReportWizard: React.FC = () => {
  const [step, setStep] = useState(1);
  const [submittedComplaint, setSubmittedComplaint] = useState<{
    complaintCode: string;
    slaDeadline?: string;
    status?: string;
  } | null>(null);
  const resetDraft = useDraftStore((s) => s.resetDraft);

  const steps = [
    { num: 1, label: 'Photo', icon: faCamera },
    { num: 2, label: 'Location', icon: faMapPin },
    { num: 3, label: 'Details', icon: faTag },
    { num: 4, label: 'Review SLA', icon: faCheckSquare }
  ];

  const handleSuccess = (complaint: {
    complaintCode: string;
    slaDeadline: string;
    status: string;
  }) => {
    setSubmittedComplaint(complaint);
    setStep(5);
  };

  const handleReset = () => {
    resetDraft();
    setSubmittedComplaint(null);
    setStep(1);
  };

  return (
    <div className="container py-4" style={{ maxWidth: 820 }}>
      {step < 5 && (
        <div className="d-flex justify-content-between align-items-center mb-4 gap-2">
          {steps.map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div key={s.num} className="flex-fill text-center">
                <div
                  className="mx-auto rounded-circle d-flex align-items-center justify-content-center fw-bold mb-1"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: active ? '#F09B54' : done ? '#4B5D2A' : '#ffffff',
                    color: active ? '#2B313B' : done ? '#ffffff' : '#5C636E',
                    border: '2px solid #9E9991'
                  }}
                >
                  <FontAwesomeIcon icon={s.icon} aria-hidden="true" />
                </div>
                <div
                  className="small fw-semibold d-none d-sm-block"
                  style={{ color: active ? '#2B313B' : '#5C636E' }}
                >
                  {s.label}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card fmr-card shadow-sm">
        <div className="card-header fmr-card-header fw-bold small">
          Statutory Grievance Submission Wizard (Form FMR-1)
        </div>
        <div className="card-body p-4">
          {step === 1 && <Step1Photo onNext={() => setStep(2)} />}
          {step === 2 && <Step2Location onNext={() => setStep(3)} onBack={() => setStep(1)} />}
          {step === 3 && <Step3Describe onNext={() => setStep(4)} onBack={() => setStep(2)} />}
          {step === 4 && <Step4Confirm onSuccess={handleSuccess} onBack={() => setStep(3)} />}
          {step === 5 && submittedComplaint && (
            <Success complaint={submittedComplaint} onReset={handleReset} />
          )}
        </div>
      </div>
    </div>
  );
};
