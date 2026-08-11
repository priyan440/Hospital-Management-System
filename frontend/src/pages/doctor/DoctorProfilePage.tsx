import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { ModulePageLayout, PageCard } from '../../components/ModulePageLayout';
import { Save, Key, Camera, Trash2, Check, Image as ImageIcon } from 'lucide-react';
import { API_BASE_URL } from '../../config';

export const DoctorProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { showNotification } = useNotification();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [specialization, setSpecialization] = useState(user?.specialization || '');
  const [consultRoom, setConsultRoom] = useState('Room 302');
  const [saved, setSaved] = useState(false);

  // Profile photo state
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Signature state
  const [signatureUrl, setSignatureUrl] = useState<string | null>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // Load photo & signature from localStorage on mount
  useEffect(() => {
    if (user?.hospitalId) {
      const savedPhoto = localStorage.getItem(`doctor_photo_${user.hospitalId}`);
      if (savedPhoto) setPhotoUrl(savedPhoto);

      const savedSig = localStorage.getItem(`doctor_sig_${user.hospitalId}`);
      if (savedSig) setSignatureUrl(savedSig);
    }
  }, [user]);

  // Handle profile photo upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.post(`${API_BASE_URL}/profile/photo`, {
          photo: base64String
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setPhotoUrl(base64String);
        if (user?.hospitalId) {
          localStorage.setItem(`doctor_photo_${user.hospitalId}`, base64String);
        }
        updateUser(res.data);
        showNotification('Profile photo uploaded and updated successfully.', 'success');
      } catch (err: any) {
        showNotification('Failed to save profile photo to server.', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  // Trigger hidden file inputs
  const triggerPhotoInput = () => fileInputRef.current?.click();
  const triggerSignatureInput = () => signatureInputRef.current?.click();

  // Handle signature image upload
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        const token = localStorage.getItem('hms_token');
        const res = await axios.post(`${API_BASE_URL}/profile/signature`, {
          signature: base64String
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSignatureUrl(base64String);
        if (user?.hospitalId) {
          localStorage.setItem(`doctor_sig_${user.hospitalId}`, base64String);
        }
        updateUser(res.data);
        showNotification('Digital signature image uploaded successfully.', 'success');
      } catch (err: any) {
        showNotification('Failed to save signature to server.', 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  // Canvas drawing logic for signature pad
  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.strokeStyle = '#0F172A'; // Dark slate color for pen
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return ctx;
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Support touch and mouse coordinates
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    // Prevent scrolling on touch devices
    if (e.cancelable) e.preventDefault();
    const ctx = getCanvasContext();
    if (!ctx) return;
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if (e.cancelable) e.preventDefault();
    const ctx = getCanvasContext();
    if (!ctx) return;
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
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

  const saveCanvasSignature = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Check if canvas is empty before saving
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const buffer = new Uint32Array(ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer);
    const hasDrawn = buffer.some(color => color !== 0);

    if (!hasDrawn) {
      showNotification('Please draw a signature first.', 'warning');
      return;
    }

    const dataUrl = canvas.toDataURL('image/png');
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.post(`${API_BASE_URL}/profile/signature`, {
        signature: dataUrl
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSignatureUrl(dataUrl);
      if (user?.hospitalId) {
        localStorage.setItem(`doctor_sig_${user.hospitalId}`, dataUrl);
      }
      updateUser(res.data);
      showNotification('Signature drawn and saved successfully.', 'success');
      clearCanvas();
    } catch (err: any) {
      showNotification('Failed to save drawn signature to server.', 'error');
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.put(`${API_BASE_URL}/profile`, {
        fullName,
        email,
        phone,
        specialization
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateUser(res.data);
      setSaved(true);
      showNotification('Profile details updated successfully.', 'success');
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Failed to update profile details.';
      showNotification(errMsg, 'error');
    }
  };

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Doctor Portal', path: '/doctor/dashboard' }, { label: 'My Profile' }]}
      title="Doctor Profile"
      subtitle="Manage your professional profile, credentials and digital signature"
      actions={[{ label: saved ? 'Saved!' : 'Save Changes', icon: <Save size={14} />, onClick: handleSave, variant: 'primary' }]}
    >
      {/* Hidden inputs for uploading files */}
      <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
      <input type="file" ref={signatureInputRef} onChange={handleSignatureUpload} accept="image/*" className="hidden" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Profile Card */}
        <PageCard className="flex flex-col items-center gap-4">
          {photoUrl ? (
            <img src={photoUrl} alt="Profile" className="w-24 h-24 rounded-2xl object-cover border border-slate-100 shadow-sm" />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#0A4D8C] to-[#00A6B4] text-white flex items-center justify-center font-black text-4xl">
              {user?.fullName?.charAt(0)}
            </div>
          )}
          <button
            onClick={triggerPhotoInput}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-100 transition-colors"
          >
            <Camera size={13} /> Upload Photo
          </button>
          
          <div className="text-center">
            <p className="font-black text-slate-800">{user?.fullName}</p>
            <p className="text-xs text-slate-400 mt-0.5">{user?.hospitalId} · {user?.role}</p>
            <div className="flex items-center justify-center gap-1.5 mt-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-600 font-semibold">Online</span>
            </div>
          </div>
          <div className="w-full border-t border-slate-100 pt-4 space-y-2">
            {[{ label: 'Department', value: specialization || 'Cardiology' }, { label: 'Consultation Room', value: consultRoom }, { label: 'Hospital', value: 'SP Hospitals' }].map(d => (
              <div key={d.label} className="flex justify-between text-xs">
                <span className="text-slate-400">{d.label}</span>
                <span className="font-semibold text-slate-700">{d.value}</span>
              </div>
            ))}
          </div>
        </PageCard>

        {/* Edit Form */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: 'Full Name', val: fullName, set: setFullName, placeholder: 'Full name' },
                { label: 'Email Address', val: email, set: setEmail, placeholder: 'Email' },
                { label: 'Phone Number', val: phone, set: setPhone, placeholder: 'Phone' },
                { label: 'Specialization', val: specialization, set: setSpecialization, placeholder: 'Specialization' },
                { label: 'Consultation Room', val: consultRoom, set: setConsultRoom, placeholder: 'Room' },
              ].map(f => (
                <div key={f.label}>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{f.label}</label>
                  <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
              ))}
            </div>
          </PageCard>

          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Change Password</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['Current Password', 'New Password', 'Confirm Password'].map(f => (
                <div key={f}>
                  <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{f}</label>
                  <input type="password" placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A4D8C]/10" />
                </div>
              ))}
            </div>
            <button className="mt-3 flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-700 transition-colors">
              <Key size={12} /> Update Password
            </button>
          </PageCard>

          <PageCard>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Digital Signature</h3>
            <p className="text-xs text-slate-400 mb-4">
              Your digital signature is automatically embedded on all official documents: prescriptions, certificates, referrals, and lab reports.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Interactive Canvas signature pad */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Draw Signature</label>
                <div className="border border-slate-200 bg-slate-50 rounded-xl overflow-hidden">
                  <canvas
                    ref={canvasRef}
                    width={280}
                    height={110}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="bg-white block cursor-crosshair w-full h-[110px]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={clearCanvas}
                    className="flex-1 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-bold hover:bg-slate-50 transition-colors"
                  >
                    Clear Pad
                  </button>
                  <button
                    onClick={saveCanvasSignature}
                    className="flex-1 py-1.5 rounded-lg bg-[#0A4D8C] text-white text-[11px] font-bold hover:bg-[#083C6D] transition-colors flex items-center justify-center gap-1"
                  >
                    <Check size={11} /> Save Drawn
                  </button>
                </div>
              </div>

              {/* Upload signature block */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Current Saved Signature</label>
                <div className="h-[110px] border border-slate-200 rounded-xl flex items-center justify-center bg-white overflow-hidden p-2">
                  {signatureUrl ? (
                    <img src={signatureUrl} alt="Signature" className="max-h-full max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-slate-400 italic">No signature saved yet</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={triggerSignatureInput}
                    className="flex-1 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-[11px] font-bold hover:bg-slate-50 transition-colors flex items-center justify-center gap-1"
                  >
                    <ImageIcon size={11} /> Upload Image
                  </button>
                  {signatureUrl && (
                    <button
                      onClick={() => {
                        setSignatureUrl(null);
                        if (user?.hospitalId) localStorage.removeItem(`doctor_sig_${user.hospitalId}`);
                        showNotification('Signature deleted.', 'info');
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete Signature"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </PageCard>
        </div>
      </div>
    </ModulePageLayout>
  );
};
