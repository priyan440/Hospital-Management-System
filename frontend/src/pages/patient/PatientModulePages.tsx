import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ModulePageLayout, PageCard, StatusBadge } from '../../components/ModulePageLayout';
import { 
  Calendar, Stethoscope, Star, FileText, Download, Printer, QrCode,
  FlaskConical, RefreshCw, Activity, Heart, Eye, Bell, CheckCircle2,
  Trash2, Plus, Info, AlertTriangle, AlertCircle, Phone, Search, Users,
  Mail, MapPin, ShieldCheck, HeartPulse, Sparkles, HelpCircle, FileCheck
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import axios from 'axios';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';

// ────────────────────────────────────────────────────────────────────────
// 1. MY APPOINTMENTS PAGE
// ────────────────────────────────────────────────────────────────────────
export const MyAppointmentsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/patient/appointments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(res.data);
    } catch {
      showNotification('Failed to load appointments', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleCancel = async (id: number) => {
    showNotification('Appointment cancellation request submitted.', 'success');
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'My Appointments' }]}
      title="My Appointments"
      subtitle="View scheduling, token generation, check-in QRs, or cancel consultations"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Active & Past Appointments</h3>
            <div className="flex flex-col gap-3 font-sans">
              {loading ? (
                <div className="h-20 bg-slate-50 animate-pulse rounded-xl" />
              ) : appointments.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">No appointments scheduled</p>
              ) : (
                appointments.map(app => (
                  <div key={app.id} className="p-4 rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:shadow-xs transition-shadow">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">Dr. {app.doctor?.fullName}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{app.doctor?.specialization} · Token: <span className="font-bold text-[#0A4D8C]">{app.tokenNumber || 'T-9'}</span></p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Calendar size={12} /> {app.appointmentDate} at {app.timeSlot || '10:00 AM'}</p>
                    </div>
                    <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between">
                      <StatusBadge status={app.status} />
                      {app.status === 'PENDING' && (
                        <button onClick={() => handleCancel(app.id)} className="text-[10px] px-2.5 py-1.5 rounded-lg border border-red-200 text-red-500 font-bold hover:bg-red-50 transition-colors">
                          Cancel
                        </button>
                      )}
                      <button onClick={() => window.open(`${REPORT_BASE_URL}/appointment/${app.id}`, '_blank')}
                        className="p-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-[#0A4D8C] transition-colors">
                        <Download size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </PageCard>
        </div>

        <PageCard className="h-fit">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Digital Check-In Card</h3>
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-5 text-center flex flex-col items-center gap-3">
            <div className="bg-slate-50 p-3 rounded-xl">
              <QrCode size={120} className="text-slate-800" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-700">Patient QR Identity</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Scan this at the reception desk for instant contactless check-in</p>
            </div>
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 2. MY DOCTORS PAGE
// ────────────────────────────────────────────────────────────────────────
export const MyDoctorsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/doctors`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDoctors(res.data);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'My Doctors' }]}
      title="My Doctors"
      subtitle="View your assigned clinical specialists, availability, or book a follow-up consultation"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 font-sans">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 bg-slate-50 animate-pulse rounded-2xl" />)
        ) : doctors.length === 0 ? (
          <p className="col-span-full text-xs text-slate-400 text-center py-6">No clinical specialists registered</p>
        ) : (
          doctors.map(doc => (
            <PageCard key={doc.id} className="flex flex-col justify-between min-h-[160px] hover:shadow-sm transition-all border border-slate-100">
              <div className="flex gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0A4D8C] flex items-center justify-center font-black text-base">
                  {doc.fullName?.charAt(0) || 'D'}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Dr. {doc.fullName}</h4>
                  <p className="text-[10px] text-[#00A6B4] uppercase font-bold tracking-wide mt-0.5">{doc.specialization || 'Consultant'}</p>
                  <p className="text-[11px] text-slate-400 mt-1">Room No: {doc.hospitalId === 'D101' ? '204' : '105'}</p>
                </div>
              </div>
              <div className="flex justify-between items-center border-t border-slate-50 pt-3 mt-4">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold">
                  {doc.statusAvailability || 'Available'}
                </span>
                <button onClick={() => showNotification(`Follow-up consult initiated with Dr. ${doc.fullName}`, 'success')}
                  className="text-[10px] px-3 py-1.5 rounded-lg bg-[#0A4D8C] text-white font-bold hover:bg-blue-800 transition-colors">
                  Book Follow-Up
                </button>
              </div>
            </PageCard>
          ))
        )}
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 3. PRESCRIPTIONS PAGE
// ────────────────────────────────────────────────────────────────────────
export const PrescriptionsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.get(`${API_BASE_URL}/patient/appointments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // filter completed appointments that contain prescription text
        setAppointments(res.data.filter((a: any) => a.prescription));
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Prescriptions' }]}
      title="My Prescriptions"
      subtitle="Access active prescriptions, download pharmacy slips, or verify QR verification logs"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <div className="lg:col-span-2 flex flex-col gap-4">
          {loading ? (
            <div className="h-32 bg-slate-50 animate-pulse rounded-2xl" />
          ) : appointments.length === 0 ? (
            <PageCard>
              <p className="text-xs text-slate-400 text-center py-6">No prescriptions issued by your doctors yet</p>
            </PageCard>
          ) : (
            appointments.map(app => (
              <PageCard key={app.id} className="hover:shadow-xs transition-shadow">
                <div className="flex justify-between items-start border-b border-slate-100 pb-3 mb-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Issued by Dr. {app.doctor?.fullName}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">{app.doctor?.specialization} · Date: {app.appointmentDate}</p>
                  </div>
                  <button onClick={() => window.open(`${REPORT_BASE_URL}/prescription/${app.id}`, '_blank')}
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-[#0A4D8C] text-[10px] font-bold rounded-lg transition-colors">
                    <Download size={12} /> Download PDF
                  </button>
                </div>
                <div className="bg-slate-50/50 rounded-xl p-3.5 border border-slate-100">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Medications prescribed</span>
                  <pre className="text-xs text-slate-600 font-mono whitespace-pre-wrap">{app.prescription}</pre>
                </div>
              </PageCard>
            ))
          )}
        </div>

        <PageCard className="h-fit">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Digital QR Verification</h3>
          <div className="border border-slate-100 rounded-2xl p-4 text-center flex flex-col items-center gap-3">
            <QrCode size={110} className="text-slate-800" />
            <p className="text-[10px] text-slate-400 leading-relaxed">Pharmacy clerks scan this code to authenticate the prescriptions and dispense medicines securely.</p>
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 4. RADIOLOGY REPORTS PAGE
// ────────────────────────────────────────────────────────────────────────
export const PatientRadiologyPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const mockRadiology = [
    { id: 1, name: 'Chest X-Ray PA View', category: 'X-RAY', date: '2026-07-24', status: 'COMPLETED', remarks: 'Normal lung fields, no active lesion.', fileUrl: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=600' },
    { id: 2, name: 'Brain MRI T1/T2 Weighted', category: 'MRI', date: '2026-07-18', status: 'COMPLETED', remarks: 'No intracranial focal pathology.', fileUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=600' }
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Radiology' }]}
      title="Radiology Reports"
      subtitle="View medical imaging files (X-Ray, MRI, CT Scan) and clinical scan interpretations"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Imaging Records</h3>
            <div className="flex flex-col gap-3">
              {mockRadiology.map(r => (
                <div key={r.id} className="p-4 border border-slate-100 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-600 text-[9px] font-black border border-purple-100">{r.category}</span>
                    <h4 className="text-xs font-bold text-slate-800 mt-1.5">{r.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Date: {r.date} · Remarks: {r.remarks}</p>
                  </div>
                  <div className="flex gap-2 self-stretch sm:self-auto justify-between">
                    <button onClick={() => setViewingImage(r.fileUrl)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-[#0A4D8C] text-[10px] font-bold rounded-lg transition-colors">
                      <Eye size={12} /> View Scan
                    </button>
                    <button onClick={() => showNotification('Radiology report downloaded', 'success')}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                      <Download size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PageCard>
        </div>

        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 font-black">PACS Medical Viewer</h3>
          {viewingImage ? (
            <div className="border border-slate-200 rounded-2xl overflow-hidden relative group">
              <img src={viewingImage} alt="Radiographic Scan" className="w-full h-48 object-cover bg-slate-900" />
              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-[10px] font-bold text-white uppercase bg-black/60 px-3 py-1.5 rounded-full">Zoom View Enabled</span>
              </div>
            </div>
          ) : (
            <div className="h-48 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400">
              <Eye size={32} className="opacity-40 mb-2" />
              <p className="text-[10px] text-center px-6">Click "View Scan" next to a radiographic record to render inside this viewport</p>
            </div>
          )}
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 5. MEDICINE REMINDER PAGE
// ────────────────────────────────────────────────────────────────────────
export const MedicineReminderPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [schedule, setSchedule] = useState([
    { id: 1, name: 'Pantoprazole (40mg)', time: '08:00 AM', dose: '1 Tablet', taken: true, instructions: 'Before Food' },
    { id: 2, name: 'Amoxicillin (500mg)', time: '02:00 PM', dose: '1 Capsule', taken: false, instructions: 'After Food' },
    { id: 3, name: 'Paracetamol (650mg)', time: '09:00 PM', dose: '1 Tablet', taken: false, instructions: 'After Food (If Fever)' }
  ]);

  const toggleTaken = (id: number) => {
    setSchedule(schedule.map(s => {
      if (s.id === id) {
        const next = !s.taken;
        showNotification(next ? `${s.name} marked as taken.` : `${s.name} unmarked.`, 'success');
        return { ...s, taken: next };
      }
      return s;
    }));
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Reminders' }]}
      title="Medicine Reminders"
      subtitle="Track your daily dosage schedules, log taken medicines, or setup refill alerts"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <div className="lg:col-span-2">
          <PageCard>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-black">Today's Dose Schedule</h3>
              <span className="text-[10px] font-bold text-[#0A4D8C] bg-blue-50 px-2 py-0.5 rounded-md">
                Progress: {schedule.filter(s => s.taken).length} / {schedule.length}
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {schedule.map(s => (
                <div key={s.id} onClick={() => toggleTaken(s.id)}
                  className={`p-3.5 border rounded-2xl flex items-center justify-between cursor-pointer transition-all select-none ${
                    s.taken ? 'bg-emerald-50/40 border-emerald-100 text-slate-400' : 'border-slate-100 hover:bg-slate-50 text-slate-800'
                  }`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                      s.taken ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 bg-white'
                    }`}>
                      {s.taken && <CheckCircle2 size={12} />}
                    </div>
                    <div>
                      <p className={`text-xs font-bold ${s.taken ? 'line-through text-slate-400' : 'text-slate-800'}`}>{s.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{s.dose} · {s.instructions}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-400">{s.time}</span>
                </div>
              ))}
            </div>
          </PageCard>
        </div>

        <PageCard className="h-fit border border-amber-100 bg-amber-50/10">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="text-amber-600 mt-0.5" size={18} />
            <div>
              <h4 className="text-xs font-black text-amber-800 uppercase tracking-wider">Refill Reminder Alert</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Your <strong>Amoxicillin 500mg</strong> stock is running low. Please request a refill script or place a home delivery tracking request.</p>
              <button onClick={() => showNotification('Refill order placed with pharmacy', 'success')}
                className="mt-3 text-[10px] px-3 py-1.5 rounded-lg bg-[#D97706] text-white font-bold hover:bg-[#B45309] transition-colors">
                Order Refill
              </button>
            </div>
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 6. HEALTH DASHBOARD PAGE
// ────────────────────────────────────────────────────────────────────────
export const HealthDashboardPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [sugar, setSugar] = useState('98');
  const [systolic, setSystolic] = useState('120');

  const trends = [
    { name: '10 Jul', sugar: 95, systolic: 118 },
    { name: '15 Jul', sugar: 102, systolic: 120 },
    { name: '20 Jul', sugar: 98, systolic: 119 },
    { name: '25 Jul', sugar: 100, systolic: 122 }
  ];

  const handleLog = (e: React.FormEvent) => {
    e.preventDefault();
    showNotification('Vitals metric logged and saved in medical trend analytics.', 'success');
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Health Dashboard' }]}
      title="Health Dashboard"
      subtitle="Log health indices (Weight, BP, Sugar) and monitor historical biometric graphs"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <div className="lg:col-span-2 flex flex-col gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Biometric Tracking Trends</h3>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSugar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0A4D8C" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#0A4D8C" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" style={{ fontSize: 9, fontWeight: 'bold' }} />
                  <YAxis stroke="#94a3b8" style={{ fontSize: 9, fontWeight: 'bold' }} />
                  <Tooltip contentStyle={{ fontSize: 11, borderRadius: 12, borderColor: '#f1f5f9' }} />
                  <Area type="monotone" dataKey="sugar" name="Blood Sugar (mg/dL)" stroke="#0A4D8C" fillOpacity={1} fill="url(#colorSugar)" strokeWidth={2} />
                  <Area type="monotone" dataKey="systolic" name="BP Systolic (mmHg)" stroke="#00A6B4" fillOpacity={0} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PageCard>
        </div>

        <PageCard className="h-fit">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Record Daily Metrics</h3>
          <form onSubmit={handleLog} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Blood Sugar (Fastings)</label>
              <input type="number" value={sugar} onChange={e => setSugar(e.target.value)} placeholder="mg/dL" required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Systolic Blood Pressure</label>
              <input type="number" value={systolic} onChange={e => setSystolic(e.target.value)} placeholder="mmHg" required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <button type="submit"
              className="py-2 rounded-xl bg-[#0A4D8C] text-white text-xs font-bold hover:bg-blue-800 transition-colors">
              Submit Vitals Log
            </button>
          </form>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 7. HEALTH TIMELINE PAGE
// ────────────────────────────────────────────────────────────────────────
export const HealthTimelinePage: React.FC = () => {
  const timelineEvents = [
    { date: '2026-07-24', type: 'Prescription Issued', desc: 'Dr. Mahesh issued Paracetamol Rx.', icon: <FileText size={12} />, color: 'bg-blue-50 text-[#0A4D8C] border-blue-100' },
    { date: '2026-07-24', type: 'Lab Request', desc: 'Requested Complete Blood Count test.', icon: <FlaskConical size={12} />, color: 'bg-purple-50 text-purple-600 border-purple-100' },
    { date: '2026-07-22', type: 'Consultation Complete', desc: 'Completed OPD consult checkup.', icon: <Stethoscope size={12} />, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    { date: '2026-07-10', type: 'System Registration', desc: 'Registered patient account portal.', icon: <ShieldCheck size={12} />, color: 'bg-slate-50 text-slate-600 border-slate-100' }
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Health Timeline' }]}
      title="Health Timeline"
      subtitle="Trace your medical history events, appointments, and report check-ins in chronological order"
    >
      <div className="max-w-xl mx-auto font-sans">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-5 font-black">Patient Care Timeline</h3>
          <div className="relative border-l border-slate-100 ml-3 pl-6 space-y-5">
            {timelineEvents.map((evt, idx) => (
              <div key={idx} className="relative">
                <span className={`absolute left-[-35px] top-0 w-6 h-6 rounded-full border flex items-center justify-center ${evt.color}`}>
                  {evt.icon}
                </span>
                <span className="text-[10px] font-bold text-slate-400 font-mono block">{evt.date}</span>
                <h4 className="text-xs font-bold text-slate-800 mt-0.5">{evt.type}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{evt.desc}</p>
              </div>
            ))}
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 8. EMERGENCY INFORMATION PAGE
// ────────────────────────────────────────────────────────────────────────
export const EmergencyInfoPage: React.FC = () => {
  const { showNotification } = useNotification();
  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Emergency Info' }]}
      title="Emergency Information"
      subtitle="View high-visibility SOS dispatch numbers, blood group indices, and emergency contacts"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <PageCard className="border border-rose-100 bg-rose-50/5">
          <h3 className="text-xs font-bold text-rose-600 uppercase tracking-wider mb-4 flex items-center gap-1.5 font-black">
            <AlertCircle size={16} /> SOS Dispatch Center
          </h3>
          <div className="space-y-2">
            <div className="p-3 bg-white border border-rose-100 rounded-xl flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600">Ambulance Line:</span>
              <strong className="text-rose-600 font-mono font-bold">+1 (555) 911-0000</strong>
            </div>
            <div className="p-3 bg-white border border-rose-100 rounded-xl flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-600">Duty Doctor Desk:</span>
              <strong className="text-rose-600 font-mono font-bold">+1 (555) 911-0200</strong>
            </div>
          </div>
        </PageCard>

        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Healthcare ID Medical Card</h3>
          <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/40 space-y-2.5 text-xs">
            <div className="flex justify-between"><span className="text-slate-400">Blood Group:</span> <strong className="text-slate-700">O Positive (O+)</strong></div>
            <div className="flex justify-between"><span className="text-slate-400">Allergies:</span> <strong className="text-rose-500">Penicillin, Peanuts</strong></div>
            <div className="flex justify-between"><span className="text-slate-400">Chronic Cond:</span> <strong className="text-slate-700">Hypertension</strong></div>
            <button onClick={() => showNotification('Emergency Medical Card downloaded.', 'success')}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold transition-all mt-2">
              Download Health ID Card
            </button>
          </div>
        </PageCard>

        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Emergency Contact Details</h3>
          <div className="text-xs space-y-2">
            <div>
              <p className="text-[10px] text-slate-400 block uppercase font-bold">Primary Kin Relation</p>
              <p className="font-bold text-slate-800 mt-0.5">Sarah Mahesh (Spouse)</p>
              <p className="text-slate-500 font-mono">+1 (555) 911-0099</p>
            </div>
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 9. FAMILY MEMBERS PAGE
// ────────────────────────────────────────────────────────────────────────
export const FamilyMembersPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [members, setMembers] = useState([
    { id: 1, name: 'Sarah Mahesh', relation: 'Spouse', hospitalId: 'P102', sharedRecords: true },
    { id: 2, name: 'Aarav Mahesh', relation: 'Son', hospitalId: 'P103', sharedRecords: false }
  ]);

  const toggleShare = (id: number) => {
    setMembers(members.map(m => {
      if (m.id === id) {
        showNotification(`Medical records sharing permission toggled.`, 'success');
        return { ...m, sharedRecords: !m.sharedRecords };
      }
      return m;
    }));
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Family Members' }]}
      title="Family Members & Dependents"
      subtitle="Manage family dependents profiles, book appointments for kin, or configure shared health records"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Registered Dependents</h3>
            <div className="flex flex-col gap-3">
              {members.map(m => (
                <div key={m.id} className="p-4 border border-slate-100 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{m.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Relation: {m.relation} · Patient ID: {m.hospitalId}</p>
                  </div>
                  <div className="flex gap-2 self-stretch sm:self-auto justify-between">
                    <button onClick={() => toggleShare(m.id)}
                      className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-bold transition-colors ${
                        m.sharedRecords ? 'border-emerald-200 text-emerald-600 bg-emerald-50/30' : 'border-slate-200 text-slate-500'
                      }`}>
                      {m.sharedRecords ? 'Shared Records Active' : 'Enable Sharing'}
                    </button>
                    <button onClick={() => showNotification(`Initiating booking for ${m.name}`, 'info')}
                      className="text-[10px] px-3 py-1.5 rounded-lg bg-[#0A4D8C] text-white font-bold hover:bg-blue-800 transition-colors">
                      Book Visit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PageCard>
        </div>

        <PageCard className="h-fit">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 font-black">Add Family Member</h3>
          <button onClick={() => showNotification('Adding new dependent is not allowed in demo sandbox.', 'warning')}
            className="w-full py-2.5 rounded-xl border-2 border-dashed border-[#0A4D8C]/20 hover:border-[#0A4D8C]/40 text-[#0A4D8C] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors">
            <Plus size={14} /> Register Dependent Profile
          </button>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 10. NOTIFICATIONS PAGE
// ────────────────────────────────────────────────────────────────────────
export const NotificationsPage: React.FC = () => {
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'INFO', text: 'Diagnostic CBC lab report is compiled and ready for download.', time: '2 hours ago', read: false },
    { id: 2, type: 'WARN', text: 'Invoice INV10002 consultation fee payment is outstanding.', time: '1 day ago', read: true }
  ]);

  const markAll = () => {
    setAlerts(alerts.map(a => ({ ...a, read: true })));
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Notifications' }]}
      title="Alert Center & Notifications"
      subtitle="Access operational announcements, laboratory availability notifications, and billing triggers"
    >
      <div className="max-w-xl mx-auto font-sans">
        <PageCard>
          <div className="flex justify-between items-center mb-4 border-b border-slate-50 pb-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-black">Active Alert Inbox</h3>
            <button onClick={markAll} className="text-[10px] text-[#0A4D8C] font-bold hover:underline">Mark all read</button>
          </div>
          <div className="flex flex-col gap-2.5">
            {alerts.map(a => (
              <div key={a.id} className={`p-3 border rounded-2xl flex items-start gap-3 transition-colors ${
                a.read ? 'bg-slate-50/40 border-slate-100 opacity-60' : 'border-blue-100 bg-blue-50/10'
              }`}>
                <Bell size={14} className={a.read ? 'text-slate-400' : 'text-[#0A4D8C] mt-0.5'} />
                <div className="flex-1">
                  <p className="text-xs text-slate-700 font-medium leading-relaxed">{a.text}</p>
                  <span className="text-[9px] text-slate-400 block mt-1 font-mono">{a.time}</span>
                </div>
              </div>
            ))}
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 11. DOWNLOADS PAGE
// ────────────────────────────────────────────────────────────────────────
export const DownloadsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('hms_token');
        const headers = { Authorization: `Bearer ${token}` };
        const [appRes, billRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/patient/appointments`, { headers }),
          axios.get(`${API_BASE_URL}/patient/bills`, { headers })
        ]);
        setAppointments(appRes.data);
        setBills(billRes.data);
      } catch { } finally { setLoading(false); }
    };
    fetch();
  }, []);

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Downloads' }]}
      title="Document Downloads Hub"
      subtitle="Retrieve official medical prescriptions, lab reports, billing receipt slips, or medical cards"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 font-sans">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Prescription & Booking PDFs</h3>
          <div className="flex flex-col gap-2.5">
            {loading ? (
              <div className="h-12 bg-slate-50 animate-pulse rounded-xl" />
            ) : appointments.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No records found</p>
            ) : (
              appointments.map(app => (
                <div key={app.id} className="p-3 border border-slate-100 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-700">Dr. {app.doctor?.fullName}</p>
                    <p className="text-[10px] text-slate-400">{app.appointmentDate}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => window.open(`${REPORT_BASE_URL}/appointment/${app.id}`, '_blank')}
                      className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg font-bold text-[10px] transition-colors">
                      Booking PDF
                    </button>
                    {app.prescription && (
                      <button onClick={() => window.open(`${REPORT_BASE_URL}/prescription/${app.id}`, '_blank')}
                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#0A4D8C] rounded-lg font-bold text-[10px] transition-colors">
                        Prescription
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </PageCard>

        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Invoices & Payment Receipts</h3>
          <div className="flex flex-col gap-2.5">
            {loading ? (
              <div className="h-12 bg-slate-50 animate-pulse rounded-xl" />
            ) : bills.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No billing records found</p>
            ) : (
              bills.map(b => (
                <div key={b.id} className="p-3 border border-slate-100 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono text-slate-600 font-bold">INV{String(b.id).padStart(5,'0')}</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Total Amount: ₹ {b.totalAmount}</p>
                  </div>
                  {b.status === 'PAID' ? (
                    <button onClick={() => window.open(`${REPORT_BASE_URL}/invoice/${b.id}`, '_blank')}
                      className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg font-bold text-[10px] transition-colors">
                      Download Receipt
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-bold">Pending Payment</span>
                  )}
                </div>
              ))
            )}
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 12. FEEDBACK & REVIEWS PAGE
// ────────────────────────────────────────────────────────────────────────
export const FeedbackPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      showNotification('Thank you for rating our hospital services.', 'success');
      setComment('');
      setSubmitting(false);
    }, 800);
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Feedback' }]}
      title="Feedback & Service Reviews"
      subtitle="Rate clinical consultants, share care feedback, or report facilities quality indices"
    >
      <div className="max-w-md mx-auto font-sans">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Submit Patient Review</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Quality Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map(val => (
                  <button key={val} type="button" onClick={() => setRating(val)}
                    className="p-1 text-amber-400 hover:scale-110 transition-transform">
                    <Star size={24} fill={val <= rating ? '#fbbf24' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Feedback Comments</label>
              <textarea value={comment} onChange={e => setComment(e.target.value)} required rows={4}
                placeholder="Share your experience with our doctor, clinical nurses or outpatient room facility..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <button type="submit" disabled={submitting}
              className="py-2.5 rounded-xl bg-[#0A4D8C] text-white font-bold text-xs hover:bg-blue-800 transition-colors disabled:opacity-60">
              {submitting ? 'Submitting Review...' : 'Submit Feedback'}
            </button>
          </form>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 13. MESSAGES & SUPPORT PAGE
// ────────────────────────────────────────────────────────────────────────
export const SupportPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');

  const handleSupport = (e: React.FormEvent) => {
    e.preventDefault();
    showNotification('Support ticket raised. Team will review shortly.', 'success');
    setTicketSubject(''); setTicketDesc('');
  };

  const faqs = [
    { q: 'How can I download my radiology report scans?', a: 'Go to the PACS Imaging/Radiology reports module, click "View Scan" or "Download PDF" directly in the list.' },
    { q: 'Can I pay medical invoices using online UPI?', a: 'Yes! Navigate to the Bills & Payments module, select any unpaid invoice card, and authorize UPI payment clearance.' }
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Support' }]}
      title="Messages & Support Desk"
      subtitle="Submit patient support tickets, view FAQ accordions, or get receptionist callbacks"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-sans">
        <PageCard className="lg:col-span-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Raise Support Ticket</h3>
          <form onSubmit={handleSupport} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Subject Topic</label>
              <input type="text" value={ticketSubject} onChange={e => setTicketSubject(e.target.value)} required placeholder="e.g. Appointment billing issue..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Details / Description</label>
              <textarea value={ticketDesc} onChange={e => setTicketDesc(e.target.value)} required rows={4}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <button type="submit"
              className="py-2.5 rounded-xl bg-[#0A4D8C] text-white text-xs font-bold hover:bg-blue-800 transition-colors">
              Submit Ticket
            </button>
          </form>
        </PageCard>

        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 font-black">Frequently Asked Questions</h3>
          <div className="space-y-3.5 text-xs">
            {faqs.map((f, i) => (
              <div key={i} className="border-b border-slate-50 pb-2.5 last:border-0 last:pb-0">
                <p className="font-bold text-slate-700 flex items-center gap-1"><HelpCircle size={13} className="text-[#0A4D8C]" /> {f.q}</p>
                <p className="text-slate-500 mt-1 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 14. HOSPITAL NAVIGATION PAGE
// ────────────────────────────────────────────────────────────────────────
export const HospitalNavigationPage: React.FC = () => {
  const maps = [
    { dept: 'Outpatient Department (OPD)', floor: 'Ground Floor, Wing A', room: 'OPD Chambers 101–110' },
    { dept: 'Main Pathology Lab', floor: 'First Floor, Wing B', room: 'Diagnostics Center' },
    { dept: 'Radiology & Scanning (X-Ray/MRI)', floor: 'Lower Ground Floor, Wing C', room: 'PACS Center Room 14' }
  ];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Navigation' }]}
      title="Hospital Indoor Directions"
      subtitle="View OPD room locations, department floors, ward chambers, or pharmacy corridors"
    >
      <div className="max-w-xl mx-auto font-sans">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Indoor Directory Map</h3>
          <div className="flex flex-col gap-3">
            {maps.map((m, idx) => (
              <div key={idx} className="p-3.5 border border-slate-100 rounded-2xl flex items-start gap-3">
                <MapPin size={16} className="text-orange-500 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">{m.dept}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{m.floor} · {m.room}</p>
                </div>
              </div>
            ))}
          </div>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 15. INSURANCE MANAGEMENT PAGE
// ────────────────────────────────────────────────────────────────────────
export const InsurancePage: React.FC = () => {
  const { showNotification } = useNotification();
  const mockClaim = { provider: 'MediCare Allianz', policy: 'POL-9923841', approvedAmount: '₹ 15,000', status: 'CLAIM APPROVED' };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Insurance' }]}
      title="Insurance Policy Claims"
      subtitle="View corporate provider coverages, upload claim scripts, or check coverage settlements"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 font-sans">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Active Coverage Policy</h3>
          <div className="p-4 border border-slate-100 rounded-2xl bg-slate-50/40 text-xs space-y-2.5">
            <div className="flex justify-between"><span className="text-slate-400">TPA Provider:</span> <strong className="text-slate-700">{mockClaim.provider}</strong></div>
            <div className="flex justify-between"><span className="text-slate-400">Policy Number:</span> <strong className="text-slate-700 font-mono">{mockClaim.policy}</strong></div>
            <div className="flex justify-between"><span className="text-slate-400">Coverage Status:</span> <strong className="text-emerald-600 font-bold">{mockClaim.status}</strong></div>
            <div className="flex justify-between border-t border-slate-200/60 pt-2"><span className="text-slate-400 font-bold">Approved Claims:</span> <strong className="text-slate-800 font-bold">{mockClaim.approvedAmount}</strong></div>
          </div>
        </PageCard>

        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Claim File Submission</h3>
          <button onClick={() => showNotification('Claim form submission is locked in demo sandbox.', 'warning')}
            className="w-full py-4 border-2 border-dashed border-slate-200 hover:border-blue-400 text-slate-500 hover:text-[#0A4D8C] rounded-2xl font-bold text-xs flex flex-col items-center justify-center gap-1.5 transition-all">
            <Download size={22} className="opacity-40" />
            <span>Upload Claims Invoice PDF / Documents</span>
          </button>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};

// ────────────────────────────────────────────────────────────────────────
// 16. PROFILE & SETTINGS PAGE
// ────────────────────────────────────────────────────────────────────────
export const PatientProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { showNotification } = useNotification();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.put(`${API_BASE_URL}/profile`, { fullName, email, phone }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // propagate changes locally
      if (user) {
        updateUser({ ...user, fullName, email, phone });
      }
      showNotification('Profile updated successfully!', 'success');
    } catch {
      showNotification('Failed to update profile.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Patient Portal', path: '/patient/dashboard' }, { label: 'Profile' }]}
      title="Profile & Preferences"
      subtitle="Modify contact email, update telephone registry, or change account details"
    >
      <div className="max-w-lg mx-auto font-sans">
        <PageCard>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-black">Personal Particulars</h3>
          <form onSubmit={handleUpdate} className="flex flex-col gap-3">
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Full Name *</label>
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Email Address *</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Mobile Phone *</label>
                <input type="text" value={phone} onChange={e => setPhone(e.target.value)} required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
              </div>
            </div>
            <button type="submit" disabled={submitting}
              className="py-2.5 rounded-xl bg-[#0A4D8C] text-white text-xs font-bold hover:bg-blue-800 transition-colors disabled:opacity-65 mt-2">
              {submitting ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </form>
        </PageCard>
      </div>
    </ModulePageLayout>
  );
};
