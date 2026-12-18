import React, { useState } from 'react';
import { UserCheck, PenTool, Edit3, Shield, Mail, Phone, Building, CheckCircle } from 'lucide-react';
import { SignaturePadModal } from './SignaturePadModal';
import { ProfileModal } from './ProfileModal';

interface UserProfileCardProps {
  user: any;
  onUserUpdated?: (user: any) => void;
}

export const UserProfileCard: React.FC<UserProfileCardProps> = ({ user, onUserUpdated }) => {
  const [currentUser, setCurrentUser] = useState(user);
  const [isSigModalOpen, setIsSigModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  if (!currentUser) return null;

  const handleProfileUpdated = (updated: any) => {
    setCurrentUser(updated);
    if (onUserUpdated) onUserUpdated(updated);
  };

  const handleSignatureSuccess = (sigBase64: String) => {
    const updated = { ...currentUser, digitalSignature: sigBase64 };
    setCurrentUser(updated);
    if (onUserUpdated) onUserUpdated(updated);
  };

  return (
    <div className="w-full shrink-0 bg-white rounded-2xl p-5 shadow-sm border border-slate-100 mb-6 relative overflow-hidden">
      {/* Decorative Accent Background */}
      <div className="absolute top-0 right-0 w-64 h-full bg-gradient-to-l from-[#00A6B4]/10 via-[#0A4D8C]/5 to-transparent pointer-events-none" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10">
        {/* Profile Details Group */}
        <div className="flex items-center gap-4 min-w-0">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0A4D8C] to-[#00A6B4] text-white flex items-center justify-center text-xl font-black overflow-hidden shadow-md">
              {currentUser.profilePicture ? (
                <img src={currentUser.profilePicture} alt={currentUser.fullName} className="w-full h-full object-cover" />
              ) : (
                (currentUser.fullName ? currentUser.fullName.charAt(0).toUpperCase() : 'U')
              )}
            </div>
            {currentUser.digitalSignature && (
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full border-2 border-white shadow-sm" title="Digital Signature Uploaded">
                <CheckCircle size={10} />
              </div>
            )}
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h2 className="text-lg font-black text-slate-900 tracking-tight capitalize">{currentUser.fullName}</h2>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#0A4D8C] text-white uppercase tracking-wider">
                {currentUser.role}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
                ● ACTIVE
              </span>
            </div>

            <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500 font-medium">
              <span className="font-bold text-[#0A4D8C]">ID: {currentUser.hospitalId}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Building size={12} className="text-[#00A6B4]" />
                {currentUser.department || currentUser.specialization || 'General Healthcare'}
              </span>
              {currentUser.role !== 'PATIENT' && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Shield size={12} className="text-[#00A6B4]" />
                    {currentUser.consultationRoom || currentUser.wardAssignment || 'Consultation Room'}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4 mt-1.5 text-[11px] text-slate-400 font-medium">
              <span className="flex items-center gap-1">
                <Mail size={11} /> {currentUser.email || 'N/A'}
              </span>
              <span className="flex items-center gap-1">
                <Phone size={11} /> {currentUser.phone || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
          {currentUser.role !== 'PATIENT' && (
            <button
              onClick={() => setIsSigModalOpen(true)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                currentUser.digitalSignature
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <PenTool size={14} />
              {currentUser.digitalSignature ? 'Digital Signature Active' : 'Upload Digital Signature'}
            </button>
          )}

          <button
            onClick={() => setIsProfileModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <Edit3 size={14} /> Edit Profile
          </button>
        </div>
      </div>

      {/* Signature Modal */}
      <SignaturePadModal
        isOpen={isSigModalOpen}
        onClose={() => setIsSigModalOpen(false)}
        onSuccess={handleSignatureSuccess}
      />

      {/* Profile Edit Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        user={currentUser}
        onProfileUpdated={handleProfileUpdated}
      />
    </div>
  );
};
