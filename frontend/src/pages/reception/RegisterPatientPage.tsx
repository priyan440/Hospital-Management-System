import React, { useState } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { FilePlus, RefreshCw, CheckCircle } from 'lucide-react';

export const RegisterPatientPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', age: '', gender: 'Male', bloodGroup: 'O+', address: '', password: 'Patient@123' });
  const [submitting, setSubmitting] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone) { showNotification('Name and phone are required', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.post(`${API_BASE_URL}/users/register`, { ...form, role: 'PATIENT' }, { headers: { Authorization: `Bearer ${token}` } });
      setNewId(res.data.hospitalId || 'P' + Date.now().toString().slice(-4));
      showNotification('Patient registered successfully!', 'success');
      setForm({ fullName: '', email: '', phone: '', age: '', gender: 'Male', bloodGroup: 'O+', address: '', password: 'Patient@123' });
    } catch (err: any) { showNotification(err.response?.data?.message || 'Registration failed', 'error'); }
    finally { setSubmitting(false); }
  };

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Reception Portal', path: '/reception/dashboard' }, { label: 'Register Patient' }]}
      title="Register New Patient"
      subtitle="Onboard new patients with demographics and Hospital ID generation"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Patient Registration Form</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Full Name *', key: 'fullName', placeholder: 'Patient full name' },
                { label: 'Email Address', key: 'email', placeholder: 'email@example.com' },
                { label: 'Phone Number *', key: 'phone', placeholder: '9876543210' },
                { label: 'Age', key: 'age', placeholder: 'Age in years' },
                { label: 'Address', key: 'address', placeholder: 'Home address' },
                { label: 'Initial Password', key: 'password', placeholder: 'Default password' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{f.label}</label>
                  <input value={(form as any)[f.key]} onChange={e => update(f.key, e.target.value)} placeholder={f.placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/10" />
                </div>
              ))}
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Gender</label>
                <div className="flex gap-2">
                  {['Male', 'Female', 'Other'].map(g => (
                    <button key={g} type="button" onClick={() => update('gender', g)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${form.gender === g ? 'bg-[#7C3AED] text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Blood Group</label>
                <div className="flex gap-1.5 flex-wrap">
                  {BLOOD_GROUPS.map(b => (
                    <button key={b} type="button" onClick={() => update('bloodGroup', b)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all ${form.bloodGroup === b ? 'bg-red-600 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                      {b}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#7C3AED] text-white font-bold text-sm hover:bg-[#6D28D9] transition-colors disabled:opacity-60">
                  {submitting ? <><RefreshCw size={14} className="animate-spin" /> Registering...</> : <><FilePlus size={14} /> Register Patient</>}
                </button>
              </div>
            </form>
          </PageCard>
        </div>

        {/* Result Card */}
        <div className="flex flex-col gap-4">
          {newId && (
            <PageCard className="border-emerald-200 bg-emerald-50">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle size={18} className="text-emerald-600" />
                <h3 className="text-sm font-bold text-emerald-800">Patient Registered!</h3>
              </div>
              <div className="text-center py-4">
                <p className="text-[10px] text-emerald-600 font-bold uppercase mb-1">Hospital ID Assigned</p>
                <p className="text-3xl font-black text-emerald-700">{newId}</p>
              </div>
              <p className="text-xs text-emerald-600 text-center">Please provide this ID to the patient for future visits.</p>
            </PageCard>
          )}
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Registration Tips</h3>
            <div className="flex flex-col gap-2 text-xs text-slate-500">
              <p>• Hospital ID is auto-generated after registration</p>
              <p>• Patient uses Hospital ID + Password to login</p>
              <p>• Default password can be changed at first login</p>
              <p>• All fields marked * are mandatory</p>
              <p>• Blood group ensures safe transfusion matching</p>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};
