import React, { useState } from 'react';
import { X, Check, Camera, UserCheck, Mail, Phone, MapPin, Building, Shield } from 'lucide-react';
import axios from 'axios';
import { API_BASE_URL } from '../config';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onProfileUpdated: (updatedUser: any) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, user, onProfileUpdated }) => {
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [department, setDepartment] = useState(user?.department || user?.specialization || 'General Healthcare');
  const [consultationRoom, setConsultationRoom] = useState(user?.consultationRoom || 'Room 204');
  const [designation, setDesignation] = useState(user?.designation || 'Staff Professional');
  const [wardAssignment, setWardAssignment] = useState(user?.wardAssignment || 'General Ward');
  const [qualification, setQualification] = useState(user?.qualification || 'MBBS, MD');
  const [experience, setExperience] = useState(user?.experience || '10 Years');
  const [address, setAddress] = useState(user?.address || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(user?.profilePicture || null);

  if (!isOpen || !user) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setError('Photograph size must be under 3MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('hms_token');

      // Update text profile fields
      const res = await axios.put(
        `${API_BASE_URL}/profile`,
        {
          fullName, email, phone, department, consultationRoom,
          designation, wardAssignment, qualification, experience, address
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      let finalUser = res.data;

      // Upload photo if updated
      if (photoPreview && photoPreview !== user.profilePicture) {
        const photoRes = await axios.post(
          `${API_BASE_URL}/profile/photo`,
          { photo: photoPreview },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        finalUser = photoRes.data;
      }

      onProfileUpdated(finalUser);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-[24px] shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0A4D8C] to-[#00A6B4] p-5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <UserCheck size={24} />
            <div>
              <h3 className="font-bold text-lg leading-snug">User Profile Management</h3>
              <p className="text-xs text-teal-100">Manage hospital staff credentials and account details</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-5">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-semibold border border-red-100">
              {error}
            </div>
          )}

          {/* Photo & Basic Badge Header */}
          <div className="flex items-center gap-5 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="relative group shrink-0">
              <div className="w-20 h-20 rounded-2xl bg-[#0A4D8C] text-white flex items-center justify-center text-2xl font-bold overflow-hidden shadow-md">
                {photoPreview ? (
                  <img src={photoPreview} alt={fullName} className="w-full h-full object-cover" />
                ) : (
                  fullName.charAt(0)
                )}
              </div>
              <label className="absolute inset-0 bg-slate-900/60 text-white rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-opacity">
                <Camera size={20} />
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-slate-800 text-lg">{user.fullName}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#0A4D8C]/10 text-[#0A4D8C]">
                  {user.role}
                </span>
              </div>
              <p className="text-xs font-bold text-[#00A6B4] mb-1">Hospital ID: {user.hospitalId}</p>
              <p className="text-xs text-slate-500">Click avatar icon to change profile photograph</p>
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <UserCheck size={14} className="text-[#0A4D8C]" /> Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Mail size={14} className="text-[#0A4D8C]" /> Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Phone size={14} className="text-[#0A4D8C]" /> Mobile Contact
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Building size={14} className="text-[#0A4D8C]" /> Department / Specialization
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Shield size={14} className="text-[#0A4D8C]" /> Consultation Room / Ward
              </label>
              <input
                type="text"
                value={consultationRoom}
                onChange={(e) => setConsultationRoom(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Shield size={14} className="text-[#0A4D8C]" /> Designation / Title
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Qualification
              </label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                Experience
              </label>
              <input
                type="text"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
              <MapPin size={14} className="text-[#0A4D8C]" /> Residence / Communication Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:border-[#0A4D8C]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-[#0A4D8C] hover:bg-[#083c6e] text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-[#0a4d8c20] transition-all"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <Check size={16} />
              )}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
