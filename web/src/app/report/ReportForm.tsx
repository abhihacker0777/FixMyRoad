'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import type { z } from 'zod';
import { complaintInputSchema, type ComplaintInput } from '@/lib/complaints';
import { env } from '@/lib/env';
import { flushComplaintQueue, queueComplaint } from '@/lib/offlineQueue';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';
import { prepareImageForUpload } from '@/lib/image';

const GoogleLocationPicker = dynamic(
  () => import('@/components/GoogleLocationPicker').then((m) => m.GoogleLocationPicker),
  {
    ssr: false,
    loading: () => <div className="border rounded p-4 text-secondary">Loading map…</div>
  }
);

async function submitComplaint(input: ComplaintInput) {
  const response = await fetch('/api/complaints', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input)
  });
  const result: unknown = await response.json();
  if (!response.ok) throw new Error('We could not submit this complaint yet.');
  return result;
}

export function ReportForm() {
  const mutation = useMutation({ mutationFn: submitComplaint });
  const form = useForm<z.input<typeof complaintInputSchema>, unknown, ComplaintInput>({
    resolver: zodResolver(complaintInputSchema),
    defaultValues: {
      category: 'POTHOLE',
      severity: 'MEDIUM',
      address: '',
      description: '',
      latitude: 28.6139,
      longitude: 77.209,
      photoPath: ''
    }
  });
  const latitude = form.watch('latitude');
  const longitude = form.watch('longitude');
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [offlineQueued, setOfflineQueued] = useState(false);

  useEffect(() => {
    const flush = () => {
      void flushComplaintQueue();
    };
    window.addEventListener('online', flush);
    flush();
    return () => window.removeEventListener('online', flush);
  }, []);

  useEffect(() => {
    if (!env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) return;
    (window as unknown as { onFixMyRoadTurnstile?: (token: string) => void }).onFixMyRoadTurnstile =
      (token: string) => form.setValue('turnstileToken', token);
    if (document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) return;
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, [form]);

  function detectGps() {
    if (!navigator.geolocation) {
      setPhotoMessage('Geolocation is not supported on this device.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        form.setValue('latitude', Number(pos.coords.latitude.toFixed(6)), { shouldValidate: true });
        form.setValue('longitude', Number(pos.coords.longitude.toFixed(6)), {
          shouldValidate: true
        });
      },
      () =>
        setPhotoMessage(
          'Could not read GPS location. Pin on the map or enter coordinates manually.'
        )
    );
  }

  async function submit(value: ComplaintInput) {
    if (!navigator.onLine) {
      await queueComplaint(value);
      setOfflineQueued(true);
      return;
    }
    setOfflineQueued(false);
    mutation.mutate(value);
  }

  async function selectPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setPhotoMessage('Choose a JPG, PNG, or WebP image under 10 MB.');
      return;
    }
    const prepared = await prepareImageForUpload(file).catch(() => file);

    const analyzeForm = new FormData();
    analyzeForm.append('image', prepared);
    void fetch('/api/ai/analyze', { method: 'POST', body: analyzeForm })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          payload: {
            analysis?: { hazardType?: string; severity?: string; technicalSummary?: string };
          } | null
        ) => {
          if (payload?.analysis?.technicalSummary) {
            setAiSummary(
              `AI Advisory: ${payload.analysis.hazardType ?? ''} (${payload.analysis.severity ?? ''}) — ${payload.analysis.technicalSummary}`
            );
          }
        }
      )
      .catch(() => undefined);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setPhotoMessage(
        'Photo EXIF-stripped locally. Cloud upload activates when Supabase is configured.'
      );
      return;
    }

    const blurForm = new FormData();
    blurForm.append('image', prepared);
    const blurRes = await fetch('/api/ai/blur', { method: 'POST', body: blurForm }).catch(
      () => null
    );
    const uploadFile =
      blurRes && blurRes.ok
        ? new File([await blurRes.blob()], prepared.name.replace(/\.[^.]+$/, '.jpg'), {
            type: 'image/jpeg'
          })
        : prepared;
    const response = await fetch('/api/uploads/sign', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        filename: uploadFile.name,
        contentType: uploadFile.type,
        size: uploadFile.size
      })
    });
    const signed = (await response.json()) as { path?: string; token?: string; error?: string };
    if (!response.ok || !signed.path || !signed.token) {
      setPhotoMessage(signed.error ?? 'Could not prepare the image upload.');
      return;
    }
    const upload = await supabase.storage
      .from('complaint-originals')
      .uploadToSignedUrl(signed.path, signed.token, uploadFile);
    if (upload.error) {
      setPhotoMessage('The image upload failed. Please try again.');
    } else {
      form.setValue('photoPath', signed.path);
      setPhotoMessage('Photo attached securely.');
    }
  }

  return (
    <form className="card border-0 shadow-sm" onSubmit={form.handleSubmit(submit)} noValidate>
      <div className="card-header bg-navy text-white small fw-semibold d-flex justify-content-between align-items-center">
        <span>
          <i className="bi bi-file-earmark-text me-2 text-warning" aria-hidden="true" />
          Statutory Grievance Submission Form (Form FMR-1)
        </span>
        <span className="badge bg-saffron text-dark">Step-by-Step Verified</span>
      </div>
      <div className="card-body p-4">
        <div className="row g-3 mb-3">
          <div className="col-sm-6">
            <label className="form-label fw-semibold" htmlFor="category">
              Problem type
            </label>
            <select className="form-select" id="category" {...form.register('category')}>
              <option value="POTHOLE">Pothole</option>
              <option value="CRACK">Road crack</option>
              <option value="BROKEN_SURFACE">Broken surface</option>
              <option value="WATERLOGGING">Waterlogging</option>
              <option value="CAVE_IN">Cave-in</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label fw-semibold" htmlFor="severity">
              Severity (SLA Tier)
            </label>
            <select className="form-select" id="severity" {...form.register('severity')}>
              <option value="LOW">Low (120h SLA)</option>
              <option value="MEDIUM">Medium (72h SLA)</option>
              <option value="HIGH">High (48h SLA)</option>
              <option value="CRITICAL">Critical (24h SLA)</option>
            </select>
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="photo">
            1. Photo evidence (EXIF stripped &amp; privacy-safe)
          </label>
          <input
            className="form-control"
            id="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={selectPhoto}
          />
          {photoMessage && <div className="form-text">{photoMessage}</div>}
          {aiSummary && <div className="alert alert-info py-2 mt-2 mb-0 small">{aiSummary}</div>}
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="address">
            2. Location / Landmark
          </label>
          <input
            className={`form-control ${form.formState.errors.address ? 'is-invalid' : ''}`}
            id="address"
            {...form.register('address')}
            placeholder="Street, landmark, city"
          />
          {form.formState.errors.address && (
            <div className="invalid-feedback">{form.formState.errors.address.message}</div>
          )}
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold" htmlFor="description">
            3. What happened?
          </label>
          <textarea
            className={`form-control ${form.formState.errors.description ? 'is-invalid' : ''}`}
            id="description"
            rows={4}
            {...form.register('description')}
            placeholder="Describe the road problem clearly"
          />
          {form.formState.errors.description && (
            <div className="invalid-feedback">{form.formState.errors.description.message}</div>
          )}
        </div>
        <div className="row g-2 mb-3 align-items-end">
          <div className="col-sm-4">
            <label className="form-label" htmlFor="latitude">
              Latitude
            </label>
            <input
              className="form-control"
              id="latitude"
              type="number"
              step="any"
              {...form.register('latitude', { valueAsNumber: true })}
            />
          </div>
          <div className="col-sm-4">
            <label className="form-label" htmlFor="longitude">
              Longitude
            </label>
            <input
              className="form-control"
              id="longitude"
              type="number"
              step="any"
              {...form.register('longitude', { valueAsNumber: true })}
            />
          </div>
          <div className="col-sm-4">
            <button type="button" className="btn btn-outline-primary w-100" onClick={detectGps}>
              <i className="bi bi-crosshair me-1" aria-hidden="true" />
              Use My GPS
            </button>
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label fw-semibold">Pin the location</label>
          <GoogleLocationPicker
            latitude={latitude}
            longitude={longitude}
            onChange={(nextLatitude, nextLongitude) => {
              form.setValue('latitude', nextLatitude, { shouldValidate: true });
              form.setValue('longitude', nextLongitude, { shouldValidate: true });
            }}
          />
        </div>
        {env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
          <div
            className="cf-turnstile mb-3"
            data-sitekey={env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
            data-callback="onFixMyRoadTurnstile"
          />
        )}
        {mutation.isSuccess && (
          <div className="alert alert-success" role="status">
            Complaint accepted. Your tracking code is ready.
          </div>
        )}
        {offlineQueued && (
          <div className="alert alert-info" role="status">
            You are offline. Your complaint is saved on this device and will retry automatically
            when you reconnect.
          </div>
        )}
        {mutation.isError && (
          <div className="alert alert-danger" role="alert">
            {mutation.error.message}
          </div>
        )}
        <button
          className="btn btn-gov-green btn-lg fw-semibold"
          disabled={mutation.isPending}
          type="submit"
        >
          {mutation.isPending ? 'Submitting…' : 'Submit complaint'}
        </button>
      </div>
    </form>
  );
}
