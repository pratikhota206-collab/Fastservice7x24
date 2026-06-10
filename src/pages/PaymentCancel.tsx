import { XCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PaymentCancel() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 min-h-[70vh]">
      <div className="bg-white p-10 rounded-2xl shadow-xl shadow-slate-100 border border-slate-200 flex flex-col items-center max-w-md w-full text-center">
        <XCircle className="w-20 h-20 text-slate-300 mb-6" />
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Payment Cancelled</h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          Your payment was cancelled. Your service request has not been confirmed. Please try booking again.
        </p>
        <Link 
          to="/"
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" /> Go Back
        </Link>
      </div>
    </div>
  );
}
