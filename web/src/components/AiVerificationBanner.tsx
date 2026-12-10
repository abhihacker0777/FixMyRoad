'use client';

import {
  faCheckCircle,
  faRotate,
  faShieldHalved,
  faTriangleExclamation,
  faWandMagicSparkles
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import React from 'react';

export interface AiAnalysisResult {
  isRoadHazard: boolean;
  rejectionReason: string | null;
  hazardType: 'POTHOLE' | 'CRACK' | 'WATERLOGGING' | 'BROKEN_SURFACE' | 'CAVE_IN';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  confidenceScore: number;
  roadEstimatedHierarchy: 'NATIONAL_HIGHWAY' | 'STATE_HIGHWAY' | 'ARTERIAL' | 'RESIDENTIAL';
  technicalSummary: string;
  shouldAutoReject: boolean;
  isDuplicate: boolean;
  duplicateDistanceMeters?: number;
  existingComplaintCode?: string;
}

interface AiVerificationBannerProps {
  loading: boolean;
  analysis: AiAnalysisResult | null;
  onAutonomousFile?: () => void;
  onProceedManual: () => void;
  onRetake: () => void;
  autonomousLoading?: boolean;
}

export const AiVerificationBanner: React.FC<AiVerificationBannerProps> = ({
  loading,
  analysis,
  onAutonomousFile,
  onProceedManual,
  onRetake,
  autonomousLoading
}) => {
  if (loading) {
    return (
      <div
        className="rounded-3 p-4 text-white shadow-sm"
        style={{ background: 'linear-gradient(135deg, #2B313B 0%, #273318 100%)' }}
      >
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center gap-2">
            <FontAwesomeIcon icon={faRotate} spin style={{ color: '#F9C36A' }} />
            <div>
              <div className="small text-uppercase fw-bold" style={{ color: '#F9C36A' }}>
                Official Road Surface Vision Engine
              </div>
              <div className="fw-bold">Inspecting Road Hazard &amp; Damage Severity...</div>
            </div>
          </div>
          <span className="badge fmr-badge-amber">Realtime AI</span>
        </div>
        <p className="small mb-0 text-light">
          Checking for asphalt voids, surface cracks, standing water, and assessing statutory SLA
          priority.
        </p>
      </div>
    );
  }

  if (!analysis) return null;

  if (analysis.shouldAutoReject || !analysis.isRoadHazard) {
    return (
      <div className="alert alert-danger border-2 rounded-3 p-4 mb-0">
        <div className="d-flex align-items-start gap-3">
          <FontAwesomeIcon icon={faShieldHalved} className="fs-4 mt-1" />
          <div className="flex-grow-1">
            <h5 className="fw-bold mb-1">Photo Not Recognized as Road Hazard</h5>
            <p className="small mb-3">
              {analysis.rejectionReason ||
                'Please capture a clear photo of the damaged road surface, pothole, or waterlogging.'}
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" onClick={onRetake} className="btn btn-sm btn-danger">
                Retake Photo
              </button>
              <button
                type="button"
                onClick={onProceedManual}
                className="btn btn-sm btn-outline-dark"
              >
                Proceed Manually
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (analysis.isDuplicate && analysis.existingComplaintCode) {
    return (
      <div className="alert alert-warning border-2 rounded-3 p-4 mb-0">
        <div className="d-flex align-items-start gap-3">
          <FontAwesomeIcon icon={faTriangleExclamation} className="fs-4 mt-1" />
          <div className="flex-grow-1">
            <h5 className="fw-bold mb-1">
              Nearby Active Grievance Found ({analysis.existingComplaintCode})
            </h5>
            <p className="small mb-3">
              A similar hazard was already reported within {analysis.duplicateDistanceMeters ?? 50}
              m.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link
                href={`/track/${analysis.existingComplaintCode}`}
                className="btn btn-sm fmr-btn-olive"
              >
                Track Existing Grievance
              </Link>
              <button
                type="button"
                onClick={onProceedManual}
                className="btn btn-sm btn-outline-dark"
              >
                Continue Anyway
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card fmr-card shadow-sm">
      <div className="card-header fmr-card-header d-flex justify-content-between align-items-center">
        <span className="small fw-bold d-flex align-items-center gap-2">
          <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#F9C36A' }} />
          Road Hazard Verified ({analysis.confidenceScore}% confidence)
        </span>
        <span className="badge fmr-badge-amber">{analysis.severity}</span>
      </div>
      <div className="card-body">
        <p className="small mb-3" style={{ color: '#2B313B' }}>
          <strong>Detected:</strong> {analysis.hazardType} ({analysis.roadEstimatedHierarchy}) —{' '}
          {analysis.technicalSummary}
        </p>
        <div className="d-flex flex-wrap gap-2">
          {onAutonomousFile && (
            <button
              type="button"
              onClick={onAutonomousFile}
              disabled={autonomousLoading}
              className="btn btn-sm fmr-btn-olive"
            >
              <FontAwesomeIcon icon={faWandMagicSparkles} className="me-1" />
              {autonomousLoading ? 'Filing...' : 'Auto-Fill & Continue'}
            </button>
          )}
          <button type="button" onClick={onProceedManual} className="btn btn-sm btn-outline-dark">
            Continue Step-by-Step
          </button>
          <button type="button" onClick={onRetake} className="btn btn-sm btn-outline-secondary">
            Retake
          </button>
        </div>
      </div>
    </div>
  );
};
