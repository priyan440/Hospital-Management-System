import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME: Record<string, string> = {
  DOCTOR: '/doctor/dashboard',
  RECEPTIONIST: '/reception/dashboard',
  NURSE: '/nurse/dashboard',
  LABORATORY: '/lab/dashboard',
  PHARMACIST: '/pharmacy/dashboard',
  CASHIER: '/cashier/dashboard',
  ADMIN: '/admin/dashboard',
  PATIENT: '/patient/dashboard',
};

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const home = ROLE_HOME[user.role];
      if (home) navigate(home, { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="flex items-center justify-center h-full min-h-[350px]">
      <span className="w-8 h-8 border-4 border-[#0A4D8C] border-t-transparent rounded-full animate-spin" />
    </div>
  );
};
