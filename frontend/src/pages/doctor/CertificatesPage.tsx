import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { FileText, Download, Printer, RefreshCw } from 'lucide-react';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';

export const CertificatesPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [certType, setCertType] = useState('SICK_LEAVE');
  const [diagnosis, setDiagnosis] = useState('');
  const [days, setDays] = useState('3');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [notes, setNotes] = useState('Patient advised bed rest and complete course of prescribed medications.');
  const [generated, setGenerated] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  const certTypes = [
    { key: 'SICK_LEAVE', label: 'Medical Certificate (Sick Leave)' },
    { key: 'FITNESS', label: 'Fitness Certificate' },
    { key: 'TRAVEL', label: 'Fitness to Travel Certificate' },
    { key: 'DISCHARGE', label: 'Discharge Summary' },
  ];

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/doctor/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      setAppointments(res.data);
      if (res.data.length > 0) {
        setSelectedApp(res.data[0]);
        setDiagnosis(res.data[0].diagnosis || '');
      }
    } catch {
      showNotification('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    if (user?.hospitalId) {
      const savedSig = localStorage.getItem(`doctor_sig_${user.hospitalId}`);
      if (savedSig) {
        setSignature(savedSig);
      } else if ((user as any).digitalSignature) {
        setSignature((user as any).digitalSignature);
      }
    }
  }, [user]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) {
      showNotification('Please select a patient first.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      const reason = `Patient is advised rest for ${days} days from ${fromDate || '__'} to ${toDate || '__'} due to ${diagnosis || 'medical condition'}. Notes: ${notes}`;
      
      await axios.post(`${API_BASE_URL}/doctor/consultation`, {
        appointmentId: selectedApp.id,
        medicalCertificateReason: reason,
        doctorSignature: signature
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setGenerated(true);
      showNotification('Medical certificate generated and signed successfully.', 'success');
    } catch {
      showNotification('Failed to generate medical certificate.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Medical Certificates' }]}
      title="Medical Certificates"
      subtitle="Issue fitness, sick leave and specialist certificates with digital signature"
      actions={generated && selectedApp ? [
        { label: 'Download PDF', icon: <Download size={14} />, onClick: () => window.open(`${REPORT_BASE_URL}/medical-certificate/${selectedApp.id}`, '_blank'), variant: 'primary' },
        { label: 'Print', icon: <Printer size={14} />, onClick: () => window.print(), variant: 'secondary' },
      ] : []}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Patient Selection list */}
        <PageCard className="lg:col-span-1">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Select Patient</h3>
          <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-12 bg-slate-50 rounded-xl animate-pulse" />)
            ) : appointments.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No appointments found</p>
            ) : (
              appointments.map(app => (
                <div
                  key={app.id}
                  onClick={() => {
                    setSelectedApp(app);
                    setDiagnosis(app.diagnosis || '');
                    setGenerated(false);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    selectedApp?.id === app.id ? 'border-[#0A4D8C] bg-blue-50' : 'border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold text-slate-800">{app.patient?.fullName}</p>
                  <p className="text-[10px] text-slate-400">{app.patient?.hospitalId} · {app.appointmentDate}</p>
                </div>
              ))
            )}
          </div>
        </PageCard>

        {/* Certificate Details Form */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Certificate Details</h3>
            <form onSubmit={handleGenerate} className="flex flex-col gap-3">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Certificate Type</label>
                <select value={certType} onChange={e => setCertType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10">
                  {certTypes.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Name</label>
                  <input value={selectedApp?.patient?.fullName || ''} readOnly placeholder="Select patient from left"
                    className="w-full px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Hospital ID</label>
                  <input value={selectedApp?.patient?.hospitalId || ''} readOnly placeholder="Select patient"
                    className="w-full px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Diagnosis / Condition</label>
                <input value={diagnosis} onChange={e => setDiagnosis(e.target.value)} placeholder="Medical condition..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Rest Days</label>
                  <input value={days} onChange={e => setDays(e.target.value)} type="number" min={1}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">From Date</label>
                  <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">To Date</label>
                  <input type="date" value={toDate} onChange={e => setToDate(e.target.value)} required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Doctor's Notes</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
              <button type="submit" disabled={submitting}
                className="py-2.5 rounded-xl bg-[#0A4D8C] text-white text-sm font-bold hover:bg-[#083d70] transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? <><RefreshCw size={14} className="animate-spin" /> Generating...</> : <><FileText size={14} /> Generate & Sign Certificate</>}
              </button>
            </form>
          </PageCard>

          {/* Certificate Preview */}
          <PageCard className={`border-2 ${generated ? 'border-[#0A4D8C]' : 'border-slate-100 opacity-50'}`}>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Certificate Preview</h3>
            <div className="border border-slate-200 rounded-xl p-6 text-xs space-y-3 bg-white">
              <div className="text-center border-b border-slate-200 pb-3">
                <p className="text-lg font-black text-[#0A4D8C]">SP HOSPITALS</p>
                <p className="text-[10px] text-slate-400">Caring for Life, Healing with Compassion</p>
                <p className="text-sm font-bold text-slate-700 mt-2">{certTypes.find(c => c.key === certType)?.label.toUpperCase()}</p>
              </div>
              <div className="space-y-1.5 leading-relaxed">
                <p><span className="text-slate-400">This is to certify that</span> <strong>{selectedApp?.patient?.fullName || '_______________'}</strong></p>
                <p><span className="text-slate-400">Hospital ID:</span> <strong>{selectedApp?.patient?.hospitalId || '___'}</strong></p>
                <p><span className="text-slate-400">is suffering from:</span> <strong>{diagnosis || '_______________'}</strong></p>
                <p><span className="text-slate-400">and is advised rest for</span> <strong>{days} days</strong> <span className="text-slate-400">from</span> <strong>{fromDate || '__'}</strong> <span className="text-slate-400">to</span> <strong>{toDate || '__'}</strong></p>
                <p className="text-slate-500 mt-2">{notes}</p>
              </div>
              <div className="border-t border-slate-200 pt-3 mt-4 flex justify-between items-end">
                <div>
                  <p className="text-slate-400 text-[10px]">Date: {new Date().toLocaleDateString('en-IN')}</p>
                  <p className="text-slate-400 text-[10px]">Place: SP Hospitals, Tamil Nadu</p>
                </div>
                <div className="text-right">
                  <div className="mb-1 flex justify-end">
                    {signature ? (
                      <img src={signature} alt="Signature" className="h-8 w-20 object-contain" />
                    ) : (
                      <div className="h-8 w-20 border-b border-slate-300" />
                    )}
                  </div>
                  <p className="font-bold text-slate-700">{user?.fullName}</p>
                  <p className="text-[9px] text-slate-400">{user?.hospitalId} · {user?.specialization || 'Consultant'}</p>
                </div>
              </div>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};
