export interface CustomerRequest {
  id: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  acBrand: string;
  acType: string;
  serviceNeeded: string;
  complaint: string;
  status: 'Pending' | 'Completed';
  createdAt: string;
  technicianAssigned?: string;
  notes?: string;
  utrNumber?: string;
  paymentStatus?: 'Unpaid' | 'Awaiting Verification' | 'Paid';
  collectedAmount?: number;
  materialsUsed?: string;
  
  // Custom booking update fields:
  city?: string;
  bookingChargePaid?: number;
  bookingStatus?: 'Booking Received' | 'Technician Assigned' | 'Technician On The Way' | 'Work Started' | 'Work Completed' | 'Cancelled';
  bookingId?: string;
  paymentReceiptImage?: string;
}

export interface InvoiceItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type: 'service' | 'part';
}

export interface Invoice {
  id: string; // e.g. FS-2026-0001
  requestId?: string; // Optional link to a service request
  
  customerName: string;
  phoneNumber: string;
  address: string;
  
  acBrand: string;
  acType: string;
  modelNumber?: string;
  
  items: InvoiceItem[];
  
  serviceTotal: number;
  partsTotal: number;
  subtotal: number;
  discount: number;
  taxRate: number; // e.g. 18 for 18% GST
  taxAmount: number;
  grandTotal: number;
  
  status: 'Unpaid' | 'Partially Paid' | 'Paid';
  paymentMethod?: string;
  
  technicianName: string;
  date: string;
  dueDate?: string;
  warrantyExpiry?: string;
  notes?: string;
}

export const AC_BRANDS = ['LG', 'Samsung', 'Daikin', 'Voltas', 'Hitachi', 'Panasonic', 'O General', 'Other'];
export const AC_TYPES = ['Split', 'Window', 'Cassette', 'Central'];
export const SERVICES = [
  'Visiting / Booking',
  'Water Servicing',
  'Foam Servicing',
  'Dismantle Servicing',
  'Un Installation (Basic)',
  'Installation (Standard)',
  'Gas Charging - R22',
  'Gas Charging - R32 / R410'
];
