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
            <FontAwesomeIcon icon={faRotate} spin style={{ color: '#F9C36A' }} aria-hidden="true" />
            <div>
              <div className="small text-uppercase fw-bold" style={{ color: '#F9C36A' }}>
                AI Road Photo Check
              </div>
              <div className="fw-bold">Checking your road photo...</div>
            </div>
          </div>
          <span className="badge fmr-badge-amber">Instant AI Check</span>
        </div>
        <p className="small mb-0 text-light">
          Looking for potholes, cracks, or standing water to set repair urgency.
        </p>
      </div>
    );
  }

  if (!analysis) return null;

  if (analysis.shouldAutoReject || !analysis.isRoadHazard) {
    return (
      <div className="alert alert-danger border-2 rounded-3 p-4 mb-0">
        <div className="d-flex align-items-start gap-3">
          <FontAwesomeIcon icon={faShieldHalved} className="fs-4 mt-1" aria-hidden="true" />
          <div className="flex-grow-1">
            <h5 className="fw-bold mb-1">We couldn&apos;t spot road damage in this photo</h5>
            <p className="small mb-3">
              {analysis.rejectionReason ||
                'Take a clear photo showing the pothole, crack, or flooded road.'}
            </p>
            <div className="d-flex flex-wrap gap-2">
              <button type="button" onClick={onRetake} className="btn btn-sm btn-danger">
                Take Another Photo
              </button>
              <button
                type="button"
                onClick={onProceedManual}
                className="btn btn-sm btn-outline-dark"
              >
                Fill Out Form Yourself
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
          <FontAwesomeIcon icon={faTriangleExclamation} className="fs-4 mt-1" aria-hidden="true" />
          <div className="flex-grow-1">
            <h5 className="fw-bold mb-1">
              Someone Already Reported This Spot ({analysis.existingComplaintCode})
            </h5>
            <p className="small mb-3">
              Another person reported similar damage within {analysis.duplicateDistanceMeters ?? 50}{' '}
              meters.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link
                href={`/track/${analysis.existingComplaintCode}`}
                className="btn btn-sm fmr-btn-olive"
              >
                View Existing Report
              </Link>
              <button
                type="button"
                onClick={onProceedManual}
                className="btn btn-sm btn-outline-dark"
              >
                Submit a New Report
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
          <FontAwesomeIcon icon={faCheckCircle} style={{ color: '#F9C36A' }} aria-hidden="true" />
          Road Damage Confirmed ({analysis.confidenceScore}% match)
        </span>
        <span className="badge fmr-badge-amber">{analysis.severity}</span>
      </div>
      <div className="card-body">
        <p className="small mb-3" style={{ color: '#2B313B' }}>
          <strong>What we found:</strong> {analysis.hazardType} ({analysis.roadEstimatedHierarchy})
          — {analysis.technicalSummary}
        </p>
        <div className="d-flex flex-wrap gap-2">
          {onAutonomousFile && (
            <button
              type="button"
              onClick={onAutonomousFile}
              disabled={autonomousLoading}
              className="btn btn-sm fmr-btn-olive"
            >
              <FontAwesomeIcon icon={faWandMagicSparkles} className="me-1" aria-hidden="true" />
              {autonomousLoading ? 'Submitting...' : 'Auto-Fill & Submit Report'}
            </button>
          )}
          <button type="button" onClick={onProceedManual} className="btn btn-sm btn-outline-dark">
            Edit Details Yourself
          </button>
          <button type="button" onClick={onRetake} className="btn btn-sm btn-outline-secondary">
            Retake Photo
          </button>
        </div>
      </div>
    </div>
  );
};
