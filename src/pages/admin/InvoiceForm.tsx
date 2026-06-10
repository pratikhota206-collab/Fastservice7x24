import React, { useState, useEffect, useRef } from 'react';
import { Invoice, InvoiceItem, AC_BRANDS, AC_TYPES } from '../../types';
import { generateNextInvoiceId, saveInvoice } from '../../lib/store';
import { ArrowLeft, Save, Printer, Plus, Trash2, CheckCircle2, MessageCircle } from 'lucide-react';
import CompanyLogo from '../../assets/images/logo.jpeg';

interface Props {
  existingInvoice?: Invoice;
  onBack: () => void;
}

export default function InvoiceForm({ existingInvoice, onBack }: Props) {
  const [isPreview, setIsPreview] = useState(false);
  
  const initialInvoice: Invoice = {
    id: '', // Will be generated
    customerName: '',
    phoneNumber: '',
    address: '',
    acBrand: AC_BRANDS[0],
    acType: AC_TYPES[0],
    modelNumber: '',
    items: [],
    serviceTotal: 0,
    partsTotal: 0,
    subtotal: 0,
    discount: 0,
    taxRate: 18, // default 18% GST
    taxAmount: 0,
    grandTotal: 0,
    status: 'Unpaid',
    paymentMethod: 'Cash',
    technicianName: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    warrantyExpiry: '',
    notes: 'Warranty void if physical damage occurs. Not valid for burned parts.'
  };

  const [invoice, setInvoice] = useState<Invoice>(existingInvoice || initialInvoice);

  useEffect(() => {
    if (!existingInvoice) {
      setInvoice(prev => ({ ...prev, id: generateNextInvoiceId() }));
    }
  }, [existingInvoice]);

  const calculateTotals = (items: InvoiceItem[], discount: number, taxRate: number) => {
    const serviceTotal = items.filter(i => i.type === 'service').reduce((s, i) => s + i.total, 0);
    const partsTotal = items.filter(i => i.type === 'part').reduce((s, i) => s + i.total, 0);
    const subtotal = serviceTotal + partsTotal;
    const afterDiscount = Math.max(0, subtotal - discount);
    const taxAmount = (afterDiscount * taxRate) / 100;
    const grandTotal = Math.round(afterDiscount + taxAmount);
    
    return { serviceTotal, partsTotal, subtotal, taxAmount, grandTotal };
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const updatedItems = [...invoice.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // Auto calculate row total
    if (field === 'quantity' || field === 'unitPrice') {
      updatedItems[index].total = updatedItems[index].quantity * updatedItems[index].unitPrice;
    }
    
    const totals = calculateTotals(updatedItems, invoice.discount, invoice.taxRate);
    setInvoice({ ...invoice, items: updatedItems, ...totals });
  };

  const addItem = (type: 'service' | 'part') => {
    const newItem: InvoiceItem = {
      id: Math.random().toString(36).substring(2, 9),
      name: '',
      description: '',
      quantity: 1,
      unitPrice: 0,
      total: 0,
      type
    };
    const updatedItems = [...invoice.items, newItem];
    const totals = calculateTotals(updatedItems, invoice.discount, invoice.taxRate);
    setInvoice({ ...invoice, items: updatedItems, ...totals });
  };

  const removeItem = (id: string) => {
    const updatedItems = invoice.items.filter(i => i.id !== id);
    const totals = calculateTotals(updatedItems, invoice.discount, invoice.taxRate);
    setInvoice({ ...invoice, items: updatedItems, ...totals });
  };

  const handleGlobalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    let finalValue: string | number = value;
    
    if (type === 'number') {
      finalValue = parseFloat(value) || 0;
    }

    const nextInvoice = { ...invoice, [name]: finalValue };
    if (name === 'discount' || name === 'taxRate') {
      const totals = calculateTotals(nextInvoice.items, Number(nextInvoice.discount), Number(nextInvoice.taxRate));
      setInvoice({ ...nextInvoice, ...totals });
    } else {
      setInvoice(nextInvoice);
    }
  };

  const handleSave = () => {
    saveInvoice(invoice);
    alert('Invoice saved successfully!');
    if (!existingInvoice) {
      onBack();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const shareWhatsApp = () => {
    const text = `Invoice from FastService 7x24%0AInvoice No: ${invoice.id}%0AAmount Due: ₹${invoice.grandTotal}%0AStatus: ${invoice.status}%0AThank you!`;
    window.open(`https://api.whatsapp.com/send?phone=91${invoice.phoneNumber}&text=${text}`, '_blank');
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="print-hidden sticky top-0 z-10 bg-white border-b border-slate-200 px-4 py-3 flex flex-wrap gap-4 items-center justify-between shadow-sm">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-medium">
          <ArrowLeft className="w-5 h-5" /> Back
        </button>
        <div className="flex gap-3">
          <button onClick={() => setIsPreview(!isPreview)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
            {isPreview ? 'Edit Form' : 'Preview Invoice'}
          </button>
          {isPreview && (
            <>
              <button onClick={shareWhatsApp} className="px-4 py-2 bg-green-50 text-green-600 border border-green-200 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-green-100">
                <MessageCircle className="w-4 h-4" /> Share
              </button>
              <button onClick={handlePrint} className="px-4 py-2 bg-blue-50 text-blue-600 border border-blue-200 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-100">
                <Printer className="w-4 h-4" /> Print PDF
              </button>
            </>
          )}
          {!isPreview && (
            <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 shadow-md">
              <Save className="w-4 h-4" /> Save Invoice
            </button>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-4 sm:p-8">
        
        {/* ==================================
            EDIT MODE
            ================================== */}
        {!isPreview && (
          <div className="bg-white rounded-2xl shadow border border-slate-200 p-6 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Customer Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Customer Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Customer Name</label>
                    <input type="text" name="customerName" value={invoice.customerName} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Phone Number</label>
                    <input type="tel" name="phoneNumber" value={invoice.phoneNumber} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Address</label>
                    <textarea name="address" value={invoice.address} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" rows={2} />
                  </div>
                </div>
              </div>

              {/* Invoice Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-800 border-b pb-2">Invoice Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Invoice No.</label>
                    <input type="text" value={invoice.id} disabled className="w-full border rounded p-2 text-sm bg-slate-50 text-slate-500 font-mono" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Date</label>
                    <input type="date" name="date" value={invoice.date} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Status</label>
                    <select name="status" value={invoice.status} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm">
                      <option value="Unpaid">Unpaid</option>
                      <option value="Partially Paid">Partially Paid</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Payment Method</label>
                    <input type="text" name="paymentMethod" value={invoice.paymentMethod || ''} placeholder="e.g. UPI, Cash" onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                  </div>
                </div>
              </div>
            </div>

            {/* AC Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 border-b pb-2">AC Unit Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Brand</label>
                  <select name="acBrand" value={invoice.acBrand} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm bg-white">
                    {AC_BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Type</label>
                  <select name="acType" value={invoice.acType} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm bg-white">
                    {AC_TYPES.map(t => <option key={t} value={t}>{t} AC</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 mb-1 block">Model No (Optional)</label>
                  <input type="text" name="modelNumber" value={invoice.modelNumber || ''} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-lg font-bold text-slate-800">Services & Parts</h3>
                <div className="flex gap-2">
                  <button onClick={() => addItem('service')} className="text-xs bg-blue-50 text-blue-600 px-3 py-1.5 rounded flex items-center gap-1 font-bold"><Plus className="w-3 h-3"/> Service</button>
                  <button onClick={() => addItem('part')} className="text-xs bg-teal-50 text-teal-700 px-3 py-1.5 rounded flex items-center gap-1 font-bold"><Plus className="w-3 h-3"/> Part</button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b text-left">
                      <th className="p-2 w-16">Type</th>
                      <th className="p-2">Description</th>
                      <th className="p-2 w-20">Qty</th>
                      <th className="p-2 w-28">Rate (₹)</th>
                      <th className="p-2 w-28">Total (₹)</th>
                      <th className="p-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.length === 0 && (
                      <tr><td colSpan={6} className="p-4 text-center text-slate-500 text-xs">No items added. Click buttons above to add services/parts.</td></tr>
                    )}
                    {invoice.items.map((item, index) => (
                      <tr key={item.id} className="border-b">
                         <td className="p-2">
                           <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${item.type === 'service' ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'}`}>
                             {item.type}
                           </span>
                         </td>
                         <td className="p-2 space-y-1">
                           <input type="text" placeholder="Item name" value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)} className="w-full border rounded px-2 py-1 text-xs" />
                           <input type="text" placeholder="Description (optional)" value={item.description} onChange={(e) => handleItemChange(index, 'description', e.target.value)} className="w-full border rounded px-2 py-1 text-[11px] text-slate-500" />
                         </td>
                         <td className="p-2">
                           <input type="number" min="1" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value)||0)} className="w-full border rounded px-2 py-1 text-xs" />
                         </td>
                         <td className="p-2">
                           <input type="number" min="0" value={item.unitPrice} onChange={(e) => handleItemChange(index, 'unitPrice', parseFloat(e.target.value)||0)} className="w-full border rounded px-2 py-1 text-xs" />
                         </td>
                         <td className="p-2 font-mono font-medium text-right">
                           ₹{item.total.toLocaleString()}
                         </td>
                         <td className="p-2 text-right">
                           <button onClick={() => removeItem(item.id)} className="text-rose-500 hover:bg-rose-50 p-1 rounded"><Trash2 className="w-4 h-4"/></button>
                         </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Calculations & Extra fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
               <div className="space-y-4">
                 <h4 className="font-bold text-sm text-slate-700">Addt'l Details</h4>
                 <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Technician Name</label>
                    <input type="text" name="technicianName" value={invoice.technicianName} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                 </div>
                 <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Warranty Expiry</label>
                    <input type="date" name="warrantyExpiry" value={invoice.warrantyExpiry || ''} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" />
                 </div>
                 <div>
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">Terms & Notes</label>
                    <textarea name="notes" value={invoice.notes} onChange={handleGlobalChange} className="w-full border rounded p-2 text-sm" rows={3} />
                 </div>
               </div>
               
               <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-4">Summary</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center text-slate-500">
                      <span>Service Total</span>
                      <span className="font-mono">₹{invoice.serviceTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-500">
                      <span>Parts Total</span>
                      <span className="font-mono">₹{invoice.partsTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center font-semibold text-slate-700 pt-2 border-t">
                      <span>Subtotal</span>
                      <span className="font-mono">₹{invoice.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-emerald-600">
                      <div className="flex items-center gap-2">
                        <span>Discount (-)</span>
                        <input type="number" name="discount" value={invoice.discount} onChange={handleGlobalChange} className="w-20 border rounded px-2 py-0.5 text-xs text-right bg-white" />
                      </div>
                      <span className="font-mono">-₹{(invoice.discount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-500">
                      <div className="flex items-center gap-2">
                        <span>Tax/GST (%)</span>
                        <input type="number" name="taxRate" value={invoice.taxRate} onChange={handleGlobalChange} className="w-16 border rounded px-2 py-0.5 text-xs text-right bg-white" />
                      </div>
                      <span className="font-mono">₹{invoice.taxAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t-2 border-slate-900 border-dashed text-lg font-black text-slate-900">
                      <span>GRAND TOTAL</span>
                      <span className="font-mono">₹{invoice.grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
               </div>
            </div>

          </div>
        )}

        {/* ==================================
            PREVIEW / PRINT A4 MODE
            ================================== */}
        {isPreview && (
          <div className="print-area bg-white p-8 max-w-4xl mx-auto shadow-2xl relative border">
            {/* Status Stamp */}
            {invoice.status === 'Paid' ? (
               <div className="absolute top-16 right-16 border-4 border-green-600 text-green-600 font-black text-3xl px-6 py-2 uppercase tracking-widest transform rotate-12 opacity-80 pointer-events-none">
                 PAID
               </div>
            ) : invoice.status === 'Partially Paid' ? (
               <div className="absolute top-16 right-16 border-4 border-amber-500 text-amber-500 font-black text-2xl px-4 py-2 uppercase tracking-widest transform rotate-12 opacity-80 pointer-events-none">
                 Partially Paid
               </div>
            ) : null}

            {/* Print Header */}
            <header className="flex justify-between items-start border-b-2 border-slate-900 pb-6 mb-8">
              <div className="flex items-center gap-4">
                <img src={CompanyLogo} alt="Logo" className="w-[95px] h-[95px] mt-1 object-contain rounded-xl border border-slate-200 bg-white" />
                <div>
                  <h1 className="text-3xl font-black text-slate-900 leading-none">FastService<span className="text-blue-600">7x24</span></h1>
                  <p className="font-semibold text-slate-500 mt-1">Professional AC Repair & Installation</p>
                  <p className="text-xs text-slate-500 mt-2 max-w-xs">Modipara Square, Sambalpur, Odisha 768002<br/>Ph: +91 9090219742 | Email: support@fastservice7x24.com</p>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-4xl font-black text-slate-200 uppercase tracking-tight mb-2">INVOICE</h2>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                  <span className="text-slate-500">Invoice No:</span>
                  <span className="font-bold font-mono">{invoice.id}</span>
                  <span className="text-slate-500">Date:</span>
                  <span className="font-bold">{new Date(invoice.date).toLocaleDateString()}</span>
                  <span className="text-slate-500">Status:</span>
                  <span className="font-bold">{invoice.status}</span>
                </div>
              </div>
            </header>

            {/* Bill To & AC Details */}
            <div className="flex flex-row justify-between mb-8 gap-8">
               <div className="flex-1">
                 <h3 className="text-xs uppercase font-bold text-slate-400 mb-2">Billed To:</h3>
                 <p className="font-bold text-slate-900 text-lg">{invoice.customerName || 'N/A'}</p>
                 <p className="text-sm text-slate-600 mt-1 whitespace-pre-wrap">{invoice.address || 'N/A'}</p>
                 <p className="text-sm text-slate-600 mt-1">Ph: {invoice.phoneNumber || 'N/A'}</p>
               </div>
               <div className="w-1/3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                 <h3 className="text-xs uppercase font-bold text-slate-400 mb-2">Asset Details:</h3>
                 <p className="text-sm font-semibold text-slate-800">{invoice.acBrand} {invoice.acType} AC</p>
                 {invoice.modelNumber && <p className="text-xs text-slate-500 mt-1">Model / S.N: {invoice.modelNumber}</p>}
                 {invoice.technicianName && <p className="text-xs text-slate-500 mt-2">Technician: {invoice.technicianName}</p>}
               </div>
            </div>

            {/* Itemized Table */}
            <table className="w-full mb-8 text-sm">
              <thead>
                <tr className="bg-slate-900 flex text-white font-bold rounded-t-lg items-center">
                  <th className="py-2.5 px-4 text-left w-12">#</th>
                  <th className="py-2.5 px-4 text-left flex-1">Description</th>
                  <th className="py-2.5 px-4 text-center w-24">Qty</th>
                  <th className="py-2.5 px-4 text-right w-32">Rate/Price</th>
                  <th className="py-2.5 px-4 text-right w-36">Total Amount</th>
                </tr>
              </thead>
              <tbody className="block">
                {invoice.items.length === 0 ? (
                  <tr className="flex border-b border-l border-r border-slate-200"><td className="p-4 text-center w-full">No items added.</td></tr>
                ) : (
                  invoice.items.map((item, idx) => (
                    <tr key={idx} className="flex border-b border-l border-r border-slate-200 items-start">
                      <td className="py-3 px-4 w-12 text-slate-500">{idx + 1}</td>
                      <td className="py-3 px-4 flex-1">
                        <div className="font-bold text-slate-800 flex items-center gap-2">
                           {item.name} 
                           {item.type === 'part' && <span className="px-1.5 py-0.5 bg-slate-100 text-[9px] uppercase tracking-wider rounded text-slate-500">Part</span>}
                        </div>
                        {item.description && <div className="text-xs text-slate-500 mt-1">{item.description}</div>}
                      </td>
                      <td className="py-3 px-4 w-24 text-center">{item.quantity}</td>
                      <td className="py-3 px-4 w-32 text-right">₹{item.unitPrice.toLocaleString()}</td>
                      <td className="py-3 px-4 w-36 text-right font-medium">₹{item.total.toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Calculations & Summary */}
            <div className="flex justify-end mb-16">
               <div className="w-1/2 space-y-2 text-sm border border-slate-200 rounded-lg p-4">
                  <div className="flex justify-between pb-1 border-b border-dashed border-slate-200 text-slate-600">
                    <span>Subtotal (Services + Parts)</span>
                    <span>₹{invoice.subtotal.toLocaleString()}</span>
                  </div>
                  {invoice.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-₹{invoice.discount.toLocaleString()}</span>
                    </div>
                  )}
                  {invoice.taxRate > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>GST / Tax ({invoice.taxRate}%)</span>
                      <span>₹{invoice.taxAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-2 border-t-2 border-slate-900 font-black text-xl text-slate-900">
                    <span>Total Amount DUE</span>
                    <span>₹{invoice.grandTotal.toLocaleString()}</span>
                  </div>
               </div>
            </div>

            {/* Footer / Terms */}
            <div className="flex justify-between items-end pt-8 border-t border-slate-200 text-sm">
              <div className="w-2/3 pr-8">
                <h4 className="font-bold text-slate-800 mb-1 text-xs uppercase">Terms & Conditions</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed whitespace-pre-wrap">
                  {invoice.notes}
                  {invoice.warrantyExpiry && `\nWarranty valid until: ${new Date(invoice.warrantyExpiry).toLocaleDateString()}`}
                  {'\n'}All disputes are subject to local jurisdiction only.
                </p>
              </div>
              <div className="text-center w-1/3">
                 <div className="h-16 border-b border-black mb-2 flex items-end justify-center">
                    {/* Placeholder for Signature */}
                    <span className="text-blue-900/30 font-[cursive] text-2xl -mb-2 rotate-[-5deg]">Authorized Sign</span>
                 </div>
                 <p className="font-bold uppercase text-[10px] tracking-widest text-slate-500">Authorized Signature</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
            box-shadow: none;
            padding: 0;
          }
          .print-hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
