import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, StatusBadge, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Receipt, Plus, Download, RefreshCw, Check, X, ShieldAlert, PenTool } from 'lucide-react';

export const BillingDeskPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientId, setPatientId] = useState('');
  const [items, setItems] = useState([{ description: 'Consultation Fee', amount: 500 }]);
  const [submitting, setSubmitting] = useState(false);
  const [payingId, setPayingId] = useState<number | null>(null);

  // Signature Modal states
  const [selectedBill, setSelectedBill] = useState<any | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/reception/bills`, { headers: { Authorization: `Bearer ${token}` } });
      setBills(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const total = items.reduce((sum, item) => sum + (item.amount || 0), 0);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId.trim()) { showNotification('Enter patient Hospital ID', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/reception/bills`, { patientHospitalId: patientId, items, totalAmount: total }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Invoice created successfully!', 'success');
      setPatientId(''); setItems([{ description: 'Consultation Fee', amount: 500 }]);
      fetchData();
    } catch (err: any) { showNotification(err.response?.data?.message || 'Failed to create invoice', 'error'); }
    finally { setSubmitting(false); }
  };

  // Canvas Drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#0A4D8C';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e) ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = ('touches' in e) ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    e.preventDefault();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const hRatio = canvas.width / img.width;
        const vRatio = canvas.height / img.height;
        const ratio  = Math.min(hRatio, vRatio);
        const centerShift_x = (canvas.width - img.width * ratio) / 2;
        const centerShift_y = (canvas.height - img.height * ratio) / 2;  
        ctx.drawImage(img, 0, 0, img.width, img.height,
                           centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);  
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleCheckoutSubmit = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check if the canvas is blank/empty
    const blank = document.createElement('canvas');
    blank.width = canvas.width;
    blank.height = canvas.height;
    if (canvas.toDataURL() === blank.toDataURL()) {
      showNotification('Please sign to authorize invoice generation and payment clearance!', 'warning');
      return;
    }

    const sigData = canvas.toDataURL();
    setPayingId(selectedBill.id);
    const billId = selectedBill.id;
    setSelectedBill(null);

    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/reception/bills/checkout`, {
        billId: billId.toString(),
        paymentMethod: 'CASH',
        receptionistSignature: sigData
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showNotification('Invoice signed and payment collected successfully!', 'success');
      fetchData();
    } catch {
      showNotification('Failed to process payment.', 'error');
    } finally {
      setPayingId(null);
    }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Reception Portal', path: '/reception/dashboard' }, { label: 'Billing Desk' }]}
      title="Billing Desk"
      subtitle="Generate invoices, collect payments and manage billing records"
      actions={[{ label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' }]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Create Invoice</h3>
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Hospital ID *</label>
              <input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="e.g. P101" required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#D97706]/10" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Bill Items</label>
                <button type="button" onClick={() => setItems([...items, { description: '', amount: 0 }])}
                  className="text-[10px] text-[#0A4D8C] font-bold hover:underline">+ Add Item</button>
              </div>
              <div className="flex flex-col gap-1.5 font-sans">
                {items.map((item, i) => (
                  <div key={i} className="flex gap-2">
                    <input value={item.description} onChange={e => { const u = [...items]; u[i].description = e.target.value; setItems(u); }}
                      placeholder="Description" className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#0A4D8C]/20" />
                    <input value={item.amount} type="number" onChange={e => { const u = [...items]; u[i].amount = Number(e.target.value); setItems(u); }}
                      placeholder="₹" className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-right focus:outline-none focus:ring-1 focus:ring-[#0A4D8C]/20" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between items-center py-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-600">Total</span>
              <span className="text-lg font-black text-[#D97706]">₹ {total.toLocaleString()}</span>
            </div>
            <button type="submit" disabled={submitting}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#D97706] text-white text-sm font-bold hover:bg-[#B45309] transition-colors disabled:opacity-60">
              {submitting ? <><RefreshCw size={14} className="animate-spin" /> Creating...</> : <><Receipt size={14} /> Create Invoice</>}
            </button>
          </form>
        </PageCard>

        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Billing Records</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-slate-100">
                    {['Invoice', 'Patient', 'Amount', 'Date', 'Status', 'PDF', 'Action'].map(h => (
                      <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? Array.from({length:5}).map((_,i) => <SkeletonRow key={i} cols={7} />) :
                  bills.length === 0 ? (
                    <tr><td colSpan={7}><EmptyState message="No billing records yet" icon={<Receipt size={36} className="text-slate-200"/>}/></td></tr>
                  ) : bills.map(b => (
                    <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-3 py-2.5 text-xs font-bold text-[#D97706] font-mono">INV{String(b.id).padStart(5,'0')}</td>
                      <td className="px-3 py-2.5 text-xs font-semibold text-slate-800">{b.patient?.fullName || b.patientName}</td>
                      <td className="px-3 py-2.5 text-xs font-bold text-slate-700">₹ {b.totalAmount?.toLocaleString()}</td>
                      <td className="px-3 py-2.5 text-xs text-slate-400">{b.billingDate?.split('T')[0] || b.createdAt?.split('T')[0] || '--'}</td>
                      <td className="px-3 py-2.5"><StatusBadge status={b.status || 'UNPAID'} /></td>
                      <td className="px-3 py-2.5">
                        <button
                          onClick={() => {
                            if (b.status !== 'PAID') {
                              showNotification('Invoice must be settled and signed by receptionist first before generating PDF!', 'warning');
                            } else {
                              window.open(`${REPORT_BASE_URL}/invoice/${b.id}`, '_blank');
                            }
                          }}
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                            b.status === 'PAID'
                              ? 'bg-slate-50 text-slate-600 hover:bg-[#0A4D8C] hover:text-white'
                              : 'bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer'
                          }`}
                        >
                          <Download size={10} /> PDF
                        </button>
                      </td>
                      <td className="px-3 py-2.5">
                        {b.status !== 'PAID' ? (
                          <button onClick={() => setSelectedBill(b)} disabled={payingId === b.id}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700 transition-colors disabled:opacity-50">
                            {payingId === b.id ? 'Settling...' : 'Collect Cash & Sign'}
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5">
                            <Check size={11} /> Paid & Signed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PageCard>
        </div>
      </div>

      {/* Signature Checkout Modal */}
      {selectedBill && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
                <PenTool size={16} className="text-[#0A4D8C]" /> Settle Invoice & Collect Cash
              </h3>
              <button onClick={() => setSelectedBill(null)} className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600">
                <X size={16} />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 mb-4 text-xs space-y-2">
              <div className="flex justify-between"><span className="text-slate-400">Patient:</span> <strong className="text-slate-700">{selectedBill.patient?.fullName}</strong></div>
              <div className="flex justify-between"><span className="text-slate-400">Hospital ID:</span> <strong className="text-slate-700">{selectedBill.patient?.hospitalId}</strong></div>
              <div className="flex justify-between border-t border-slate-200/60 pt-2"><span className="text-slate-400 font-bold">Total Amount Due:</span> <strong className="text-[#D97706] text-sm">₹ {selectedBill.totalAmount?.toLocaleString()}</strong></div>
            </div>

            <div className="mb-4">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Receptionist Digital Signature *</label>
                <button onClick={clearCanvas} className="text-[10px] text-red-500 font-bold hover:underline">Clear Canvas</button>
              </div>
              <div className="border border-slate-200 rounded-2xl overflow-hidden bg-slate-50 h-32 relative">
                <canvas
                  ref={canvasRef}
                  width={380}
                  height={128}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-full cursor-crosshair"
                />
              </div>
              <div className="flex justify-between items-center mt-1.5 px-1">
                <p className="text-[9px] text-slate-400">Draw signature or upload image:</p>
                <label className="text-[9px] text-[#0A4D8C] font-extrabold hover:underline cursor-pointer flex items-center gap-0.5">
                  Browse File
                  <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setSelectedBill(null)} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleCheckoutSubmit} className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors">
                Confirm & Sign Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </ModulePageLayout>
  );
};
