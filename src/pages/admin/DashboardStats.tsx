import { useState, useEffect } from 'react';
import { CustomerRequest, Invoice } from '../../types';
import { getRequests, getInvoices } from '../../lib/store';
import { IndianRupee, Users, ClipboardList, CheckCircle2, FileText, IndianRupeeIcon, AlertCircle } from 'lucide-react';

export default function DashboardStats() {
  const [requests, setRequests] = useState<CustomerRequest[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    setRequests(getRequests());
    setInvoices(getInvoices());
  }, []);

  const totalRevenue = invoices
    .filter(inv => inv.status === 'Paid')
    .reduce((sum, inv) => sum + inv.grandTotal, 0);

  const pendingRevenue = invoices
    .filter(inv => inv.status !== 'Paid')
    .reduce((sum, inv) => sum + inv.grandTotal, 0);

  const thisMonthStr = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  
  const monthlyRevenue = invoices
    .filter(inv => inv.status === 'Paid' && inv.date.startsWith(thisMonthStr))
    .reduce((sum, inv) => sum + inv.grandTotal, 0);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRevenue = invoices
    .filter(inv => inv.status === 'Paid' && inv.date === todayStr)
    .reduce((sum, inv) => sum + inv.grandTotal, 0);

  const totalCustomers = new Set([...requests.map(r => r.phoneNumber), ...invoices.map(i => i.phoneNumber)]).size;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Financial Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2 font-medium">
            <div className="p-2 bg-green-100 text-green-600 rounded-lg"><IndianRupeeIcon className="w-5 h-5" /></div>
            Total Revenue
          </div>
          <div className="text-3xl font-black text-slate-800">₹{totalRevenue.toLocaleString()}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2 font-medium">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><IndianRupeeIcon className="w-5 h-5" /></div>
            This Month
          </div>
          <div className="text-3xl font-black text-slate-800">₹{monthlyRevenue.toLocaleString()}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2 font-medium">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg"><AlertCircle className="w-5 h-5" /></div>
            Pending Payments
          </div>
          <div className="text-3xl font-black text-slate-800">₹{pendingRevenue.toLocaleString()}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 text-slate-500 mb-2 font-medium">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg"><Users className="w-5 h-5" /></div>
            Total Customers
          </div>
          <div className="text-3xl font-black text-slate-800">{totalCustomers}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="bg-slate-900 border-t-4 border-orange-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
             <IndianRupeeIcon className="w-24 h-24" />
           </div>
           <h3 className="text-lg font-bold text-slate-300 mb-2 relative z-10">Today's Revenue</h3>
           <div className="text-4xl font-black text-white relative z-10">₹{todayRevenue.toLocaleString()}</div>
           <p className="text-slate-400 mt-2 text-sm relative z-10">Revenue collected from invoices dated {new Date().toLocaleDateString()}</p>
         </div>

         <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="space-y-4">
               <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Service Metrics</h3>
               <div className="flex items-center gap-6">
                 <div>
                   <div className="text-2xl font-bold text-slate-800">{requests.length}</div>
                   <div className="text-xs text-slate-500">Total Leads</div>
                 </div>
                 <div>
                   <div className="text-2xl font-bold text-blue-600">{invoices.length}</div>
                   <div className="text-xs font-semibold text-blue-500">Invoices Generated</div>
                 </div>
                 <div>
                   <div className="text-2xl font-bold text-green-600">{invoices.filter(i => i.status === 'Paid').length}</div>
                   <div className="text-xs font-semibold text-green-600">Paid Invoices</div>
                 </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
