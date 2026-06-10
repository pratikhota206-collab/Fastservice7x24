import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PaymentSuccess() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 min-h-[70vh]">
      <div className="bg-white p-10 rounded-2xl shadow-xl shadow-slate-100 border border-slate-200 flex flex-col items-center max-w-md w-full text-center">
        <CheckCircle2 className="w-20 h-20 text-green-500 mb-6" />
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-2">Payment Successful!</h1>
        <p className="text-slate-500 mb-8 leading-relaxed">
          Your booking fee has been processed. Our team will contact you shortly to confirm the appointment timings.
        </p>
        <Link 
          to="/"
          className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
