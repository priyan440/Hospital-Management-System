import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL, REPORT_BASE_URL } from '../../config';
import { useNotification } from '../../context/NotificationContext';
import { RazorpayCheckoutModal } from '../../components/RazorpayCheckoutModal';
import { Calendar, Clock, Stethoscope, CreditCard, CheckCircle2, Download, Building2 } from 'lucide-react';

export const PatientAppointmentsPage: React.FC = () => {
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState<string[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [slots, setSlots] = useState<{ timeSlot: string; available: boolean }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [appointmentType, setAppointmentType] = useState('IN_PERSON');
  const [submitting, setSubmitting] = useState(false);

  const [bookedApp, setBookedApp] = useState<any>(null);
  const [payNowOpen, setPayNowOpen] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        const [deptRes, docRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/departments`, { headers }),
          axios.get(`${API_BASE_URL}/doctors`, { headers }),
        ]);
        setDepartments(deptRes.data || []);
        setDoctors(docRes.data || []);
      } catch {
        showNotification('Failed to load doctors and departments', 'error');
      }
    };
    loadInitial();
  }, [showNotification]);

  useEffect(() => {
    if (!selectedDoctor || !date) {
      setSlots([]);
      return;
    }
    const loadSlots = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/doctors/${selectedDoctor.hospitalId}/slots?date=${date}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSlots(res.data || []);
        setSelectedSlot('');
      } catch {
        setSlots([]);
      }
    };
    loadSlots();
  }, [selectedDoctor, date]);

  const filteredDoctors = selectedDept
    ? doctors.filter(d => (d.department || d.specialization || '').toLowerCase().includes(selectedDept.toLowerCase()))
    : doctors;

  const handleBook = async (payOnline: boolean) => {
    if (!selectedDoctor || !date || !selectedSlot) {
      showNotification('Please select a doctor, date, and available time slot.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
        `${API_BASE_URL}/patient/appointments`,
        {
          doctorHospitalId: selectedDoctor.hospitalId,
          appointmentDate: date,
          timeSlot: selectedSlot,
          symptoms,
          appointmentType,
          priority: 'NORMAL',
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBookedApp(res.data);
      showNotification(`Appointment booked! Token: ${res.data.tokenNumber}`, 'success');
      if (payOnline) {
        setPayNowOpen(true);
      }
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Booking failed. Slot may already be taken.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Book an Appointment</h2>
          <p className="text-xs text-slate-500 mt-0.5">Select department, specialist, live time slot, and complete consultation payment</p>
        </div>
        <button onClick={() => navigate('/patient/my-appointments')} className="px-3.5 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50">
          My Appointments
        </button>
      </div>

      {bookedApp ? (
        <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-xl mx-auto text-center space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 size={26} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Appointment Confirmed</h3>
          <p className="text-xs text-slate-500">Digital Appointment Token: <span className="font-mono font-bold text-[#0B3B69] text-sm">{bookedApp.tokenNumber}</span></p>
          <div className="bg-slate-50 rounded-lg p-4 text-left text-xs space-y-1.5 border border-slate-200">
            <div className="flex justify-between"><span className="text-slate-500">Doctor</span><span className="font-semibold">Dr. {bookedApp.doctor?.fullName}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Date & Slot</span><span className="font-semibold">{bookedApp.appointmentDate} at {bookedApp.timeSlot}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Consultation Fee</span><span className="font-bold">₹{bookedApp.consultationFee || 500}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Payment Status</span><span className="font-semibold">{bookedApp.paymentStatus || 'UNPAID'}</span></div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            {bookedApp.paymentStatus !== 'PAID' && (
              <button onClick={() => setPayNowOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52]">
                <CreditCard size={14} /> Pay Consultation Fee (₹{bookedApp.consultationFee || 500})
              </button>
            )}
            <a href={`${REPORT_BASE_URL}/appointment/${bookedApp.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white text-xs font-semibold rounded-lg hover:bg-teal-700">
              <Download size={14} /> Download Confirmation PDF
            </a>
            <button onClick={() => { setBookedApp(null); setSelectedSlot(''); setSymptoms(''); }} className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg">
              Book Another
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Step 1 & 2: Department + Doctor */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><Building2 size={16} className="text-[#0B3B69]" /> 1. Choose Department & Doctor</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedDept('')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${!selectedDept ? 'bg-[#0B3B69] text-white border-[#0B3B69]' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                >
                  All Departments
                </button>
                {departments.map(dept => (
                  <button
                    key={dept}
                    onClick={() => setSelectedDept(dept)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${selectedDept === dept ? 'bg-[#0B3B69] text-white border-[#0B3B69]' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                  >
                    {dept}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {filteredDoctors.map(doc => {
                  const selected = selectedDoctor?.hospitalId === doc.hospitalId;
                  return (
                    <div
                      key={doc.hospitalId}
                      onClick={() => setSelectedDoctor(doc)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selected ? 'border-[#0B3B69] bg-[#0B3B69]/5 ring-1 ring-[#0B3B69]' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900">Dr. {doc.fullName}</p>
                          <p className="text-xs text-teal-700 font-medium">{doc.specialization || doc.department || 'General Medicine'}</p>
                          <p className="text-[11px] text-slate-500 mt-1">{doc.experience || '10 Years'} • {doc.availableTime || '09:00 AM - 05:00 PM'}</p>
                        </div>
                        <span className="text-xs font-bold text-[#0B3B69] bg-white px-2 py-1 rounded border border-slate-200">
                          ₹{doc.consultationFee || 500}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Date & Slots */}
            <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><Clock size={16} className="text-teal-600" /> 2. Select Date & Available Slot</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Appointment Date</label>
                  <input type="date" value={date} min={new Date().toISOString().split('T')[0]} onChange={e => setDate(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Type</label>
                  <select value={appointmentType} onChange={e => setAppointmentType(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white">
                    <option value="IN_PERSON">In-Person Hospital Visit</option>
                    <option value="TELECONSULTATION">Video Teleconsultation</option>
                  </select>
                </div>
              </div>

              {selectedDoctor ? (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-2">
                  {slots.map(s => (
                    <button
                      key={s.timeSlot}
                      type="button"
                      disabled={!s.available}
                      onClick={() => setSelectedSlot(s.timeSlot)}
                      className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-all ${
                        !s.available
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                          : selectedSlot === s.timeSlot
                          ? 'bg-[#0B3B69] text-white border-[#0B3B69]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#0B3B69]'
                      }`}
                    >
                      {s.timeSlot}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">Select a doctor above to view live slot availability.</p>
              )}
            </div>
          </div>

          {/* Summary & Checkout */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-2xs h-fit space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><Stethoscope size={16} className="text-[#0B3B69]" /> 3. Booking Summary</h3>
            <div className="space-y-2 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-100">
              <div className="flex justify-between"><span className="text-slate-500">Doctor</span><span className="font-semibold">{selectedDoctor ? `Dr. ${selectedDoctor.fullName}` : '—'}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="font-semibold">{date}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Time Slot</span><span className="font-semibold">{selectedSlot || '—'}</span></div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                <span>Consultation Fee</span><span>₹{selectedDoctor?.consultationFee || 500}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Symptoms / Reason for Visit</label>
              <textarea
                rows={3}
                value={symptoms}
                onChange={e => setSymptoms(e.target.value)}
                placeholder="Briefly describe your symptoms or reason for consultation..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B3B69]/20"
              />
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={submitting || !selectedDoctor || !selectedSlot}
                onClick={() => handleBook(true)}
                className="w-full py-2.5 bg-[#0B3B69] text-white text-xs font-semibold rounded-lg hover:bg-[#082d52] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <CreditCard size={15} /> Confirm & Pay Online (Razorpay)
              </button>
              <button
                type="button"
                disabled={submitting || !selectedDoctor || !selectedSlot}
                onClick={() => handleBook(false)}
                className="w-full py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Calendar size={15} /> Confirm & Pay at Hospital
              </button>
            </div>
          </div>
        </div>
      )}

      <RazorpayCheckoutModal
        open={payNowOpen}
        onClose={() => setPayNowOpen(false)}
        appointmentId={bookedApp?.id}
        paymentType="CONSULTATION"
        onSuccess={(tx) => setBookedApp((prev: any) => prev ? { ...prev, paymentStatus: 'PAID', status: 'CONFIRMED', txId: tx.transactionId } : prev)}
      />
    </div>
  );
};
