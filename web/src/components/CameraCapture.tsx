'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCamera, faCheck, faRotate } from '@fortawesome/free-solid-svg-icons';
import React, { useRef, useState } from 'react';
import { compressImageFor2G } from '../lib/compress';

interface CameraCaptureProps {
  onPhotoCaptured: (blob: Blob, dataUrl: string, sizeKb: number, originalFile?: File) => void;
  currentPhotoUrl?: string | null;
  currentSizeKb?: number;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onPhotoCaptured,
  currentPhotoUrl,
  currentSizeKb
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [compressing, setCompressing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const { compressedBlob, dataUrl, sizeKb } = await compressImageFor2G(file, 1024, 0.65);
      onPhotoCaptured(compressedBlob, dataUrl, sizeKb, file);
    } catch {
      /* ignore compression error */
    } finally {
      setCompressing(false);
    }
  };

  return (
    <div className="w-100">
      <input
        type="file"
        ref={fileInputRef}
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileChange}
        className="d-none"
      />

      {currentPhotoUrl ? (
        <div
          className="position-relative rounded-3 overflow-hidden border"
          style={{ borderColor: '#4B5D2A', backgroundColor: '#2B313B' }}
        >
          <img
            src={currentPhotoUrl}
            alt="Photo of road damage you took"
            className="w-100"
            style={{ height: 260, objectFit: 'cover' }}
          />
          <span className="badge fmr-badge-olive position-absolute top-0 start-0 m-2">
            <FontAwesomeIcon icon={faCheck} className="me-1" aria-hidden="true" />
            Ready for slow internet ({currentSizeKb || 45} KB)
          </span>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-sm fmr-btn-gold fw-semibold position-absolute bottom-0 end-0 m-2"
          >
            <FontAwesomeIcon icon={faRotate} className="me-1" aria-hidden="true" />
            Retake Photo
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-100 rounded-3 p-5 text-center bg-white"
          style={{ border: '2px dashed #9E9991', cursor: 'pointer' }}
        >
          <div className="mb-2" style={{ color: '#D99B4E' }}>
            <FontAwesomeIcon
              icon={compressing ? faRotate : faCamera}
              size="2x"
              spin={compressing}
              aria-hidden="true"
            />
          </div>
          <div className="fw-bold" style={{ color: '#2B313B' }}>
            {compressing ? 'Shrinking photo to upload fast...' : 'Take a Photo or Choose One'}
          </div>
          <div className="small mt-1" style={{ color: '#5C636E' }}>
            We automatically remove location tags, blur faces and license plates, and shrink your
            photo to upload fast.
          </div>
        </button>
      )}
    </div>
  );
};
