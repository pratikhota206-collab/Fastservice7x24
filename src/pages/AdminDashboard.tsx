import React, { useState, useEffect } from 'react';
import { ShieldEllipsis, LayoutDashboard, FileText, ClipboardList, LogOut } from 'lucide-react';
import RequestsManager from './admin/RequestsManager';
import DashboardStats from './admin/DashboardStats';
import InvoiceManager from './admin/InvoiceManager';
import { auth, isFirebaseEnabled } from '../firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { startAdminSync } from '../lib/store';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'requests' | 'invoices'>('dashboard');

  useEffect(() => {
    // Check session
    if (sessionStorage.getItem('admin_session_auth_v3') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // Sync admin database collections whenever authenticated status is unlocked
  useEffect(() => {
    let unsub = () => {};
    if (isAuthenticated) {
      unsub = startAdminSync();
    }
    return () => unsub();
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Aiza4560') { // Simple demo password
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_session_auth_v3', 'true');
    } else {
      alert('Invalid Password');
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
      alert("Firebase connection could not be established. Please try PIN access.");
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Let the owner mail unlock full database cloud capabilities matching our Security Rules
      if (user.email === 'pratikhota206@gmail.com') {
        setIsAuthenticated(true);
        sessionStorage.setItem('admin_session_auth_v3', 'true');
      } else {
        alert(`Access Denied: Email address ${user.email} is not registered as an authorized administrator on the Cloud.`);
      }
    } catch (err: any) {
      console.warn("Google authentication warning:", err.message);
      // Fallback message
      alert("Authentication Failed. Please ensure your popup block is disabled or use the standard PIN code.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_session_auth_v3');
    if (auth) {
      auth.signOut().catch(() => {});
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-200 max-w-sm w-full text-center">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldEllipsis className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">Admin Access</h2>
          <p className="text-slate-500 mb-8 text-sm">Please enter the owner pin to access the dashboard and billing modules.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              placeholder="Enter PIN"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-center tracking-widest px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none font-mono text-lg"
              autoFocus
            />
            <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-orange-500 hover:to-orange-600 border border-transparent shadow-lg text-white font-bold py-3 rounded-xl transition-all">
              Verify & Enter
            </button>
          </form>

          {isFirebaseEnabled && (
            <div className="mt-6 pt-6 border-t border-slate-100 space-y-3">
              <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest">or Cloud Sync Access</span>
              <button 
                type="button"
                onClick={handleGoogleLogin}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 shadow-sm font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all text-sm active:scale-[0.99]"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google logo" className="w-4 h-4 shrink-0" />
                <span>Sign in with Google</span>
              </button>
              <p className="text-[10px] text-slate-400 font-bold leading-normal">
                Verifies owner account <b>pratikhota206@gmail.com</b> for cloud database administration.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 text-slate-300 md:min-h-screen flex flex-col print-hidden shrink-0">
        <div className="p-6 hidden md:block">
          <div className="flex items-center gap-3 text-white mb-1">
            <ShieldEllipsis className="w-6 h-6 text-blue-500" />
            <h1 className="text-xl font-bold tracking-tight">Admin Portal</h1>
          </div>
          <p className="text-xs text-slate-500">FastService Owner Panel</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 pb-4 pt-4 md:pt-0 overflow-x-auto md:overflow-visible flex flex-row md:flex-col shrink-0 gap-2 md:gap-0">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors shrink-0 md:shrink border ${
              activeTab === 'dashboard' ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20' : 'hover:bg-slate-800 border-transparent text-slate-400'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('invoices')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors shrink-0 md:shrink border ${
              activeTab === 'invoices' ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20' : 'hover:bg-slate-800 border-transparent text-slate-400'
            }`}
          >
            <FileText className="w-5 h-5" /> Invoices & Billing
          </button>
          <button 
            onClick={() => setActiveTab('requests')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors shrink-0 md:shrink border ${
              activeTab === 'requests' ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20' : 'hover:bg-slate-800 border-transparent text-slate-400'
            }`}
          >
            <ClipboardList className="w-5 h-5" /> Service Requests
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800 mt-auto hidden md:block">
          <button onClick={handleLogout} className="flex items-center gap-2 text-slate-500 hover:text-white px-4 py-2 w-full transition-colors text-sm font-medium">
            <LogOut className="w-4 h-4" /> Logout Instance
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 min-w-0 pb-20 md:pb-8">
         {activeTab === 'dashboard' && <DashboardStats />}
         {activeTab === 'invoices' && <InvoiceManager />}
         {activeTab === 'requests' && <RequestsManager />}
      </div>
    </div>
  );
}
