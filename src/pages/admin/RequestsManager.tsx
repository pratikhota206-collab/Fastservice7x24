import { useState, useEffect } from 'react';
import { CustomerRequest, SERVICES } from '../../types';
import { getRequests, updateRequestDetails, deleteRequest } from '../../lib/store';
import { 
  MapPin, 
  Phone, 
  User, 
  Calendar, 
  Tag, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  ClipboardList, 
  History, 
  UserCheck, 
  FileText, 
  Trash2,
  Search,
  Filter,
  SlidersHorizontal,
  Eye,
  Image as ImageIcon,
  X
} from 'lucide-react';

export default function RequestsManager() {
  const [requests, setRequests] = useState<CustomerRequest[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [expandedImage, setExpandedImage] = useState<string | null>(null);

  useEffect(() => {
    // Initial load
    setRequests(getRequests());

    // simple polling just in case new requests arrive (demo purpose)
    const interval = setInterval(() => {
      setRequests(getRequests());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleDeleteRequest = (id: string) => {
    if (deleteConfirmId === id) {
      deleteRequest(id);
      setRequests(getRequests());
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
      // Auto-cancel after 4 seconds
      setTimeout(() => {
        setDeleteConfirmId(current => current === id ? null : current);
      }, 4000);
    }
  };

  const handleBookingStatusChange = (id: string, newBookingStatus: CustomerRequest['bookingStatus']) => {
    // Synchronize legacy active vs complete tabs with the highly granular status
    const isCompleted = newBookingStatus === 'Work Completed' || newBookingStatus === 'Cancelled';
    const legacyStatus = isCompleted ? 'Completed' : 'Pending';

    updateRequestDetails(id, { 
      bookingStatus: newBookingStatus, 
      status: legacyStatus 
    });
    setRequests(getRequests());
  };

  const handleDetailsChange = (id: string, field: keyof CustomerRequest, value: any) => {
    updateRequestDetails(id, { [field]: value });
    setRequests(getRequests());
  };

  const getBookingStatusColor = (status: string) => {
    switch(status) {
      case 'Booking Received': return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'Technician Assigned': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Technician On The Way': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Work Started': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Work Completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled': return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // Filter requests based on search term, status filter, and service filter
  const filteredRequests = requests.filter(r => {
    const bId = r.bookingId || '';
    const name = r.fullName || '';
    const phone = r.phoneNumber || '';
    const addr = r.address || '';
    const cityVal = r.city || '';
    
    const searchString = `${bId} ${name} ${phone} ${addr} ${cityVal}`.toLowerCase();
    const matchesSearch = searchString.includes(searchTerm.trim().toLowerCase());

    const currentBookingStatus = r.bookingStatus || 'Booking Received';
    const matchesStatus = statusFilter === 'All' || currentBookingStatus === statusFilter;

    const matchesService = serviceFilter === 'All' || r.serviceNeeded === serviceFilter;

    return matchesSearch && matchesStatus && matchesService;
  });

  const activeRequests = filteredRequests.filter(r => r.status !== 'Completed');
  const completedRequests = filteredRequests.filter(r => r.status === 'Completed');

  const counts = {
    pending: requests.filter(r => r.status === 'Pending').length,
    completed: requests.filter(r => r.status === 'Completed').length,
    total: requests.length
  };

  const BOOKING_STATUSES: CustomerRequest['bookingStatus'][] = [
    'Booking Received',
    'Technician Assigned',
    'Technician On The Way',
    'Work Started',
    'Work Completed',
    'Cancelled'
  ];

  return (
    <div className="space-y-6">
      {/* Header Cards with Stats Dashboard */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Service Requests & Bookings</h2>
          <p className="text-slate-500 mt-1">Manage service bookings, technicians, ledgers, and live update states.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total</span>
            <span className="text-xl font-bold text-slate-900">{counts.total}</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs text-amber-600 font-bold uppercase tracking-wider">Active</span>
            <span className="text-xl font-bold text-amber-700">{counts.pending}</span>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 flex flex-col items-center">
            <span className="text-xs text-green-600 font-bold uppercase tracking-wider">History</span>
            <span className="text-xl font-bold text-green-700">{counts.completed}</span>
          </div>
        </div>
      </div>

      {/* Advanced Search & Filtering Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 md:p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-slate-800 font-extrabold text-xs uppercase tracking-widest border-b border-slate-100 pb-2">
          <SlidersHorizontal className="w-4 h-4 text-blue-600" />
          <span>Search & Filter Bookings</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Real-time search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />
            <input 
              type="text"
              placeholder="Search by Booking ID, Name, Phone, PIN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-slate-50/50 border border-slate-200 rounded-xl focus:border-blue-500 focus:bg-white outline-none font-medium placeholder-slate-400 transition-all"
            />
          </div>

          {/* Booking granular status select filter */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-extrabold text-slate-500 shrink-0 uppercase tracking-wider text-[10px]">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-slate-800 font-bold cursor-pointer"
            >
              <option value="All">All Booking Statuses</option>
              {BOOKING_STATUSES.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
          </div>

          {/* Service type select filter */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-extrabold text-slate-500 shrink-0 uppercase tracking-wider text-[10px]">Service:</span>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-slate-800 font-bold cursor-pointer"
            >
              <option value="All">All Service Options</option>
              {SERVICES.map(service => (
                <option key={service} value={service}>{service}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('active')}
          className={`pb-4 px-4 font-semibold text-sm flex items-center gap-2 transition-colors relative ${activeTab === 'active' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <ClipboardList className="w-4 h-4" />
          Active Requests ({activeRequests.length})
          {activeTab === 'active' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></div>}
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pb-4 px-4 font-semibold text-sm flex items-center gap-2 transition-colors relative ${activeTab === 'history' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <History className="w-4 h-4" />
          Service & Cancelled History ({completedRequests.length})
          {activeTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full"></div>}
        </button>
      </div>

      {/* Database Booking List Block */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {activeTab === 'active' && (
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-bold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Customer & Booking Details</th>
                  <th className="px-6 py-4">Service Options</th>
                  <th className="px-6 py-4">Technician, Ledger & Notes</th>
                  <th className="px-6 py-4 w-48">Booking Status</th>
                </tr>
              </thead>
              <tbody>
                {activeRequests.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center py-6">
                        <Clock className="w-12 h-12 text-slate-300 mb-3" />
                        <p className="text-base font-semibold text-slate-800">No active bookings found</p>
                        <p className="text-xs text-slate-500 mt-0.5">Try altering your search text or filter settings above.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  [...activeRequests].reverse().map((req) => (
                    <tr key={req.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 align-top max-w-xs">
                        {/* Booking ID Header Tag */}
                        <div className="flex flex-wrap items-center gap-2 mb-2 pt-0.5">
                          <span className="font-mono bg-blue-100 text-blue-800 text-[10px] font-black tracking-wider px-2 py-0.5 rounded-md border border-blue-200 uppercase whitespace-nowrap">
                            🛡️ {req.bookingId || "FS724-NEW"}
                          </span>
                        </div>

                        <div className="font-semibold text-slate-900 flex items-center gap-2 mb-1">
                          <User className="w-4 h-4 text-slate-400 shrink-0" />
                          {req.fullName}
                        </div>
                        <div className="text-slate-600 flex items-center gap-2 mb-1.5 text-xs font-medium">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {req.phoneNumber}
                        </div>
                        <div className="text-slate-500 flex items-start gap-2 text-xs leading-relaxed">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium">{req.address}</p>
                            <p className="font-semibold text-slate-800 text-[11px]">{req.city}</p>
                          </div>
                        </div>

                        {/* Created time */}
                        <div className="text-slate-400 flex items-center gap-1.5 text-xs mt-3 font-mono">
                          <Clock className="w-3 h-3" />
                          <span>Booked: </span>
                          <span>
                            {new Date(req.createdAt).toLocaleString(undefined, { 
                              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                          </span>
                        </div>

                        {/* Booking Fee verification */}
                        <div className="mt-3">
                          {req.paymentStatus === 'Paid' ? (
                            <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-150 text-xs inline-block w-full">
                              <div className="flex items-center justify-between gap-2 border-b border-emerald-100 pb-1 mb-1">
                                <span className="font-black text-[9px] uppercase tracking-wider text-emerald-700">💰 Fee: PAID & VERIFIED</span>
                                <button
                                  type="button"
                                  onClick={() => handleDetailsChange(req.id, 'paymentStatus', 'Unpaid')}
                                  className="text-[9px] font-black text-rose-600 hover:underline shrink-0 uppercase tracking-widest"
                                >
                                  Revert
                                </button>
                              </div>
                              {req.utrNumber && (
                                <p className="font-mono font-black text-[10px] select-all">UTR: {req.utrNumber}</p>
                              )}
                              {req.paymentReceiptImage && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedImage(req.paymentReceiptImage!)}
                                  className="mt-1.5 flex items-center justify-center gap-1 w-full bg-emerald-100 text-emerald-800 hover:bg-emerald-200 font-extrabold py-1 px-1.5 rounded-lg text-[9px] uppercase tracking-widest transition-colors shadow-sm"
                                >
                                  <Eye className="w-2.5 h-2.5" />
                                  <span>View Receipt</span>
                                </button>
                              )}
                            </div>
                          ) : req.utrNumber || req.paymentStatus === 'Awaiting Verification' ? (
                            <div className="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs inline-block w-full text-left">
                              <span className="font-black text-[9px] uppercase tracking-wider text-amber-700 font-sans block mb-1">💳 Fee: Awaiting Verification</span>
                              <p className="font-mono font-black text-[10px] select-all">UTR: {req.utrNumber}</p>
                              
                              {req.paymentReceiptImage && (
                                <button
                                  type="button"
                                  onClick={() => setExpandedImage(req.paymentReceiptImage!)}
                                  className="my-1.5 flex items-center justify-center gap-1 w-full bg-indigo-50 border border-indigo-250 hover:bg-indigo-100 text-indigo-700 font-extrabold py-1 px-1.5 rounded-lg text-[9px] uppercase tracking-widest transition-all shadow-sm"
                                >
                                  <ImageIcon className="w-2.5 h-2.5 text-indigo-500 hover:scale-105" />
                                  <span>View Screenshot</span>
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handleDetailsChange(req.id, 'paymentStatus', 'Paid')}
                                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold py-1 px-2 rounded-lg text-[9px] uppercase tracking-widest transition-colors text-center shadow-sm"
                              >
                                Approve Payment (₹499)
                              </button>
                            </div>
                          ) : (
                            <div className="px-2.5 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200 text-xs inline-block w-full text-left">
                              <span className="font-black text-[9px] uppercase tracking-wider text-slate-500 font-sans block mb-1">💳 Fee: UNPAID</span>
                              <button
                                type="button"
                                onClick={() => handleDetailsChange(req.id, 'paymentStatus', 'Paid')}
                                className="w-full bg-slate-700 hover:bg-slate-800 text-white font-extrabold py-1 px-2 rounded-lg text-[9px] uppercase tracking-widest transition-colors text-center shadow-sm"
                              >
                                Mark as Paid
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-top">
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                            {req.acBrand}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-100">
                            {req.acType} AC
                          </span>
                        </div>
                        <div className="font-bold text-slate-800 flex items-center gap-1.5 mt-2 text-xs uppercase tracking-wider">
                          <Tag className="w-4 h-4 text-blue-500 shrink-0" />
                          {req.serviceNeeded}
                        </div>
                        <div className="text-slate-600 bg-slate-50 p-2.5 mt-2.5 rounded-xl text-xs border border-slate-100 whitespace-pre-wrap max-w-sm">
                          {req.complaint || <span className="italic text-slate-400">No customer complaint notes specified</span>}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-top">
                        <div className="space-y-3 max-w-xs text-left">
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              <UserCheck className="w-3.5 h-3.5" />
                              Assigned Technician
                            </label>
                            <input 
                              type="text" 
                              placeholder="E.g. John Doe"
                              value={req.technicianAssigned || ''}
                              onChange={(e) => handleDetailsChange(req.id, 'technicianAssigned', e.target.value)}
                              className="text-xs px-2.5 py-1.5 border border-slate-200 bg-white/70 hover:bg-slate-50 focus:bg-white rounded-lg focus:border-blue-500 outline-none w-full font-semibold"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5" />
                              Technical Notes
                            </label>
                            <textarea 
                              placeholder="E.g. Replaced capacitor, refilled gas."
                              value={req.notes || ''}
                              rows={2}
                              onChange={(e) => handleDetailsChange(req.id, 'notes', e.target.value)}
                              className="text-xs px-2.5 py-1.5 border border-slate-200 bg-white/70 hover:bg-slate-50 focus:bg-white rounded-lg focus:border-blue-500 outline-none w-full resize-none font-semibold"
                            />
                          </div>

                          {req.paymentStatus === 'Paid' ? (
                            <div className="bg-gradient-to-br from-indigo-50/40 to-slate-50 p-3 rounded-xl border border-indigo-150 space-y-2 pt-2 text-left mt-2 shadow-sm">
                              <div className="text-[9px] font-black text-indigo-950 uppercase tracking-widest border-b border-indigo-100/60 pb-1 flex items-center gap-1">
                                <span>📒 OWNER PERSONAL LEDGER</span>
                              </div>
                              
                              <div className="space-y-0.5">
                                <label className="text-[9px] font-extrabold text-slate-600 uppercase tracking-wider block">
                                  Collected Amount (₹)
                                </label>
                                <div className="relative rounded-md shadow-sm">
                                  <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-xs font-bold text-slate-400">
                                    ₹
                                  </span>
                                  <input
                                    type="number"
                                    placeholder="E.g. 1200"
                                    value={req.collectedAmount ?? ''}
                                    onChange={(e) => handleDetailsChange(req.id, 'collectedAmount', e.target.value ? Number(e.target.value) : undefined)}
                                    className="w-full text-xs pl-6 pr-2 py-1 bg-white border border-slate-200 rounded-md focus:border-indigo-500 outline-none text-slate-800 font-bold"
                                  />
                                </div>
                              </div>

                              <div className="space-y-0.5">
                                <label className="text-[9px] font-extrabold text-slate-600 uppercase tracking-wider block">
                                  Materials / Parts Code
                                </label>
                                <input
                                  type="text"
                                  placeholder="E.g. 1.5 ton copper pipe, bracket"
                                  value={req.materialsUsed || ''}
                                  onChange={(e) => handleDetailsChange(req.id, 'materialsUsed', e.target.value)}
                                  className="w-full text-xs px-2 py-1 bg-white border border-slate-200 rounded-md focus:border-indigo-500 outline-none text-slate-800 placeholder-slate-400 font-semibold"
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="text-[9px] font-semibold text-slate-400 italic pt-1 text-center bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                              ℹ️ Ledger lock. Verify booking invoice fee first to enter custom amounts.
                            </div>
                          )}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-top">
                        <div className="flex flex-col gap-2">
                          <select 
                            value={req.bookingStatus || 'Booking Received'}
                            onChange={(e) => handleBookingStatusChange(req.id, e.target.value as CustomerRequest['bookingStatus'])}
                            className={`font-black text-xs rounded-xl border-2 px-3 py-2 pr-8 outline-none cursor-pointer appearance-none transition-all ${getBookingStatusColor(req.bookingStatus || 'Booking Received')}`}
                            style={{
                               backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23475569%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                               backgroundRepeat: 'no-repeat',
                               backgroundPosition: 'right .7rem top 50%',
                               backgroundSize: '.65rem auto'
                            }}
                          >
                            {BOOKING_STATUSES.map(stat => (
                              <option key={stat} value={stat} className="bg-white text-slate-800 font-semibold">{stat}</option>
                            ))}
                          </select>
                          
                          <button
                            onClick={() => handleDeleteRequest(req.id)}
                            className={`w-full flex items-center justify-center gap-1.5 px-3 py-1.5 font-extrabold text-xs rounded-xl border transition-all active:scale-[0.98] ${
                              deleteConfirmId === req.id
                                ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600 animate-pulse'
                                : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                            }`}
                            title={deleteConfirmId === req.id ? "Click again to confirm delete" : "Delete Request"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{deleteConfirmId === req.id ? 'Confirm?' : 'Delete'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="overflow-x-auto font-sans">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase text-xs font-bold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4">Customer & Booking Details</th>
                  <th className="px-6 py-4">Appliance & Service Details</th>
                  <th className="px-6 py-4 text-left">Technician & Ledger details</th>
                  <th className="px-6 py-4 w-48 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {completedRequests.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center py-6">
                        <CheckCircle2 className="w-12 h-12 text-slate-300 mb-3 animate-pulse" />
                        <p className="text-base font-semibold text-slate-800 font-sans">No completion or cancelled records found</p>
                        <p className="text-xs text-slate-500 mt-0.5">Records migrate into History when updated to 'Work Completed' or 'Cancelled'.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  [...completedRequests].reverse().map((req) => (
                    <tr key={req.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 align-top max-w-xs">
                        {/* Booking ID Header Tag */}
                        <div className="flex flex-wrap items-center gap-2 mb-2 pt-0.5">
                          <span className="font-mono bg-blue-100 text-blue-850 text-[10px] font-black tracking-wider px-2 py-0.5 rounded-md border border-blue-200 uppercase whitespace-nowrap">
                            🛡️ {req.bookingId || "FS724-NEW"}
                          </span>
                          <span className={`font-black text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md border-2 whitespace-nowrap ${getBookingStatusColor(req.bookingStatus || 'Work Completed')}`}>
                            {req.bookingStatus || 'Work Completed'}
                          </span>
                        </div>

                        <div className="font-bold text-slate-900 flex items-center gap-2 mb-1">
                          <User className="w-4 h-4 text-slate-400 shrink-0" />
                          {req.fullName}
                        </div>
                        <div className="text-slate-600 flex items-center gap-2 mb-1.5 text-xs font-semibold">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {req.phoneNumber}
                        </div>
                        <div className="text-slate-500 flex items-start gap-2 text-xs">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <div>
                            <p>{req.address}</p>
                            <p className="font-semibold text-slate-800 text-[11px]">{req.city}</p>
                          </div>
                        </div>

                        <div className="text-slate-400 flex items-center gap-1.5 text-xs mt-3 font-mono">
                          <Calendar className="w-3 h-3" />
                          <span>Booked Date: </span>
                          <span>
                            {new Date(req.createdAt).toLocaleString(undefined, { 
                              month: 'short', day: 'numeric', year: 'numeric' 
                            })}
                          </span>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-top">
                        <div className="font-bold text-slate-800 flex items-center gap-1.5 mb-2.5 text-xs uppercase tracking-wider">
                          <Tag className="w-4 h-4 text-blue-500 shrink-0" />
                          {req.serviceNeeded}
                        </div>
                        <div className="flex flex-col gap-1 text-xs">
                          <span className="text-slate-600">
                            <strong>Brand:</strong> {req.acBrand}
                          </span>
                          <span className="text-slate-600">
                            <strong>Type:</strong> {req.acType} AC
                          </span>
                        </div>
                        <div className="text-slate-600 bg-slate-50 p-2.5 mt-2.5 rounded-xl text-xs border border-slate-100 whitespace-pre-wrap max-w-sm">
                          {req.complaint || <span className="italic text-slate-400">No customer notes specified</span>}
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-top min-w-[280px]">
                        <div className="space-y-3">
                          <div className="space-y-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              <UserCheck className="w-3.5 h-3.5" />
                              Technician assigned
                            </span>
                            <input 
                              type="text" 
                              placeholder="E.g. John Doe"
                              value={req.technicianAssigned || ''}
                              onChange={(e) => handleDetailsChange(req.id, 'technicianAssigned', e.target.value)}
                              className="text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none w-full font-semibold"
                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5" />
                              Technical History Remarks
                            </span>
                            <textarea 
                              placeholder="E.g. Replaced compressor valve..."
                              value={req.notes || ''}
                              rows={2}
                              onChange={(e) => handleDetailsChange(req.id, 'notes', e.target.value)}
                              className="text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg outline-none w-full resize-none font-semibold"
                            />
                          </div>

                          <div className="pt-2 border-t border-dashed border-slate-200 mt-2 space-y-2">
                            <div className="text-[9px] font-black text-indigo-950 uppercase tracking-widest block">
                              💰 LEDGER & PARTS RECORDS
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">Collected (₹)</label>
                                <input 
                                  type="number" 
                                  placeholder="Amount"
                                  value={req.collectedAmount ?? ''}
                                  onChange={(e) => handleDetailsChange(req.id, 'collectedAmount', e.target.value ? Number(e.target.value) : undefined)}
                                  className="text-xs px-2 py-1 border border-slate-200 w-full rounded focus:border-indigo-500 outline-none font-bold text-slate-800 bg-white"
                                />
                              </div>
                              <div>
                                <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">Materials Code</label>
                                <input 
                                  type="text" 
                                  placeholder="Used parts"
                                  value={req.materialsUsed || ''}
                                  onChange={(e) => handleDetailsChange(req.id, 'materialsUsed', e.target.value)}
                                  className="text-xs px-2 py-1 border border-slate-200 w-full rounded focus:border-indigo-500 outline-none font-semibold text-slate-800 bg-white"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      <td className="px-6 py-4 align-top text-right">
                        <div className="flex flex-col gap-2 items-end justify-end">
                          <select 
                            value={req.bookingStatus || 'Work Completed'}
                            onChange={(e) => handleBookingStatusChange(req.id, e.target.value as CustomerRequest['bookingStatus'])}
                            className={`font-black text-xs rounded-xl border-2 px-3 py-2 pr-8 outline-none cursor-pointer appearance-none text-right transition-all w-40 ${getBookingStatusColor(req.bookingStatus || 'Work Completed')}`}
                            style={{
                               backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23475569%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E")`,
                               backgroundRepeat: 'no-repeat',
                               backgroundPosition: 'right .7rem top 50%',
                               backgroundSize: '.65rem auto'
                            }}
                          >
                            {BOOKING_STATUSES.map(stat => (
                              <option key={stat} value={stat} className="bg-white text-slate-800 font-semibold">{stat}</option>
                            ))}
                          </select>
                          
                          <button
                            onClick={() => handleDeleteRequest(req.id)}
                            className={`flex items-center justify-center gap-1.5 px-3 py-1.5 font-extrabold text-xs rounded-xl border transition-all active:scale-[0.98] w-40 ${
                              deleteConfirmId === req.id
                                ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600 animate-pulse'
                                : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                            }`}
                            title={deleteConfirmId === req.id ? "Click again to confirm delete" : "Delete Request"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{deleteConfirmId === req.id ? 'Confirm?' : 'Delete'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Expanded payment receipt screenshot modal */}
      {expandedImage && (
        <div 
          className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setExpandedImage(null)}
        >
          <div className="relative max-w-2xl max-h-[90vh] bg-slate-900 p-2 rounded-2xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setExpandedImage(null)}
              className="absolute top-4 right-4 bg-slate-950 hover:bg-slate-800 text-white rounded-full p-2 border border-slate-800 shadow-md transition-all hover:scale-105 active:scale-95"
              title="Close Panel"
            >
              <X className="w-4 h-4 text-slate-300" />
            </button>
            <img 
              src={expandedImage} 
              alt="Expanded customer payment receipt" 
              className="max-w-full max-h-[80vh] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-3 text-center text-xs font-bold text-slate-400 uppercase tracking-widest pb-1 font-sans">
              🧾 Customer UPI Transaction Screenshot Receipt
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
