'use client';

import React, { useState } from 'react';
import { CameraCapture } from '@/components/CameraCapture';
import { extractExifGps } from '@/lib/exif';
import { useDraftStore } from '@/stores/draftStore';

interface Step1PhotoProps {
  onNext: () => void;
}

export const Step1Photo: React.FC<Step1PhotoProps> = ({ onNext }) => {
  const { draft, setDraft } = useDraftStore();
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(draft.aiAnalysis?.technicalSummary ?? null);

  const handlePhotoCaptured = async (
    blob: Blob,
    dataUrl: string,
    sizeKb: number,
    originalFile?: File
  ) => {
    let detectedLat = draft.latitude;
    let detectedLng = draft.longitude;

    if (originalFile) {
      const exif = await extractExifGps(originalFile);
      if (exif) {
        detectedLat = exif.latitude;
        detectedLng = exif.longitude;
      }
    }

    if (!detectedLat && navigator.geolocation) {
      const pos = await new Promise<GeolocationPosition | null>((resolve) => {
        navigator.geolocation.getCurrentPosition(resolve, () => resolve(null), {
          enableHighAccuracy: true,
          timeout: 3500,
          maximumAge: 30000
        });
      });
      if (pos) {
        detectedLat = Number(pos.coords.latitude.toFixed(6));
        detectedLng = Number(pos.coords.longitude.toFixed(6));
      }
    }

    setDraft({
      photoBlob: blob,
      photoDataUrl: dataUrl,
      photoSizeKb: sizeKb,
      ...(detectedLat && detectedLng ? { latitude: detectedLat, longitude: detectedLng } : {})
    });

    setStatusMsg('Uploading your photo and blurring faces and license plates…');
    const uploadForm = new FormData();
    uploadForm.append('image', blob, originalFile?.name || 'hazard.jpg');

    const upRes = await fetch('/api/uploads', { method: 'POST', body: uploadForm }).catch(
      () => null
    );
    if (upRes && upRes.ok) {
      const upData = (await upRes.json()) as { photoUrl?: string };
      if (upData.photoUrl) {
        setDraft({ photoUrl: upData.photoUrl });
        setStatusMsg('Photo uploaded. We blurred faces and license plates.');
      }
    } else {
      setStatusMsg('We saved a smaller copy of your photo on your device.');
    }

    const aiForm = new FormData();
    aiForm.append('image', blob, originalFile?.name || 'hazard.jpg');
    void fetch('/api/ai/analyze', { method: 'POST', body: aiForm })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          payload: {
            analysis?: {
              hazardType?: string;
              severity?: string;
              confidence?: number;
              technicalSummary?: string;
            };
          } | null
        ) => {
          if (payload?.analysis) {
            setDraft({
              aiAnalysis: payload.analysis,
              ...(payload.analysis.hazardType ? { category: payload.analysis.hazardType } : {}),
              ...(payload.analysis.severity ? { severity: payload.analysis.severity } : {})
            });
            setAiNote(
              `${payload.analysis.hazardType ?? ''} (${payload.analysis.severity ?? ''}) — ${payload.analysis.technicalSummary ?? ''}`
            );
          }
        }
      )
      .catch(() => undefined);
  };

  return (
    <div>
      <h2 className="h5 fw-bold mb-1" style={{ color: '#2B313B' }}>
        Step 1: Take a photo of the road problem
      </h2>
      <p className="small mb-3" style={{ color: '#5C636E' }}>
        We automatically blur faces and license plates to protect privacy. We also read the location
        from your photo or device.
      </p>

      <CameraCapture
        onPhotoCaptured={handlePhotoCaptured}
        currentPhotoUrl={draft.photoDataUrl}
        currentSizeKb={draft.photoSizeKb}
      />

      {statusMsg && <div className="form-text mt-2">{statusMsg}</div>}
      {aiNote && <div className="alert alert-info py-2 small mt-2 mb-0">{aiNote}</div>}

      <div className="d-flex justify-content-end mt-4">
        <button
          type="button"
          className="btn fmr-btn-olive fw-semibold"
          disabled={!draft.photoDataUrl}
          onClick={onNext}
        >
          Next: Add location →
        </button>
      </div>
    </div>
  );
};
