import React, { useState, useRef, useEffect } from 'react';
import Chatbot from '../components/Chatbot';
import { AC_BRANDS, AC_TYPES, SERVICES } from '../types';
import { saveRequest, getRequests, updateRequestDetails, startCustomerSync } from '../lib/store';
import { 
  Wrench, 
  MapPin, 
  PhoneCall, 
  Clock, 
  CheckCircle2, 
  Snowflake,
  Fan,
  Droplets,
  MessageCircle,
  PenTool,
  ShieldCheck,
  Star,
  Sparkles,
  ThumbsUp,
  UploadCloud,
  FileImage,
  X,
  Image as ImageIcon
} from 'lucide-react';
import CompanyLogo from '../assets/images/logo.jpeg';
import ServicePhoto1 from '../assets/images/whatsapp_image_1.jpeg';
import ServicePhoto2 from '../assets/images/whatsapp_image_2.jpeg';
import RecentWorkVideo from '../assets/videos/recent_work_video.mp4';
import RecentWorkVideo2 from '../assets/videos/WhatsApp Video 2026-06-07 at 20.03.08.mp4';
import Work5Video from '../assets/videos/work5.mp4';
import Work6Video from '../assets/videos/work6.mp4';

export default function Home() {
  const formRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    address: '',
    city: 'Sambalpur',
    acBrand: AC_BRANDS[0],
    acType: AC_TYPES[0],
    serviceNeeded: SERVICES[0],
    complaint: ''
  });
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'typing' | 'paid'>('idle');
  const [showCustomerList, setShowCustomerList] = useState(false);
  const [dynamicRequests, setDynamicRequests] = useState<any[]>([]);
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null);
  const [savedBooking, setSavedBooking] = useState<any>(null);
  const [utrNumber, setUtrNumber] = useState('');
  const [utrError, setUtrError] = useState('');
  const [paymentReceiptImage, setPaymentReceiptImage] = useState<string>('');
  const [isDraggingScreen, setIsDraggingScreen] = useState(false);

  useEffect(() => {
    setDynamicRequests(getRequests());
    
    // Subscribe to changes for standard visitor's own requests
    const unsub = startCustomerSync(() => {
      setDynamicRequests(getRequests());
    });
    
    return () => unsub();
  }, []);

  const getWhatsAppMessage = (data: typeof formData) => {
    const text = `*🆕 NEW SERVICE BOOKING REQUEST*
-----------------------------
*🔢 Booking ID:* ${savedBooking?.bookingId || "Pending"}
*👤 Name:* ${data.fullName}
*📞 Phone:* ${data.phoneNumber}
*📍 Address:* ${data.address}
*🌆 City:* ${data.city}
*🏷️ Brand:* ${data.acBrand}
*⚙️ Type:* ${data.acType}
*🛠️ Service Needed:* ${data.serviceNeeded}
*📝 Complaint/Problem:* ${data.complaint ? data.complaint : "None specified"}
-----------------------------
_Sent from FastService7x24 portal_`;
    return encodeURIComponent(text);
  };

  const triggerWhatsAppTransfer = (data: typeof formData) => {
    const message = getWhatsAppMessage(data);
    const url = `https://api.whatsapp.com/send?phone=919090219742&text=${message}`;
    window.open(url, '_blank');
  };

  const triggerWhatsAppTransferWithUtr = (utr: string) => {
    const text = `*🆕 AC BOOKING FEE PAID (AWAITING VERIFICATION)*
-----------------------------
*🔢 Booking ID:* ${savedBooking?.bookingId || "FS724-NEW"}
*👤 Name:* ${formData.fullName}
*📞 Phone:* ${formData.phoneNumber}
*📍 Address:* ${formData.address}
*🌆 City:* ${formData.city}
*🏷️ Brand:* ${formData.acBrand}
*⚙️ Type:* ${formData.acType}
*🛠️ Service Needed:* ${formData.serviceNeeded}
*💳 Paid Booking Fee:* ₹499.00
*🔑 UPI Reference ID (UTR):* ${utr}
*📝 Complaint/Problem:* ${formData.complaint ? formData.complaint : "None specified"}
-----------------------------
_Please verify my UTR and dispatch the technician immediately!_`;
    const url = `https://api.whatsapp.com/send?phone=919090219742&text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        setUtrError('File size too large. Screenshot must be under 1MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentReceiptImage(reader.result as string);
        setUtrError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingScreen(true);
  };

  const handleDragLeave = () => {
    setIsDraggingScreen(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingScreen(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        setUtrError('File size too large. Screenshot must be under 1MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentReceiptImage(reader.result as string);
        setUtrError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePayment = () => {
    setUtrNumber('');
    setUtrError('');
    setPaymentReceiptImage('');
    setShowPaymentModal(true);
  };

  const confirmPaymentWithUtr = (e: React.FormEvent) => {
    e.preventDefault();
    
    // UTR numbers are 12 digits long
    const cleanUtr = utrNumber.trim();
    if (cleanUtr.length !== 12 || !/^\d+$/.test(cleanUtr)) {
      setUtrError('Invalid transaction ID. UPI UTR numbers must be exactly 12 numeric digits.');
      return;
    }
    
    setUtrError('');
    setIsProcessingPayment(true);
    
    setTimeout(() => {
      setIsProcessingPayment(false);
      
      // Save UTR number and payment tracking details
      if (currentRequestId) {
        updateRequestDetails(currentRequestId, {
          utrNumber: cleanUtr,
          paymentStatus: 'Awaiting Verification',
          paymentReceiptImage: paymentReceiptImage || ''
        });
        setSavedBooking((prev: any) => prev ? {
          ...prev,
          utrNumber: cleanUtr,
          paymentStatus: 'Awaiting Verification',
          paymentReceiptImage: paymentReceiptImage || ''
        } : null);
      }
      
      // Instantly refresh the customers/dynamic lists
      setDynamicRequests(getRequests());
      setShowPaymentModal(false);
      setSubmitStatus('paid');

      // Redirect to WhatsApp with the UTR number automatically!
      triggerWhatsAppTransferWithUtr(cleanUtr);
    }, 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus('typing');
    
    // Simulate network delay
    setTimeout(() => {
      const saved = saveRequest(formData);
      if (saved) {
        setSavedBooking(saved);
        if (saved.id) {
          setCurrentRequestId(saved.id);
        }
      }
      setDynamicRequests(getRequests());
      setSubmitStatus('success');
      
      // No longer automatically trigger WhatsApp transfer here.
      // Instead, we immediately transition to the Payment page inline!
    }, 800);
  };


  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const openWhatsApp = () => {
    window.open('https://api.whatsapp.com/send?phone=919090219742&text=Hi,%20I%20need%20AC%20service', '_blank');
  };

  const images = [
    Work5Video,
    Work6Video,
    RecentWorkVideo,
    RecentWorkVideo2,
    ServicePhoto1,
    ServicePhoto2
  ];
  
  const labels = [
    "Dismantle Servicing",
    "Ac Repairing",
    "Foam Servicing",
    "Deep Jet Servicing",
    "Our Uniform",
    "General Maintenance"
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 lg:pt-20 lg:pb-24 bg-slate-950 border-b border-slate-900 overflow-hidden min-h-[85vh] flex items-center">
        {/* Abstract Background Glows */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-blue-600/10 rounded-full blur-[110px] pointer-events-none select-none"></div>
        <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[130px] pointer-events-none select-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column (Content) */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              {/* Premium Top Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider mb-6 animate-fade-in">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                Sambalpur's Top-Rated AC Specialist
              </div>

              {/* BRAND LOGO AND TITLE */}
              <div className="flex items-center gap-4 mb-5">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/95 rounded-full border border-slate-200 shadow-lg flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                  <img 
                    src={CompanyLogo} 
                    alt="FastService Logo" 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "https://images.unsplash.com/photo-1621905252857-eadd4138e30b?auto=format&fit=crop&w=100&h=100&q=80";
                    }}
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className="text-2xl sm:text-3xl font-black text-slate-300 tracking-tight">
                  FastService<span className="text-blue-500">7x24</span>
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white mb-6">
                Expert AC Repair <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400">
                  At Your Doorstep
                </span>
              </h1>

              {/* Supporting Copy */}
              <p className="text-slate-300 text-base sm:text-lg lg:text-xl mb-8 max-w-xl leading-relaxed">
                Reliable split & window AC maintenance, high-purity gas refills, deep jet cooling, and instant installation by certified professionals in Sambalpur.
              </p>

              {/* High-Impact Proof Highlights */}
              <div className="space-y-3.5 mb-10 w-full max-w-lg">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Doorstep Response Guarantee</h4>
                    <p className="text-xs text-slate-400">Fastest localized standby response across all Sambalpur regions.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Transparent & Affordable Flat booking</h4>
                    <p className="text-xs text-slate-400">Pay only ₹499 booking fee online. No hidden charges.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Certified Specialists & Genuine Spare Parts</h4>
                    <p className="text-xs text-slate-400">Standardized uniform-dressed service partners with original warranty inputs.</p>
                  </div>
                </div>
              </div>

              {/* CTA Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <button 
                  onClick={scrollToForm}
                  className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 active:scale-95 text-white px-8 py-4 rounded-xl font-bold transition-all shadow-xl shadow-blue-500/10 flex items-center justify-center gap-2 text-lg border border-blue-400/30"
                >
                  <Wrench className="w-5 h-5 animate-pulse" /> Book Service Now
                </button>
                <button 
                  onClick={openWhatsApp}
                  className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-[#25D366] text-white px-8 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-lg group"
                >
                  <MessageCircle className="w-5 h-5 text-[#25D366] transition-transform group-hover:scale-110" /> WhatsApp Direct
                </button>
              </div>

              {/* Ratings and Stats */}
              <div className="mt-10 border-t border-slate-900 pt-6 w-full max-w-lg">
                <div className="flex flex-wrap gap-4 items-center gap-y-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="text-blue-500 text-sm">⚡</span>
                    <span className="text-xs font-bold text-slate-300">1,200+ Happy Customers in Sambalpur</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl">
                    <span className="text-amber-400 text-sm">★</span>
                    <span className="text-xs font-bold text-slate-300">4.9/5 Trust Score (450+ reviews)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (About Our Service Card) */}
            <div className="lg:col-span-5 relative w-full flex justify-center items-center">
              <div className="relative w-full max-w-md p-6 sm:p-8 bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl overflow-hidden transition-all duration-300 hover:border-slate-700/80 text-left">
                
                {/* Decorative background gradients */}
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex items-center gap-3 mb-4">
                  <span className="p-2 rounded-xl bg-blue-500/15 text-cyan-400 border border-blue-500/20">
                    <ShieldCheck className="w-5 h-5 animate-pulse" />
                  </span>
                  <h3 className="text-xl font-bold text-white tracking-tight">About Our Service</h3>
                </div>

                <p className="text-slate-200 text-sm leading-relaxed mb-6">
                  FastService7x24 is Sambalpur's premier air conditioning engineering agency. We offer robust AC maintenance, quick troubleshooting, and precision cleanups, guaranteed to provide high energy-savings and durable device operations.
                </p>
                
                <div className="space-y-2.5 mb-6">
                  {[
                    "Experienced Uniformed Engineers",
                    "Standardized Pricing — No Surprises",
                    "Genuine Spare Parts with Warranty",
                    "24/7 Priority Emergency Dispatch",
                    "Complete Transparent Safety Audit"
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-slate-100 font-bold bg-slate-950 p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 hover:bg-slate-900/80 transition-all duration-200">
                      <span className="w-4 h-4 rounded-full bg-emerald-500 flex-shrink-0 flex items-center justify-center text-white text-[10px]">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                {/* Brand Assurances bottom line */}
                <div className="pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2.5 text-left">
                    <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-cyan-400 shrink-0">
                      <Snowflake className="w-4 h-4 animate-spin-slow text-cyan-400" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Support</span>
                      <span className="text-[11px] font-extrabold text-white mt-0.5 animate-pulse">All Brands</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2.5 justify-end text-left">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                      <ThumbsUp className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">Assurance</span>
                      <span className="text-[11px] font-extrabold text-white mt-0.5">100% Ok</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Our Recent Work Section (Perfect balanced grid of 6 items on all screen sizes to remove any blank spaces) */}
      <section className="bg-white py-20 border-t border-slate-200" id="recent-work-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="bg-blue-100 text-blue-800 text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full inline-block mb-3.5 border border-blue-200">
              ⚡ LIVE WORK DEMONSTRATION ⚡
            </span>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">Our Recent Work</h2>
            <p className="text-slate-500 text-sm mt-3 leading-relaxed">
              We operate with absolute transparency. Check out some of our recent installations, jet pressure cleaning videos and active technician dispatches in local Sambalpur locations.
            </p>
          </div>

          {/* Styled grid layout: col-1 on mobile, 2 cols on tablet, 3 cols on desktop. Fill 6 items perfectly without any trailing blank slots! */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((mediaUrl, i) => {
              const isVideo = typeof mediaUrl === 'string' && (mediaUrl.toLowerCase().includes('.mp4') || mediaUrl.toLowerCase().includes('video'));
              return (
                <div key={i} className="group relative rounded-3xl overflow-hidden bg-slate-950 border border-slate-100 aspect-[4/3] shadow-lg flex flex-col justify-end transform transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                  {isVideo ? (
                    <video src={mediaUrl} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <img src={mediaUrl} alt={labels[i] || "Gallery image"} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" crossOrigin="anonymous" referrerPolicy="no-referrer" />
                  )}
                  {/* Premium overlay border */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent pointer-events-none opacity-85 group-hover:opacity-95 transition-opacity duration-300"></div>
                  
                  <div className="absolute bottom-5 inset-x-5 text-left pointer-events-none z-10">
                    <h4 className="text-white text-base font-black font-sans tracking-wide drop-shadow-md">
                      {labels[i] || "Recent Work"}
                    </h4>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 1. Transparent Pricing Section */}
      <section className="bg-slate-900/10 py-20 border-t border-slate-900/80" id="pricing-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-in fade-in duration-500">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-cyan-400 text-[10px] font-black uppercase tracking-widest w-fit mx-auto mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% Honest Pricing
            </span>
            <span className="text-4xl text-slate-900 tracking-tight font-black font-sans leading-tight block">🏷️ Transparent Pricing</span>
            <p className="text-slate-500 text-sm mt-3 leading-relaxed">
              Standardized rates in Sambalpur with zero surprise costs. Real engineering diagnostics starting with a minimal booking fee.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: "VISITING / BOOKING", price: "₹499/-", desc: "Inspection, diagnostics and fault finding", icon: Clock, iconBox: "bg-amber-500/10 text-amber-500" },
              { name: "WATER SERVICING", price: "₹999/-", desc: "Jet-pressure deep comprehensive water wash", icon: Droplets, iconBox: "bg-blue-500/10 text-blue-500" },
              { name: "FOAM SERVICING", price: "₹1499/-", desc: "Advanced chemical thick foam deep cleansing", icon: Sparkles, iconBox: "bg-purple-500/10 text-purple-500" },
              { name: "DISMANTLE SERVICING", price: "₹3499/-", desc: "Safe unit electrical decommissioning & removal", icon: Wrench, iconBox: "bg-rose-500/10 text-rose-500" },
              { name: "UN INSTALLATION (BASIC)", price: "₹799/-", desc: "Quick clean outer detached unit removal run", icon: Fan, iconBox: "bg-yellow-500/10 text-yellow-500" },
              { name: "INSTALLATION (STANDARD)", price: "₹1499/-", desc: "Brackets assembly and copper line alignments", icon: PenTool, iconBox: "bg-emerald-500/10 text-emerald-500" },
              { name: "GAS CHARGING - R22", price: "₹3500/-", desc: "High eco-pressure gas replenishment with lock test", icon: Snowflake, iconBox: "bg-cyan-500/10 text-cyan-500" },
              { name: "GAS CHARGING - R32 / R410", price: "₹4000/-", desc: "Next-gen premium eco charging with safety checks", icon: Snowflake, iconBox: "bg-indigo-500/10 text-indigo-500" },
            ].map((item, idx) => {
              const IconComponent = item.icon;
              return (
                <div key={idx} className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-3xl border border-slate-200/60 shadow-md flex flex-col justify-between hover:border-blue-500/30 hover:shadow-xl transition-all duration-300">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`p-2.5 rounded-2xl ${item.iconBox} border border-black/5`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <span className="text-xl font-black text-rose-600 font-mono tracking-tight">{item.price}</span>
                    </div>
                    <div className="text-left">
                      <h4 className="text-sm font-black text-slate-900 tracking-wide">{item.name}</h4>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed mt-2.5">{item.desc}</p>
                    </div>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Type</span>
                    <span className="text-[10px] text-blue-600 font-extrabold uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded border border-blue-100">Standard Rate</span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-8 max-w-2xl mx-auto p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl flex items-center gap-3 shadow-inner">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-600 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-xs text-emerald-800 font-bold text-left leading-normal">
              🛡️ Warranty Included: We provide a full 3-Month service warranty on all AC Gas Charging services. No surprise breakdowns.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Instagram Direct Marketing Plugin */}
      <section className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 text-white py-16 border-t-4 border-amber-400 overflow-hidden relative" id="instagram-community">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(236,72,153,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.12),transparent_50%)]" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] px-3.5 py-1 rounded-full inline-block mb-3.5 shadow-lg shadow-amber-400/10">
              📸 SEE HOW WE OPERATE 📸
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Watch Our Action Live on Instagram & Facebook!
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-3 leading-relaxed">
              Want to see how we operate our work? We upload daily split AC installations, diagnostics, repairs, and premium chemical deep-cleansing videos directly to our profile. Watch and get verified advice!
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {/* Instagram Profile Card */}
            <div className="bg-slate-950/80 rounded-3xl p-6 sm:p-8 border border-pink-500/25 relative overflow-hidden shadow-2xl flex flex-col justify-between gap-6 hover:border-pink-500/50 transition-colors">
              <div className="flex items-center gap-4 text-left">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[3px] shadow-lg shadow-pink-500/20 shrink-0">
                  <div className="bg-slate-900 rounded-[13px] w-full h-full flex items-center justify-center text-white">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-2.209 0-4 1.79-4 4s1.791 4 4 4 4-1.79 4-4-1.791-4-4-4zm0 6.384c-1.315 0-2.384-1.069-2.384-2.384s1.069-2.384 2.384-2.384 2.384 1.069 2.384 2.384-1.069 2.384-2.384 2.384zm4.271-7.418c-.53 0-.96.43-.96.96s.43.96.96.96.96-.43.96-.96-.43-.96-.96-.96z"/>
                    </svg>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-black tracking-tight text-white flex items-center gap-2 text-left">
                    <span>Instagram</span>
                    <span className="flex items-center gap-1 text-[9px] bg-pink-500/20 text-pink-300 font-extrabold px-1.5 py-0.5 rounded tracking-widest uppercase">
                      <span className="w-1 h-1 rounded-full bg-pink-500 animate-ping"></span> Live updates
                    </span>
                  </h4>
                  <p className="text-xs text-slate-300 font-semibold leading-normal mt-1 max-w-[340px] text-left">
                    If you want to see how we operate our work see it on our instagram and we will show you!
                  </p>
                </div>
              </div>
              <a 
                href="https://www.instagram.com/fast_service7x24?igsh=MW4ya3ZpNTB1dzUycw=="
                target="_blank"
                rel="noreferrer"
                className="bg-gradient-to-r from-pink-600 to-red-500 hover:from-pink-500 hover:to-red-400 active:scale-95 text-white font-extrabold text-sm py-3.5 px-6 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-pink-600/20 shrink-0 w-full md:w-auto justify-center"
              >
                <span>Visit Instagram Link</span>
                <span className="font-bold">→</span>
              </a>
            </div>

            {/* Facebook Profile Card */}
            <div className="bg-slate-950/80 rounded-3xl p-6 sm:p-8 border border-blue-500/25 relative overflow-hidden shadow-2xl flex flex-col justify-between gap-6 hover:border-blue-500/50 transition-colors">
              <div className="flex items-center gap-4 text-left">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 p-[3px] shadow-lg shadow-blue-500/20 shrink-0">
                  <div className="bg-slate-900 rounded-[13px] w-full h-full flex items-center justify-center text-white">
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
                    </svg>
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-black tracking-tight text-white flex items-center gap-2 text-left">
                    <span>Facebook Page</span>
                    <span className="flex items-center gap-1 text-[9px] bg-blue-500/20 text-blue-300 font-extrabold px-1.5 py-0.5 rounded tracking-widest uppercase">
                      <span className="w-1 h-1 rounded-full bg-blue-500 animate-ping"></span> Active Community
                    </span>
                  </h4>
                  <p className="text-xs text-slate-300 font-semibold leading-normal mt-1 max-w-[340px] text-left">
                    Join our active Facebook page community! Catch up with ratings, reviews, promoting campaigns and local service announcements.
                  </p>
                </div>
              </div>
              <a 
                href="https://www.facebook.com/profile.php?id=61555000777819"
                target="_blank"
                rel="noreferrer"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-extrabold text-sm py-3.5 px-6 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 shrink-0 w-full md:w-auto justify-center"
              >
                <span>Visit Facebook Link</span>
                <span className="font-bold">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Booking & Complaint Request Form Section */}
      <section className="bg-slate-950 py-20 text-white border-t border-slate-900" id="complaint-booking">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            
            {/* Left Column (Service Commitments) */}
            <div className="lg:col-span-12 xl:col-span-5 flex flex-col justify-center h-full space-y-8 animate-in slide-in-from-left duration-500">
              <div className="bg-slate-900/40 p-8 sm:p-10 rounded-3xl border border-slate-800 relative overflow-hidden backdrop-blur-xl text-left">
                <div className="absolute top-0 left-0 w-2 h-full bg-blue-600"></div>
                
                <div className="flex items-center gap-3 mb-6">
                  <span className="p-2.5 rounded-xl bg-blue-500/10 text-cyan-400 border border-blue-500/15">
                    <CheckCircle2 className="w-6 h-6 animate-pulse" />
                  </span>
                  <h2 className="text-2xl font-black text-white tracking-tight">Our Guarantees</h2>
                </div>

                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed mb-6">
                  FastService7x24 delivers highly organized, standard engineer visits directly to your doorstep. We operate with supreme efficiency and complete transparency.
                </p>

                {/* Service Guarantees list */}
                <div className="space-y-4 pt-4 border-t border-slate-800/80">
                  <div className="flex items-start gap-3">
                    <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/10 text-xs font-bold leading-none shrink-0">1</span>
                    <div>
                      <h4 className="text-sm font-bold text-white">Callback Verification</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Quick call to confirm availability, service requirements, and technician assignment.</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 text-xs font-bold leading-none shrink-0">2</span>
                    <div>
                      <h4 className="text-sm font-bold text-white">Scheduled Maintenance</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Prompt arrival at your specified hour with complete uniform and standard diagnostics kit.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/10 text-xs font-bold leading-none shrink-0">3</span>
                    <div>
                      <h4 className="text-sm font-bold text-white">Transparent Billing</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Standard flat rates with instant invoice ledger verification. No unexpected hidden charges.</p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Form */}
          <div ref={formRef} className="lg:col-span-7 bg-white p-8 sm:p-10 md:p-12 rounded-3xl shadow-2xl border border-slate-100 relative overflow-hidden bg-gradient-to-b from-white to-slate-50/40">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-slate-200 pointer-events-none">
              <Fan className="w-64 h-64 animate-spin-slow" />
            </div>
            
            <div className="relative z-10 mb-8">
              <span className="text-xs font-extrabold text-blue-600 uppercase tracking-widest block mb-1">QUICK COMPLAINT SYSTEM</span>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Raise Complaint / Book</h2>
              <p className="text-slate-500 text-sm mt-1">Submit your details and we will callback as soon as possible to confirm booking.</p>
            </div>

            {submitStatus === 'paid' ? (
              <div className="bg-emerald-50 text-emerald-950 border border-emerald-250 p-6 sm:p-8 rounded-3xl flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-4 shadow border border-emerald-200">
                  <CheckCircle2 className="w-10 h-10 animate-bounce" />
                </div>
                <h3 className="text-2xl font-black mb-1 text-slate-900 tracking-tight">Booking Saved! Verifying...</h3>
                <p className="mb-4 text-xs text-slate-600 max-w-md leading-relaxed">
                  Your reference details have been registered. The payment status is currently <span className="font-bold underline text-amber-700">Awaiting Verification</span>.
                </p>

                {/* CRITICAL COMPULSORY ALERT FOR SCREENSHOTS */}
                <div className="w-full bg-rose-50 border-2 border-rose-500 rounded-2xl p-4 md:p-5 text-left mb-6 relative overflow-hidden animate-pulse">
                  <div className="flex gap-3">
                    <span className="text-xl md:text-2xl select-none">🚨</span>
                    <div className="space-y-1">
                      <h4 className="text-sm font-black text-rose-900 uppercase tracking-wide">
                        COMPULSORY ACTION REQUIRED
                      </h4>
                      <p className="text-xs text-rose-800 leading-relaxed font-bold">
                        It is mandatory to share the payment receipt screenshot on WhatsApp. Your technician will NOT be dispatched until a screenshot of your transaction confirmation (GPay, PhonePe, Paytm successfully paid screenshot) is matching with your UTR.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Easy Step Checklist */}
                <div className="w-full bg-slate-900 text-white rounded-2xl p-5 text-left space-y-3 mb-6 shadow-xl">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block border-b border-white/10 pb-2">
                    📋 MANDATORY VERIFICATION CHECKLIST
                  </span>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-start gap-2.5">
                      <span className="bg-amber-400 text-slate-950 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black shrink-0">1</span>
                      <p className="text-slate-200">
                        Take a <strong>screenshot</strong> of your successful UPI transaction of <strong>₹499.00</strong> to Mr. Abhijeet.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="bg-amber-400 text-slate-950 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black shrink-0">2</span>
                      <p className="text-slate-200">
                        Click the green button below to launch WhatsApp.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <span className="bg-amber-400 text-slate-950 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-black shrink-0">3</span>
                      <p className="text-slate-300">
                        Paste or attach your collected <strong>screenshot</strong> in the chat to dispatch the technician instantly.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Professional Booking Confirmation Receipt */}
                <div className="w-full bg-white border border-slate-200 rounded-3xl p-6 text-left space-y-4 mb-6 shadow-xl max-w-xl">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-3 flex justify-between items-center">
                    <span className="text-blue-600">OFFICIAL SERVICE RECEIPT</span>
                    <span className="text-emerald-600 font-mono font-extrabold text-sm select-all">Booking ID: {savedBooking?.bookingId || "FS724-NEW"}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-100 pb-4">
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Customer Name</span>
                      <span className="font-extrabold text-slate-800 text-sm">{savedBooking?.fullName || formData.fullName}</span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Mobile Number</span>
                      <span className="font-extrabold text-slate-800 text-sm">{savedBooking?.phoneNumber || formData.phoneNumber}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Installation / Service Address</span>
                      <span className="font-bold text-slate-800">
                        {savedBooking?.address || formData.address}
                        {`, ${savedBooking?.city || formData.city}`}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-slate-100 pb-4">
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Appliance Type</span>
                      <span className="font-bold text-slate-800">{savedBooking?.acBrand || formData.acBrand} / {savedBooking?.acType || formData.acType} AC</span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Service Type Requested</span>
                      <span className="font-extrabold text-indigo-700">{savedBooking?.serviceNeeded || formData.serviceNeeded}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Complaint / Problem Description</span>
                      <span className="font-semibold text-slate-600 bg-slate-50 border border-slate-100 p-2.5 rounded-lg block">
                        {savedBooking?.complaint || formData.complaint || "No specific problem described."}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Booking Status</span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse"></span>
                        <span className="text-[10px] font-extrabold text-blue-700 uppercase tracking-wider">{savedBooking?.bookingStatus || 'Booking Received'}</span>
                      </div>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Created Time</span>
                      <span className="font-semibold text-slate-500 font-mono">
                        {savedBooking?.createdAt ? new Date(savedBooking.createdAt).toLocaleString(undefined, {
                          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        }) : "Now"}
                      </span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">Booking Charge Paid</span>
                      <span className="font-black text-blue-700 text-sm">₹{savedBooking?.bookingChargePaid || 499}.00 (UPI)</span>
                    </div>
                    <div>
                      <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px]">UTR reference</span>
                      <span className="font-mono font-black text-slate-800 tracking-wider bg-slate-100 px-1.5 py-0.5 rounded text-[11px] block text-center w-fit border border-slate-200 select-all">{savedBooking?.utrNumber || utrNumber}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-4 w-full max-w-sm">
                  {/* Share on WhatsApp Button */}
                  <button 
                    onClick={() => triggerWhatsAppTransferWithUtr(savedBooking?.utrNumber || utrNumber)}
                    className="w-full bg-[#25D366] hover:bg-[#20ba5a] active:scale-[0.99] text-white font-extrabold py-4 px-6 rounded-xl transition-all shadow-xl shadow-green-500/20 flex flex-col items-center justify-center gap-1 text-base border border-emerald-600 animate-bounce"
                  >
                    <div className="flex items-center gap-2.5">
                      <MessageCircle className="w-5 h-5 fill-current" />
                      <span>Share Screenshot on WhatsApp</span>
                    </div>
                    <span className="text-[10px] font-normal uppercase opacity-90 tracking-widest block font-sans">Compulsory Step to Complete</span>
                  </button>

                  <p className="text-[10px] text-rose-600 font-extrabold animate-pulse uppercase tracking-wider">
                    ⚠️ DO NOT CLOSE THIS PAGE WITHOUT SHARING THE SCREENSHOT!
                  </p>

                  <button 
                    onClick={() => {
                      setSubmitStatus('idle');
                      setSavedBooking(null);
                      setFormData({
                        fullName: '',
                        phoneNumber: '',
                        address: '',
                        city: 'Sambalpur',
                        acBrand: AC_BRANDS[0],
                        acType: AC_TYPES[0],
                        serviceNeeded: SERVICES[0],
                        complaint: ''
                      });
                    }}
                    className="w-full text-slate-500 hover:text-slate-800 font-bold py-2 text-xs uppercase tracking-widest transition-colors hover:underline"
                  >
                    Submit another request
                  </button>
                </div>
              </div>
            ) : submitStatus === 'success' ? (
              <div className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-md animate-in fade-in zoom-in duration-200 text-slate-800">
                {/* Header: Fast Service UPI Payment Style */}
                <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-blue-950 text-white p-5 border-b-4 border-orange-500">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase font-black tracking-widest text-orange-205">ONLINE FEE DEPOSIT</span>
                    <span className="bg-[#25D366] text-slate-950 text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase">UPI Live</span>
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                    ⚡ FAST SERVICE 7x24 - ONLINE SERVICE FEE DESK
                  </h3>
                </div>

                {/* Content Container */}
                <form onSubmit={confirmPaymentWithUtr} className="p-6 space-y-6">
                  
                  {/* Grid: Details on Left, scannable QR on Right */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    {/* Left Side: Booking / Payee Details */}
                    <div className="space-y-4 border-b md:border-b-0 md:border-r border-slate-200 md:pr-6 text-left">
                      <div>
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Candidate / Customer</span>
                        <p className="text-sm font-bold text-slate-800">{formData.fullName}</p>
                        <p className="text-xs text-slate-500 font-medium">{formData.phoneNumber}</p>
                      </div>

                      <div>
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Service Particulars</span>
                        <p className="text-xs font-bold text-indigo-950">{formData.serviceNeeded} - {formData.acBrand} ({formData.acType} AC)</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">📍 {formData.address}</p>
                      </div>

                      <div className="pt-2 border-t border-dashed border-slate-200">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-600 font-medium">Service Fee:</span>
                          <span className="text-xs text-slate-700 font-bold">₹499.00</span>
                        </div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-slate-600 font-medium">Convenience tax:</span>
                          <span className="text-xs text-[#2e7d32] font-bold">₹0.00 (FREE)</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                          <span className="text-xs font-bold text-slate-900">Total Payable Amount:</span>
                          <span className="text-base font-black text-blue-800">₹499.00</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Side: QR Code Area */}
                    <div className="flex flex-col items-center justify-center text-center space-y-3">
                      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm relative group w-fit mx-auto">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent("upi://pay?pa=abhijeethota143-1@oksbi&pn=Abhijeet%20Hota&am=499&cu=INR&tn=FastServiceBooking")}`} 
                          alt="UPI QR Code Payment to Mr. Abhijeet" 
                          className="w-40 h-40 object-contain mx-auto"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-white/95 opacity-0 hover:opacity-100 transition-opacity rounded-2xl cursor-pointer">
                          <p className="text-[10px] font-bold text-slate-600 px-3">UPI ID: <span className="font-mono text-blue-600 font-black block">abhijeethota143-1@oksbi</span></p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-extrabold text-slate-950">Payee: Mr. Abhijeet</p>
                        <p className="text-[10px] font-mono font-bold text-slate-500 select-all tracking-tight mt-0.5">UPI ID: abhijeethota143-1@oksbi</p>
                        <p className="text-[9px] text-[#25D366] font-bold mt-1">Scan with GPay / PhonePe / Paytm / BHIM</p>
                      </div>

                      {/* Direct payment link on mobile */}
                      <a 
                        href="upi://pay?pa=abhijeethota143-1@oksbi&pn=Abhijeet%2520Hota&am=499&cu=INR&tn=FastService7x24Booking"
                        className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs py-2 px-3 rounded-lg border border-slate-950 transition-all flex items-center justify-center gap-1.5 shrink-0"
                      >
                        <span>📲 Pay via UPI Mobile App</span>
                      </a>
                    </div>
                  </div>

                  {/* UTR reference number submission */}
                  <div className="space-y-3 text-left">
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5">
                      <span className="text-amber-600 text-base mt-0.5">💡</span>
                      <p className="text-[11px] text-amber-900 leading-relaxed font-semibold">
                        <strong>IMPORTANT:</strong> Open your scan screen, complete payment of <strong>₹499</strong> to Mr. Abhijeet on your UPI application, and copy the <strong>12-digit UTR / UPI Ref ID</strong> from the payment success screen to paste down below.
                      </p>
                    </div>

                    <div className="space-y-1.5 font-sans">
                      <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block" htmlFor="utr-input-inline">
                        Enter Go-Ahead 12-Digit UPI UTR / Transaction Reference ID <span className="text-rose-600">*</span>
                      </label>
                      <input 
                        id="utr-input-inline"
                        type="text" 
                        value={utrNumber}
                        onChange={(e) => {
                          setUtrNumber(e.target.value.replace(/\D/g, '').slice(0, 12));
                          setUtrError('');
                        }}
                        placeholder="E.g. 301423450912" 
                        maxLength={12}
                        className="w-full px-4 py-3.5 bg-slate-50 border border-slate-300 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-600 focus:bg-white text-slate-900 font-mono text-base tracking-widest placeholder-slate-400 outline-none transition-all"
                        required
                      />
                      {utrError ? (
                        <p className="text-rose-600 text-xs font-bold flex items-center gap-1">
                          <span>⚠️</span> {utrError}
                        </p>
                      ) : (
                        <p className="text-[10px] text-slate-400 font-semibold font-sans">
                          Must be the 12-digit transaction sequence containing only numbers.
                        </p>
                      )}
                    </div>

                    {/* Compulsory Screenshot Uploader Dropzone */}
                    <div className="space-y-2 font-sans">
                      <label className="text-xs font-extrabold text-slate-800 uppercase tracking-wider block">
                        Upload UPI Transaction Successful Screenshot <span className="text-rose-600">*</span>
                      </label>
                      
                      <div 
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-5 transition-all text-center flex flex-col items-center justify-center cursor-pointer select-none bg-slate-50 ${
                          isDraggingScreen 
                            ? 'border-blue-500 bg-blue-50/50 scale-[1.01]' 
                            : paymentReceiptImage 
                              ? 'border-emerald-500 bg-emerald-50/20' 
                              : 'border-slate-300 hover:border-blue-400 hover:bg-slate-100/50'
                        }`}
                        onClick={() => document.getElementById('payment-screenshot-file')?.click()}
                      >
                        <input 
                          id="payment-screenshot-file"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                          required={!paymentReceiptImage}
                        />

                        {paymentReceiptImage ? (
                          <div className="space-y-2 w-full flex flex-col items-center">
                            <div className="relative max-w-[140px] max-h-[140px] rounded-lg overflow-hidden border border-emerald-200 shadow-sm">
                              <img 
                                src={paymentReceiptImage} 
                                alt="Payment Screenshot Preview" 
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPaymentReceiptImage('');
                                }}
                                className="absolute top-1 right-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full p-1 shadow transition-transform active:scale-95"
                                title="Remove Image"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              <span>Screenshot Registered Successfully!</span>
                            </div>
                            <p className="text-[10px] text-slate-400 font-semibold font-sans">Click dropzone to replace screenshot</p>
                          </div>
                        ) : (
                          <div className="space-y-2 py-3 flex flex-col items-center">
                            <div className="p-3 rounded-full bg-slate-100 text-slate-500 group-hover:bg-blue-50">
                              <UploadCloud className="w-6 h-6 text-slate-600 animate-pulse" />
                            </div>
                            <div>
                              <p className="text-xs font-black text-slate-800 font-sans">
                                Drag & Drop screenshot or <span className="text-blue-600 underline">Browse File</span>
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold font-sans mt-1 uppercase tracking-wider">
                                Mandatory step • JPEG/PNG (Max 1MB)
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-slate-100">
                    <button 
                      type="submit"
                      disabled={isProcessingPayment}
                      className="w-full sm:w-2/3 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] disabled:opacity-75 text-white font-extrabold py-3.5 px-6 rounded-xl transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 text-sm uppercase tracking-wider border border-blue-700 font-sans"
                    >
                      {isProcessingPayment ? (
                        <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Verifying reference...</>
                      ) : (
                        <>Submit Reference ID</>
                      )}
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        setSubmitStatus('idle');
                        setSavedBooking(null);
                        setFormData({
                          fullName: '',
                          phoneNumber: '',
                          address: '',
                          city: 'Sambalpur',
                          acBrand: AC_BRANDS[0],
                          acType: AC_TYPES[0],
                          serviceNeeded: SERVICES[0],
                          complaint: ''
                        });
                      }}
                      className="w-full sm:w-1/3 bg-white hover:bg-slate-50 active:scale-[0.99] text-slate-700 font-bold py-3.5 px-6 rounded-xl transition-all border border-slate-200 text-xs uppercase tracking-wider font-sans"
                    >
                      Cancel
                    </button>
                  </div>

                  {/* Security policy footnote */}
                  <p className="text-[9px] text-slate-400 font-semibold font-sans text-center font-sans">
                    🔒 Security compliance: This portal is monitored by secure systems and matches with Mr. Abhijeet's SBI Bank Statements. Forging UTR numbers will disqualify the ticket.
                  </p>
                  </form>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 relative z-10 text-slate-800">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="fullName">Full Name</label>
                    <input id="fullName" name="fullName" required value={formData.fullName} onChange={handleInputChange} placeholder="e.g. Priyabrata Mohapatra"
                           className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-medium placeholder-slate-400" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="phoneNumber">Phone Number</label>
                    <input id="phoneNumber" name="phoneNumber" type="tel" required value={formData.phoneNumber} onChange={handleInputChange} placeholder="e.g. +91 90902 XXXXX"
                           className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-medium placeholder-slate-400" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="address">Full Address</label>
                  <input id="address" name="address" required value={formData.address} onChange={handleInputChange} placeholder="House/Flat No, Street, Road name"
                         className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-medium placeholder-slate-400" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="city">City</label>
                  <input id="city" name="city" required value={formData.city} onChange={handleInputChange} placeholder="e.g. Sambalpur"
                         className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-medium placeholder-slate-400" />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="acBrand">AC Brand</label>
                    <div className="relative">
                      <select id="acBrand" name="acBrand" required value={formData.acBrand} onChange={handleInputChange} 
                              className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-semibold appearance-none">
                        {AC_BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <svg className="fill-current h-4 w-4" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="acType">AC Type</label>
                    <div className="relative">
                      <select id="acType" name="acType" required value={formData.acType} onChange={handleInputChange} 
                              className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-semibold appearance-none">
                        {AC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                        <svg className="fill-current h-4 w-4" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="serviceNeeded">Service Needed</label>
                  <div className="relative">
                    <select id="serviceNeeded" name="serviceNeeded" required value={formData.serviceNeeded} onChange={handleInputChange} 
                            className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none text-slate-900 font-semibold appearance-none">
                      {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <svg className="fill-current h-4 w-4" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 tracking-tight" htmlFor="complaint">Complaint / Problem Description <span className="text-slate-400 font-normal">(Optional)</span></label>
                  <textarea id="complaint" name="complaint" rows={3} value={formData.complaint} onChange={handleInputChange} 
                            className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-550 focus:bg-white transition-all outline-none resize-none text-slate-900 font-medium placeholder-slate-400" 
                            placeholder="e.g. AC is not cooling properly or releasing water..." />
                </div>

                <button 
                  type="submit" 
                  disabled={submitStatus === 'typing'}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 active:scale-[0.99] text-white font-extrabold py-4 rounded-xl transition-all shadow-xl shadow-blue-500/15 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg border border-blue-500/30"
                >
                  {submitStatus === 'typing' ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Submit Booking Request</>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>


      {/* Contact Footer */}
      <footer className="bg-slate-50 text-slate-600 py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12 text-center md:text-left">
            
            <div className="space-y-4 flex flex-col items-center md:items-start">
              <span className="flex items-center gap-2 text-2xl font-bold tracking-tight text-blue-900 mb-2">
                <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">F7</div>
                <span>FastService<span className="text-blue-500">7x24</span></span>
              </span>
              <p className="text-slate-500 max-w-xs text-sm">Reliable and affordable AC repair, installation, and maintenance services.</p>
            </div>

            <div className="space-y-4 flex flex-col items-center md:items-start">
              <h4 className="text-slate-900 font-bold text-base uppercase tracking-wider mb-2">Contact Details</h4>
              <div className="flex items-center gap-3 text-sm">
                <PhoneCall className="w-4 h-4 text-blue-600" />
                <span className="font-medium">+91 9090219742</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MessageCircle className="w-4 h-4 text-blue-600" />
                <a href="mailto:support@fastservice7x24.com" className="hover:text-blue-600 transition-colors font-medium">support@fastservice7x24.com</a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span className="font-medium">Sambalpur (Available 24/7)</span>
              </div>
            </div>

            <div className="space-y-4 flex flex-col items-center md:items-start">
              <h4 className="text-slate-900 font-bold text-base uppercase tracking-wider mb-2">🔗 Marketing Channels</h4>
              <div className="space-y-3 w-full">
                {/* UPGRADED ADDICTIVE LINKS */}
                <a 
                  href="https://www.instagram.com/fast_service7x24?igsh=MW4ya3ZpNTB1dzUycw==" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center gap-3 bg-gradient-to-r from-pink-500/10 via-pink-600/5 to-transparent border border-pink-500/20 hover:border-pink-500 px-4 py-2.5 rounded-2xl text-slate-800 hover:text-pink-600 font-black text-xs transition-all duration-150 shadow-sm"
                >
                  <svg className="w-5 h-5 text-pink-600 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069v-2.162c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-2.209 0-4 1.79-4 4s1.791 4 4 4 4-1.79 4-4-1.791-4-4-4zm0 6.384c-1.315 0-2.384-1.069-2.384-2.384s1.069-2.384 2.384-2.384 2.384 1.069 2.384 2.384-1.069 2.384-2.384 2.384zm4.271-7.418c-.53 0-.96.43-.96.96s.43.96.96.96.96-.43.96-.96-.43-.96-.96-.96z"/></svg>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">Follow on Instagram</span>
                    <span className="tracking-wide">@fast_service7x24</span>
                  </div>
                </a>
                <a 
                  href="https://www.facebook.com/profile.php?id=61555000777819" 
                  target="_blank" 
                  rel="noreferrer" 
                  className="flex items-center gap-3 bg-gradient-to-r from-blue-500/10 via-blue-600/5 to-transparent border border-blue-500/20 hover:border-blue-600 px-4 py-2.5 rounded-2xl text-slate-800 hover:text-blue-600 font-black text-xs transition-all duration-150 shadow-sm"
                >
                  <svg className="w-5 h-5 text-blue-600 shrink-0" fill="currentColor" viewBox="0 0 24 24"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/></svg>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-slate-400 font-extrabold uppercase">Join us on Facebook</span>
                    <span className="tracking-wide">FastService 7x24</span>
                  </div>
                </a>
              </div>
            </div>

          </div>
          <div className="border-t border-slate-200 mt-12 pt-8 text-center md:flex md:justify-between text-xs font-medium text-slate-400">
            <p>&copy; {new Date().getFullYear()} FastService7x24. All rights reserved.</p>
            <p className="mt-2 md:mt-0">Developed for demo purposes.</p>
          </div>
        </div>
      </footer>

      <Chatbot />
    </div>
  );
}
