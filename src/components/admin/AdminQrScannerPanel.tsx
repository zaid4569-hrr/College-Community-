import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CheckCircle2, QrCode, Search, ShieldAlert, StopCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { detectSqlInjection, sanitizeStrictInput } from '../../lib/security';

interface VerificationResult {
  valid: boolean;
  type: 'TITAN_ID' | 'EVENT_PASS' | 'UNKNOWN';
  headline: string;
  details: string[];
}

export function AdminQrScannerPanel() {
  const { users, registrations, events } = useApp();
  const [queryInput, setQueryInput] = useState('');
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [requestingPermission, setRequestingPermission] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const verifyPayload = useCallback(
    (raw: string) => {
      if (detectSqlInjection(raw)) {
        setResult({
          valid: false,
          type: 'UNKNOWN',
          headline: 'Blocked: Suspicious SQLi Payload Detected',
          details: ['Input rejected by security sanitizer.'],
        });
        return;
      }

      const clean = sanitizeStrictInput(raw);
      if (!clean) return;

      if (clean.startsWith('PASS:')) {
        const parts = clean.replace('PASS:', '').split('|');
        const regCode = parts[0]?.trim() || '';
        const reg = registrations.find(
          (r) => r.registrationCode.toLowerCase() === regCode.toLowerCase()
        );
        if (reg) {
          const evt = events.find((e) => e.id === reg.eventId);
          setResult({
            valid: true,
            type: 'EVENT_PASS',
            headline: `LEGIT EVENT PASS · ${reg.registrationCode}`,
            details: [
              `Participant: ${reg.userName} (${reg.userEmail})`,
              `Event: ${evt?.title || reg.eventId}`,
              `Team: ${reg.teamName || 'Solo'} (${reg.teamMembers.join(', ') || reg.userName})`,
              `Status: ${reg.status}`,
            ],
          });
          return;
        }
      }

      const titanCode = clean.startsWith('TITAN:')
        ? clean.replace('TITAN:', '').split('|')[0]?.trim() || ''
        : clean;

      const matchedUser = users.find(
        (u) =>
          u.titanId.toLowerCase() === titanCode.toLowerCase() ||
          u.email.toLowerCase() === titanCode.toLowerCase()
      );
      if (matchedUser) {
        setResult({
          valid: true,
          type: 'TITAN_ID',
          headline: `LEGIT TITAN MEMBER · ${matchedUser.titanId}`,
          details: [
            `Name: ${matchedUser.fullName} (${matchedUser.email})`,
            `Tier: ${matchedUser.membershipTier.toUpperCase()}`,
            `Branch & Year: ${matchedUser.year} · ${matchedUser.branch}`,
          ],
        });
        return;
      }

      const matchedReg = registrations.find(
        (r) => r.registrationCode.toLowerCase() === clean.toLowerCase()
      );
      if (matchedReg) {
        const evt = events.find((e) => e.id === matchedReg.eventId);
        setResult({
          valid: true,
          type: 'EVENT_PASS',
          headline: `LEGIT EVENT PASS · ${matchedReg.registrationCode}`,
          details: [
            `Participant: ${matchedReg.userName} (${matchedReg.userEmail})`,
            `Event: ${evt?.title || matchedReg.eventId}`,
            `Status: ${matchedReg.status}`,
          ],
        });
        return;
      }

      setResult({
        valid: false,
        type: 'UNKNOWN',
        headline: 'INVALID / UNVERIFIED PASS',
        details: [`No matching Titan ID or Event Registration found for "${clean}".`],
      });
    },
    [events, registrations, users]
  );

  // Attach MediaStream & start jsQR decode loop once <video> is mounted
  useEffect(() => {
    if (!cameraActive || !streamRef.current || !videoRef.current) return;

    const video = videoRef.current;
    video.srcObject = streamRef.current;
    void video.play().catch(() => {
      setCameraError('Could not start video preview. Check browser autoplay/camera settings.');
    });

    const scanFrame = () => {
      if (!streamRef.current || !videoRef.current || !canvasRef.current) return;
      const v = videoRef.current;
      if (v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
        const canvas = canvasRef.current;
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });
          if (decoded?.data) {
            setQueryInput(decoded.data);
            verifyPayload(decoded.data);
            stopCamera();
            return;
          }
        }
      }
      rafRef.current = requestAnimationFrame(scanFrame);
    };

    rafRef.current = requestAnimationFrame(scanFrame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [cameraActive, stopCamera, verifyPayload]);

  const startCameraScan = async () => {
    setCameraError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera API unavailable (requires HTTPS or localhost). Use manual verification below.'
      );
      return;
    }

    setRequestingPermission(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Allow camera access in your browser site settings and retry.'
          : 'Could not access camera. Ensure no other app is using it or use manual verification below.';
      setCameraError(msg);
      stopCamera();
    } finally {
      setRequestingPermission(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#0F172A]">
            <QrCode className="h-5 w-5 text-[#7C3AED]" />
            QR Pass &amp; Titan ID Verifier
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Scan a participant&apos;s QR code with your camera or enter their Registration Code / Titan ID.
          </p>
        </div>

        {!cameraActive ? (
          <button
            type="button"
            disabled={requestingPermission}
            onClick={startCameraScan}
            className="btn-animated inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
          >
            <Camera className="h-4 w-4 text-[#A3E635]" />
            {requestingPermission ? 'Requesting Camera...' : 'Start Camera Scanner'}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopCamera}
            className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white"
          >
            <StopCircle className="h-4 w-4" />
            Stop Camera
          </button>
        )}
      </div>

      {cameraError && (
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
          {cameraError}
        </p>
      )}

      {cameraActive && (
        <div className="relative mt-4 overflow-hidden rounded-2xl border-2 border-[#7C3AED]/40 bg-black">
          <video
            ref={videoRef}
            className="mx-auto max-h-72 w-full object-cover"
            playsInline
            muted
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-40 w-40 rounded-2xl border-2 border-[#A3E635] shadow-[0_0_25px_rgba(163,230,53,0.4)]" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          verifyPayload(queryInput);
        }}
        className="mt-5 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Paste scanned QR payload, Titan ID (IT-SRPCE-2026-...), or Reg Code..."
            className="input-animated w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-[#0F172A] focus:border-[#7C3AED] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="btn-animated rounded-xl bg-[#0F172A] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#7C3AED]"
        >
          Verify Pass
        </button>
      </form>

      {result && (
        <div
          className={`mt-5 rounded-2xl border p-4 ${
            result.valid
              ? 'border-emerald-300 bg-emerald-50/90 text-emerald-950'
              : 'border-red-300 bg-red-50/90 text-red-950'
          }`}
        >
          <div className="flex items-center gap-2 text-sm font-extrabold">
            {result.valid ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-red-600" />
            )}
            <span>{result.headline}</span>
          </div>
          <ul className="mt-2 space-y-1 text-xs font-medium">
            {result.details.map((d) => (
              <li key={d}>• {d}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
