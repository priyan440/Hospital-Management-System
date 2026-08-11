import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, LayoutDashboard, FileText } from 'lucide-react';
import { motion } from 'framer-motion';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface ActionButton {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  disabled?: boolean;
}

interface ModulePageLayoutProps {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  actions?: ActionButton[];
  children: React.ReactNode;
}

export const ModulePageLayout: React.FC<ModulePageLayoutProps> = ({
  breadcrumbs,
  title,
  subtitle,
  actions = [],
  children
}) => {
  const navigate = useNavigate();

  const variantClass: Record<string, string> = {
    primary: 'bg-[#0A4D8C] text-white hover:bg-[#083d70] shadow-sm shadow-blue-200',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
    danger: 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col gap-5 pb-16"
    >
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1 hover:text-[#0A4D8C] transition-colors"
        >
          <LayoutDashboard size={12} />
          <span>Dashboard</span>
        </button>
        {breadcrumbs.map((crumb, i) => (
          <React.Fragment key={i}>
            <ChevronRight size={12} className="text-slate-300" />
            {crumb.path && i < breadcrumbs.length - 1 ? (
              <button
                onClick={() => navigate(crumb.path!)}
                className="hover:text-[#0A4D8C] transition-colors"
              >
                {crumb.label}
              </button>
            ) : (
              <span className="text-slate-600 font-semibold">{crumb.label}</span>
            )}
          </React.Fragment>
        ))}
      </nav>

      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 leading-tight">{title}</h1>
          {subtitle && <p className="text-sm text-slate-400 font-medium mt-0.5">{subtitle}</p>}
        </div>
        {actions.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {actions.map((action, i) => (
              <button
                key={i}
                onClick={action.onClick}
                disabled={action.disabled}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                  variantClass[action.variant || 'secondary']
                }`}
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="h-px bg-slate-100" />

      {/* Content */}
      {children}
    </motion.div>
  );
};

export const PageCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl border border-slate-100 shadow-sm p-6 ${className}`}>
    {children}
  </div>
);

export const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">{children}</h2>
);

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, string> = {
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    SCHEDULED: 'bg-blue-50 text-blue-700 border-blue-200',
    COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CANCELLED: 'bg-red-50 text-red-600 border-red-200',
    ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    WAITING: 'bg-amber-50 text-amber-700 border-amber-200',
    IN_CONSULTATION: 'bg-blue-50 text-blue-700 border-blue-200',
    DISPENSED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    UNPAID: 'bg-red-50 text-red-600 border-red-200',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${map[status] || 'bg-slate-50 text-slate-500 border-slate-200'}`}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

export const SkeletonRow: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr className="animate-pulse">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="h-3 bg-slate-100 rounded-full w-full" />
      </td>
    ))}
  </tr>
);

export const EmptyState: React.FC<{ message: string; icon?: React.ReactNode }> = ({ message, icon }) => (
  <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-3">
    {icon || <FileText size={40} className="text-slate-200" />}
    <p className="text-sm font-semibold">{message}</p>
  </div>
);
