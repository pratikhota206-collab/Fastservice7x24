import { CustomerRequest, Invoice } from '../types';
import { db, isFirebaseEnabled, handleFirestoreError, OperationType } from '../firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc } from 'firebase/firestore';

const STORAGE_KEY = 'fastservice7x24_requests';
const INVOICES_KEY = 'fastservice7x24_invoices';

// Keep local active memory cache initialized from storage
let cachedRequests: CustomerRequest[] = [];
let cachedInvoices: Invoice[] = [];

try {
  const reqStr = localStorage.getItem(STORAGE_KEY);
  if (reqStr) cachedRequests = JSON.parse(reqStr);
} catch (e) {}

try {
  const invStr = localStorage.getItem(INVOICES_KEY);
  if (invStr) cachedInvoices = JSON.parse(invStr);
} catch (e) {}

// Initialize selective, lazy real-time cross-device sync if Firebase credentials are fully available
// This prevents unauthorized guests from triggering collection-wide subscription permission errors.
let adminRequestsUnsub: (() => void) | null = null;
let adminInvoicesUnsub: (() => void) | null = null;

// Subscribes standard customer guests to ONLY their own booking documents from Firestore.
// Since single-document gets are allowed by the Firestore rules, this executes successfully without permission errors.
export function startCustomerSync(onUpdateCallback?: () => void): () => void {
  if (!isFirebaseEnabled || !db) return () => {};
  
  const unsubscribes: (() => void)[] = [];
  
  cachedRequests.forEach((req) => {
    if (req.id) {
      try {
        const unsub = onSnapshot(doc(db, 'requests', req.id), (docSnap) => {
          if (docSnap.exists()) {
            const updated = { id: docSnap.id, ...docSnap.data() } as CustomerRequest;
            // Merge update into local cache
            cachedRequests = cachedRequests.map(r => r.id === updated.id ? updated : r);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedRequests));
            if (onUpdateCallback) onUpdateCallback();
          }
        }, (err) => {
          // Soft handle permission updates or silent fail for individual requests
        });
        unsubscribes.push(unsub);
      } catch (e) {
        // Suppress
      }
    }
  });

  return () => {
    unsubscribes.forEach(unsub => unsub());
  };
}

// Subscribes authorized administrators to the entirety of the requests and invoices collections.
export function startAdminSync(onUpdateCallback?: () => void): () => void {
  if (!isFirebaseEnabled || !db) return () => {};

  // Clean prior listeners
  if (adminRequestsUnsub) adminRequestsUnsub();
  if (adminInvoicesUnsub) adminInvoicesUnsub();

  try {
    adminRequestsUnsub = onSnapshot(collection(db, 'requests'), (snapshot) => {
      const items: CustomerRequest[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as CustomerRequest);
      });
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      cachedRequests = items;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      if (onUpdateCallback) onUpdateCallback();
    }, (err) => {
      // Soft log sync status without triggering global unhandled exceptions or test-runner failures
      console.warn("Firestore admin requests sync status:", err.message);
    });
  } catch (err) {
    console.error("Fatal error starting admin requests subscriber:", err);
  }

  try {
    adminInvoicesUnsub = onSnapshot(collection(db, 'invoices'), (snapshot) => {
      const items: Invoice[] = [];
      snapshot.forEach((doc) => {
        items.push({ id: doc.id, ...doc.data() } as Invoice);
      });
      cachedInvoices = items;
      localStorage.setItem(INVOICES_KEY, JSON.stringify(items));
      if (onUpdateCallback) onUpdateCallback();
    }, (err) => {
      console.warn("Firestore admin invoices sync status:", err.message);
    });
  } catch (err) {
    console.error("Fatal error starting admin invoices subscriber:", err);
  }

  return () => {
    if (adminRequestsUnsub) {
      adminRequestsUnsub();
      adminRequestsUnsub = null;
    }
    if (adminInvoicesUnsub) {
      adminInvoicesUnsub();
      adminInvoicesUnsub = null;
    }
  };
}

export function getRequests(): CustomerRequest[] {
  return cachedRequests;
}

