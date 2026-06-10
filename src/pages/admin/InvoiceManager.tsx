import { useState, useEffect } from 'react';
import { Invoice } from '../../types';
import { getInvoices, deleteInvoice } from '../../lib/store';
import { FileText, Search, Plus, Filter, Edit, Printer, Trash2, Calendar } from 'lucide-react';
import InvoiceForm from './InvoiceForm';

export default function InvoiceManager() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingInvoice, setEditingInvoice] = useState<Invoice | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const loadData = () => {
    setInvoices(getInvoices());
  };

  useEffect(() => {
    loadData();
  }, [view]);

  const handleDelete = (id: string) => {
    if (deleteConfirmId === id) {
      deleteInvoice(id);
      loadData();
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
      setTimeout(() => {
        setDeleteConfirmId(current => current === id ? null : current);
      }, 4000);
    }
  };

  const handleEdit = (inv: Invoice) => {
    setEditingInvoice(inv);
    setView('form');
  };

  const handleCreate = () => {
    setEditingInvoice(undefined);
    setView('form');
  };

  const handlePrint = (inv: Invoice) => {
    setEditingInvoice(inv);
    setView('form'); 
    // The form view should have print logic or a mode for print.
    // For now, passing inv and switching to form view will let the admin print from there.
  };

  if (view === 'form') {
    return <InvoiceForm existingInvoice={editingInvoice} onBack={() => { setView('list'); loadData(); }} />;
  }

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = 
      inv.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      inv.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.phoneNumber.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).reverse(); // newest first

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-600" />
          Invoice Management
        </h2>
        <button 
          onClick={handleCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-md flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create New Invoice
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 mb-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by name, ID, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="relative w-full sm:w-48">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm appearance-none focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="Unpaid">Unpaid</option>
              <option value="Partially Paid">Partially Paid</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold rounded-tl-lg">Invoice ID</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-slate-500 font-medium">No invoices found.</p>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-mono font-medium text-blue-600">{inv.id}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold text-slate-800">{inv.customerName}</div>
                      <div className="text-xs text-slate-500">{inv.phoneNumber}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(inv.date).toLocaleDateString()}</div>
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-slate-800">
                      ₹{inv.grandTotal.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 rounded-md text-xs font-bold ${
                        inv.status === 'Paid' ? 'bg-green-100 text-green-700' :
                        inv.status === 'Unpaid' ? 'bg-rose-100 text-rose-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleEdit(inv)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded" title="Edit/View">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(inv.id)} 
                          className={`p-1.5 rounded transition-all flex items-center gap-1 ${
                            deleteConfirmId === inv.id 
                              ? 'bg-rose-600 text-white font-bold text-xs px-2 py-1 animate-pulse' 
                              : 'text-rose-600 hover:bg-rose-50'
                          }`} 
                          title={deleteConfirmId === inv.id ? "Click again to confirm delete" : "Delete"}
                        >
                          <Trash2 className="w-4 h-4" />
                          {deleteConfirmId === inv.id && <span className="font-sans text-[10px]">Confirm?</span>}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
