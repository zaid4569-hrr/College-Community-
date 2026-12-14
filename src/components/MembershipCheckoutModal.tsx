import { useState } from 'react';
import { CheckCircle2, CreditCard, QrCode, ShieldCheck, Smartphone, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface MembershipCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MembershipCheckoutModal({ isOpen, onClose }: MembershipCheckoutModalProps) {
  const { user, upgradeToPro, openAuthModal } = useApp();
  const [method, setMethod] = useState<'upi' | 'card' | 'student_id'>('upi');
  const [upiId, setUpiId] = useState('student@okaxis');
  const [studentIdInput, setStudentIdInput] = useState(user?.enrollmentNo || '');
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  if (!isOpen) return null;

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onClose();
      openAuthModal('signup');
      return;
    }
    setProcessing(true);
    setTimeout(() => {
      upgradeToPro();
      setProcessing(false);
      setCompleted(true);
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <button
          type="button"
          onClick={() => {
            setCompleted(false);
            onClose();
          }}
          aria-label="Close membership checkout"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0F172A]"
        >
          <X className="h-5 w-5" />
        </button>

        {completed ? (
          <div className="py-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#7C3AED]/15 text-[#0F172A]">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-[#0F172A]">
              Welcome to Titan Pro Pass!
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Your account ({user?.titanId}) is now upgraded for 1 year. Priority hackathon
              seating and verified Titan badge are active.
            </p>
            <button
              type="button"
              onClick={() => {
                setCompleted(false);
                onClose();
              }}
              className="mt-6 w-full rounded-full bg-[#0F172A] py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED]/15 px-2.5 py-1 text-[11px] font-bold text-[#0F172A]">
                <ShieldCheck className="h-3.5 w-3.5" />
                SRPCE Annual Membership
              </span>
              <h2 id="checkout-modal-title" className="mt-3 text-xl font-extrabold text-[#0F172A]">
                Titan Pro Pass — ₹199/year
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Simulated checkout for instant demo upgrade. Verify via UPI, Card, or SRPCE Student ID.
              </p>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMethod('upi')}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition ${
                  method === 'upi'
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="h-4 w-4" />
                UPI
              </button>
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition ${
                  method === 'card'
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="h-4 w-4" />
                Card
              </button>
              <button
                type="button"
                onClick={() => setMethod('student_id')}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-semibold transition ${
                  method === 'student_id'
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <QrCode className="h-4 w-4" />
                Student ID
              </button>
            </div>

            <form onSubmit={handleComplete} className="space-y-4">
              {method === 'upi' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    UPI ID (GPay / PhonePe / Paytm)
                  </label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              )}

              {method === 'card' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Demo Card Number
                    </label>
                    <input
                      type="text"
                      required
                      defaultValue="4242 •••• •••• 4242"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {method === 'student_id' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    SRPCE Enrollment / Cash Desk Receipt Code
                  </label>
                  <input
                    type="text"
                    required
                    value={studentIdInput}
                    onChange={(e) => setStudentIdInput(e.target.value)}
                    placeholder="SRPCE25CSE042"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 flex items-center justify-between">
                <span>Annual Titan Pro Pass</span>
                <span className="font-extrabold text-[#0F172A]">₹199.00</span>
              </div>

              <button
                type="submit"
                disabled={processing}
                className="w-full rounded-full bg-[#0F172A] py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {processing
                  ? 'Verifying & Upgrading...'
                  : user
                    ? 'Pay ₹199 & Activate Titan Pro'
                    : 'Sign Up & Activate Titan Pro'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