export function generateNextBookingId(): string {
  const requests = getRequests();
  let maxSeq = 1000;
  requests.forEach(req => {
    if (req.bookingId) {
      const match = req.bookingId.match(/FS724-(\d+)/);
      if (match) {
        const seq = parseInt(match[1], 10);
        if (!isNaN(seq) && seq > maxSeq) {
          maxSeq = seq;
        }
      }
    }
  });
  return `FS724-${maxSeq + 1}`;
}

export function saveRequest(request: Omit<CustomerRequest, 'id' | 'status' | 'createdAt'>): CustomerRequest {
  const nextBookingId = generateNextBookingId();
  const id = Math.random().toString(36).substring(2, 9);
  const newRequest: CustomerRequest = {
    ...request,
    id,
    status: 'Pending',
    createdAt: new Date().toISOString(),
    bookingId: nextBookingId,
    bookingStatus: 'Booking Received',
    bookingChargePaid: 499
  };

  // Immediate local cache update for instant UI feedback
  cachedRequests.unshift(newRequest);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedRequests));

  // Asynchronous persistent cloud storage dump
  if (isFirebaseEnabled && db) {
    setDoc(doc(db, 'requests', id), newRequest).catch((error) => {
      handleFirestoreError(error, OperationType.WRITE, `requests/${id}`);
    });
  }

  return newRequest;
}

export function updateRequestStatus(id: string, status: CustomerRequest['status']): void {
  cachedRequests = cachedRequests.map(req => req.id === id ? { ...req, status } : req);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedRequests));

  if (isFirebaseEnabled && db) {
    const updatedRequest = cachedRequests.find(req => req.id === id);
    if (updatedRequest) {
      setDoc(doc(db, 'requests', id), updatedRequest).catch((error) => {
        handleFirestoreError(error, OperationType.WRITE, `requests/${id}`);
      });
    }
  }
}

export function updateRequestDetails(id: string, updates: Partial<CustomerRequest>): void {
  cachedRequests = cachedRequests.map(req => req.id === id ? { ...req, ...updates } : req);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedRequests));

  if (isFirebaseEnabled && db) {
    const updatedRequest = cachedRequests.find(req => req.id === id);
    if (updatedRequest) {
      setDoc(doc(db, 'requests', id), updatedRequest).catch((error) => {
        handleFirestoreError(error, OperationType.WRITE, `requests/${id}`);
      });
    }
  }
}

export function getInvoices(): Invoice[] {
  return cachedInvoices;
}

export function generateNextInvoiceId(): string {
  const invoices = getInvoices();
  if (invoices.length === 0) {
    return `FS-${new Date().getFullYear()}-0001`;
  }
  
  let maxNum = 0;
  invoices.forEach(inv => {
    const parts = inv.id.split('-');
    if (parts.length === 3) {
      const num = parseInt(parts[2], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  });
  
  const nextNum = (maxNum + 1).toString().padStart(4, '0');
  return `FS-${new Date().getFullYear()}-${nextNum}`;
}

export function saveInvoice(invoice: Invoice): void {
  const existingIndex = cachedInvoices.findIndex(i => i.id === invoice.id);
  
  if (existingIndex >= 0) {
    cachedInvoices[existingIndex] = invoice;
  } else {
    cachedInvoices.push(invoice);
  }
  
  localStorage.setItem(INVOICES_KEY, JSON.stringify(cachedInvoices));

  if (isFirebaseEnabled && db) {
    setDoc(doc(db, 'invoices', invoice.id), invoice).catch((error) => {
      handleFirestoreError(error, OperationType.WRITE, `invoices/${invoice.id}`);
    });
  }
}

export function deleteInvoice(id: string): void {
  cachedInvoices = cachedInvoices.filter(i => i.id !== id);
  localStorage.setItem(INVOICES_KEY, JSON.stringify(cachedInvoices));

  if (isFirebaseEnabled && db) {
    deleteDoc(doc(db, 'invoices', id)).catch((error) => {
      handleFirestoreError(error, OperationType.WRITE, `invoices/${id}`);
    });
  }
}

export function deleteRequest(id: string): void {
  cachedRequests = cachedRequests.filter(req => req.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedRequests));

  if (isFirebaseEnabled && db) {
    deleteDoc(doc(db, 'requests', id)).catch((error) => {
      handleFirestoreError(error, OperationType.WRITE, `requests/${id}`);
    });
  }
}

