import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel';
import { ShieldEllipsis } from 'lucide-react';
import CompanyLogo from './assets/images/logo.jpeg';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        {/* Top Urgent Bar */}
        <div className="bg-blue-700 text-white text-xs sm:text-sm py-2 px-4 sm:px-8 flex flex-wrap justify-between items-center gap-2 font-medium">
          <span className="truncate flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span> 24/7 Emergency AC Repair Available in Sambalpur</span>
          <div className="flex items-center gap-4">
            <a 
              href="tel:+919090219742" 
              className="px-3 py-1 bg-white/10 hover:bg-white/20 active:scale-95 text-amber-300 font-black text-sm sm:text-base rounded-lg border border-white/10 flex items-center gap-1.5 transition-all shadow-inner tracking-tight"
            >
              <span className="text-xs sm:text-sm">📞</span> +91 9090219742
            </a>
            <span className="opacity-80 hidden lg:block text-xs">📧 support@fastservice7x24.com</span>
          </div>
        </div>
        
        {/* Header */}
        <header className="min-h-24 py-3 border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-50 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full w-full">
            <div className="flex justify-between items-center h-full">
              <Link to="/" className="flex items-center gap-4 transition-transform hover:scale-[1.01] active:scale-95 group" id="header-logo-link">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/95 rounded-full border border-slate-200 shadow-md flex items-center justify-center shrink-0 overflow-hidden p-1.5" id="header-logo-container">
                  <img 
                    src={CompanyLogo} 
                    alt="FastService Logo" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "https://images.unsplash.com/photo-1621905252857-eadd4138e30b?auto=format&fit=crop&w=100&h=100&q=80";
                    }}
                    referrerPolicy="no-referrer"
                    id="header-logo-img"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl sm:text-3xl font-black tracking-tighter text-slate-900 leading-none">FastService<span className="text-blue-600">7x24</span></span>
                  <span className="text-[10px] sm:text-xs font-bold text-slate-400 tracking-wider uppercase mt-1">AC Professional Group</span>
                </div>
              </Link>
              <div className="flex items-center space-x-4">
                <Link 
                  to="/admin" 
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-blue-600 rounded-xl transition-all border border-slate-200/60 shadow-sm" 
                  title="Admin Dashboard (Authorized Staff Only)"
                >
                  <ShieldEllipsis className="w-4.5 h-4.5 shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Staff Portal</span>
                </Link>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/payment-cancel" element={<PaymentCancel />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
