import { useEffect, useRef, useState } from 'react';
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
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const verifyPayload = (raw: string) => {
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

    // 1. Check Event Pass QR format: PASS:REG-CODE|eventId|titanId|email
    if (clean.startsWith('PASS:')) {
      const parts = clean.replace('PASS:', '').split('|');
      const regCode = parts[0]?.trim();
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

    // 2. Check Titan Member ID QR format: TITAN:IT-SRPCE-2026-XXXX|email|tier
    const titanCode = clean.startsWith('TITAN:')
      ? clean.replace('TITAN:', '').split('|')[0]?.trim()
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
  };

  const startCameraScan = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const BarcodeDetectorCtor = (
        window as unknown as {
          BarcodeDetector?: new (opts: { formats: string[] }) => {
            detect: (el: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
          };
        }
      ).BarcodeDetector;

      if (!BarcodeDetectorCtor) {
        setCameraError(
          'Live camera opened, but this browser lacks BarcodeDetector. Paste the QR code text below to verify.'
        );
        return;
      }

      const detector = new BarcodeDetectorCtor({ formats: ['qr_code'] });
      const scanLoop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          if (codes.length > 0 && codes[0].rawValue) {
            setQueryInput(codes[0].rawValue);
            verifyPayload(codes[0].rawValue);
            stopCamera();
            return;
          }
        } catch {
          // Ignore single frame decode errors
        }
        if (streamRef.current) {
          requestAnimationFrame(scanLoop);
        }
      };
      requestAnimationFrame(scanLoop);
    } catch {
      setCameraError('Camera access denied or unavailable. Use manual verification below.');
      stopCamera();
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
            onClick={startCameraScan}
            className="btn-animated inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-bold text-white"
          >
            <Camera className="h-4 w-4 text-[#A3E635]" />
            Start Camera Scanner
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
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#7C3AED]/30 bg-black">
          <video
            ref={videoRef}
            className="mx-auto max-h-64 w-full object-cover"
            playsInline
            muted
          />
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
