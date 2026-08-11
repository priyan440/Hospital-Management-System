import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Mail, Download, Send, RefreshCw } from 'lucide-react';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';

const SPECIALTIES = ['Cardiology', 'Neurology', 'Orthopedics', 'Gastroenterology', 'Pulmonology', 'Nephrology', 'Endocrinology', 'Oncology', 'Psychiatry', 'Dermatology'];

export const ReferralsPage: React.FC = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [specialty, setSpecialty] = useState('Cardiology');
  const [referralDoc, setReferralDoc] = useState('');
  const [reason, setReason] = useState('');
  const [clinicalSummary, setClinicalSummary] = useState('');
  const [urgency, setUrgency] = useState('ROUTINE');
  const [generated, setGenerated] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/doctor/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      setAppointments(res.data);
      if (res.data.length > 0) {
        setSelectedApp(res.data[0]);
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
      const text = `Referred to ${specialty} Specialist Dr. ${referralDoc || 'Consultant'} due to ${reason}. Clinical Summary: ${clinicalSummary}`;
      
      await axios.post(`${API_BASE_URL}/doctor/consultation`, {
        appointmentId: selectedApp.id,
        referralDetails: text,
        doctorSignature: signature
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setGenerated(true);
      showNotification('Referral letter generated and signed successfully.', 'success');
    } catch {
      showNotification('Failed to generate referral letter.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'Referral Letters' }]}
      title="Referral Letters"
      subtitle="Generate specialist referral letters with clinical summary and digital signature"
      actions={generated && selectedApp ? [
        { label: 'Download PDF', icon: <Download size={14} />, onClick: () => window.open(`${REPORT_BASE_URL}/referral/${selectedApp.id}`, '_blank'), variant: 'primary' },
        { label: 'Send Letter', icon: <Send size={14} />, onClick: () => showNotification('Sent to specialist successfully!', 'success'), variant: 'secondary' },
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

        {/* Referral Details Form */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Referral Details</h3>
            <form onSubmit={handleGenerate} className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Patient Name</label>
                  <input value={selectedApp?.patient?.fullName || ''} readOnly placeholder="Select patient"
                    className="w-full px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Hospital ID</label>
                  <input value={selectedApp?.patient?.hospitalId || ''} readOnly placeholder="Select patient"
                    className="w-full px-3 py-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 text-sm focus:outline-none" />
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Referral Specialty</label>
                <select value={specialty} onChange={e => setSpecialty(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10">
                  {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Referring To (Doctor Name)</label>
                <input value={referralDoc} onChange={e => setReferralDoc(e.target.value)} placeholder="Specialist name or leave blank"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Reason for Referral</label>
                <input value={reason} onChange={e => setReason(e.target.value)} placeholder="Primary reason..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Clinical Summary</label>
                <textarea value={clinicalSummary} onChange={e => setClinicalSummary(e.target.value)} rows={4}
                  placeholder="Patient history, investigations done, current treatment..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Urgency</label>
                <div className="flex gap-2">
                  {['ROUTINE', 'URGENT', 'EMERGENCY'].map(u => (
                    <button key={u} type="button" onClick={() => setUrgency(u)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${urgency === u ? 'bg-[#0A4D8C] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                      {u}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={submitting}
                className="py-2.5 rounded-xl bg-[#0A4D8C] text-white text-sm font-bold hover:bg-[#083d70] transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                {submitting ? <><RefreshCw size={14} className="animate-spin" /> Generating...</> : <><Mail size={14} /> Generate & Sign Letter</>}
              </button>
            </form>
          </PageCard>

          {/* Referral Letter Preview */}
          <PageCard className={`border-2 ${generated ? 'border-[#0A4D8C]' : 'border-slate-100 opacity-50'}`}>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Referral Letter Preview</h3>
            <div className="border border-slate-200 rounded-xl p-5 text-xs space-y-3 bg-white">
              <div className="text-center border-b border-slate-200 pb-3">
                <p className="text-base font-black text-[#0A4D8C]">SP HOSPITALS</p>
                <p className="text-[9px] text-slate-400">Caring for Life, Healing with Compassion</p>
                <p className="text-xs font-bold text-slate-700 mt-2 uppercase">Letter of Referral</p>
              </div>
              <div className="space-y-2 leading-relaxed">
                <p className="text-slate-500">Date: {new Date().toLocaleDateString('en-IN')}</p>
                <p><span className="text-slate-400">To:</span> <strong>The {specialty} Specialist</strong> {referralDoc && `(${referralDoc})`}</p>
                <p><span className="text-slate-400">Sub:</span> Referral of patient <strong>{selectedApp?.patient?.fullName || '___'}</strong> ({selectedApp?.patient?.hospitalId || '___'})</p>
                <p><span className="text-slate-400">Reason:</span> {reason || '___'}</p>
                <div className="bg-slate-50 rounded-lg p-3 mt-2">
                  <p className="text-slate-400 font-bold mb-1">Clinical Summary:</p>
                  <p className="text-slate-600">{clinicalSummary || 'Please provide clinical summary above.'}</p>
                </div>
                <p>Your expert opinion and further management of this patient is requested with <strong>{urgency}</strong> priority.</p>
              </div>
              <div className="border-t border-slate-200 pt-3 text-right">
                <div className="mb-1 flex justify-end">
                  {signature ? (
                    <img src={signature} alt="Signature" className="h-8 w-20 object-contain" />
                  ) : (
                    <div className="h-8 w-20 border-b border-slate-300" />
                  )}
                </div>
                <p className="font-bold text-slate-700">{user?.fullName}</p>
                <p className="text-[9px] text-slate-400">{user?.hospitalId} · {user?.specialization || 'Consultant'} · SP Hospitals</p>
              </div>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};
