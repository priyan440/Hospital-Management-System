import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL, REPORT_BASE_URL } from '../config';
import { useNotification } from '../context/NotificationContext';
import { StatCard, DataTable, StatusBadge, EnterpriseModal, type ColumnDef } from '../components/EnterpriseUI';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal';
import {
  CircleDollarSign, Receipt, Clock, RotateCcw, Plus, CreditCard,
  Download, CheckCircle2, RefreshCw
} from 'lucide-react';

export const CashierDashboard: React.FC = () => {
  const { showNotification } = useNotification();
  const [summary, setSummary] = useState<any>({});
  const [invoices, setInvoices] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'invoices' | 'transactions'>('invoices');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newInv, setNewInv] = useState({
    patientHospitalId: '',
    doctorHospitalId: 'D101',
    consultationFee: '500',
    hospitalCharges: '0',
    labCharges: '0',
    medicineCharges: '0',
    otherCharges: '0',
  });

  const [payBillId, setPayBillId] = useState<number | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      const [sumRes, invRes, txRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/cashier/dashboard`, { headers }),
        axios.get(`${API_BASE_URL}/cashier/invoices`, { headers }),
        axios.get(`${API_BASE_URL}/cashier/transactions`, { headers }),
      ]);
      setSummary(sumRes.data || {});
      setInvoices(invRes.data || []);
      setTransactions(txRes.data || []);
    } catch {
      showNotification('Failed to load cashier data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/cashier/invoices`, newInv, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showNotification('Invoice generated successfully', 'success');
      setShowCreateModal(false);
      setNewInv({ patientHospitalId: '', doctorHospitalId: 'D101', consultationFee: '500', hospitalCharges: '0', labCharges: '0', medicineCharges: '0', otherCharges: '0' });
      fetchAll();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Failed to generate invoice', 'error');
    }
  };

  const handleCounterCollect = async (id: number, method: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/cashier/invoices/${id}/collect`, { paymentMethod: method }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showNotification(`Payment collected via ${method}`, 'success');
      fetchAll();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Failed to collect payment', 'error');
    }
  };

  const handleRefund = async (transactionId: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/cashier/transactions/${transactionId}/refund`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showNotification('Refund processed successfully', 'success');
      fetchAll();
    } catch (err: any) {
      showNotification(err.response?.data?.message || 'Refund failed', 'error');
    }
  };

  const invoiceCols: ColumnDef<any>[] = [
    { key: 'invoiceNumber', header: 'Invoice #', sortable: true, render: r => <span className="font-mono font-semibold text-[#0B3B69]">{r.invoiceNumber}</span> },
    { key: 'patient', header: 'Patient', sortable: true, sortValue: r => r.patient?.fullName || '', render: r => (
      <div>
        <p className="font-semibold text-slate-800">{r.patient?.fullName}</p>
        <p className="text-xs font-mono text-slate-400">{r.patient?.hospitalId}</p>
      </div>
    )},
    { key: 'totalAmount', header: 'Total Amount', sortable: true, render: r => <span className="font-bold text-slate-900">₹{r.totalAmount?.toLocaleString()}</span> },
    { key: 'paymentMethod', header: 'Method', render: r => r.paymentMethod || '—' },
    { key: 'status', header: 'Status', sortable: true, render: r => <StatusBadge status={r.status} /> },
    { key: 'actions', header: 'Actions', render: r => (
      <div className="flex items-center gap-2">
        {r.status !== 'PAID' && (
          <>
            <button onClick={() => handleCounterCollect(r.id, 'CASH')} className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded-md hover:bg-emerald-700">
              Collect Cash
            </button>
            <button onClick={() => setPayBillId(r.id)} className="px-2.5 py-1 text-xs font-semibold bg-[#0B3B69] text-white rounded-md hover:bg-[#082d52]">
              Online Pay
            </button>
          </>
        )}
        <a href={`${REPORT_BASE_URL}/invoice/${r.id}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50" title="Invoice PDF">
          <Download size={14} />
        </a>
      </div>
    )},
  ];

  const txCols: ColumnDef<any>[] = [
    { key: 'transactionId', header: 'Txn ID', sortable: true, render: r => <span className="font-mono font-semibold text-[#0B3B69]">{r.transactionId}</span> },
    { key: 'patient', header: 'Patient', render: r => `${r.patient?.fullName} (${r.patient?.hospitalId})` },
    { key: 'description', header: 'Description', render: r => <span className="text-xs">{r.description}</span> },
    { key: 'totalAmount', header: 'Amount', sortable: true, render: r => <span className="font-bold">₹{r.totalAmount}</span> },
    { key: 'paymentMethod', header: 'Method', render: r => r.paymentMethod || '—' },
    { key: 'status', header: 'Status', render: r => <StatusBadge status={r.status} /> },
    { key: 'actions', header: 'Actions', render: r => (
      <div className="flex items-center gap-2">
        <a href={`${REPORT_BASE_URL}/receipt/${r.transactionId}`} target="_blank" rel="noreferrer" className="p-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50" title="Download Receipt">
          <Download size={14} />
        </a>
        {r.status === 'SUCCESS' && (
          <button onClick={() => handleRefund(r.transactionId)} className="px-2.5 py-1 text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200 rounded-md hover:bg-purple-100">
            Refund
          </button>
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cashier & Billing Operations</h2>
          <p className="text-xs text-slate-500 mt-0.5">Manage invoices, counter collections, online payments, and refunds</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchAll} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50">
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={() => setShowCreateModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0B3B69] text-white rounded-lg hover:bg-[#082d52]">
            <Plus size={15} /> Generate Invoice
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Collected" value={`₹${(summary.totalRevenue || 0).toLocaleString()}`} subtitle="Verified revenue" icon={<CircleDollarSign size={20} />} tone="emerald" />
        <StatCard label="Pending Amount" value={`₹${(summary.pendingAmount || 0).toLocaleString()}`} subtitle={`${summary.pendingInvoicesCount || 0} unpaid invoices`} icon={<Clock size={20} />} tone="amber" />
        <StatCard label="Paid Invoices" value={summary.paidInvoicesCount || 0} subtitle="Settled bills" icon={<CheckCircle2 size={20} />} tone="teal" />
        <StatCard label="Refunds Processed" value={summary.refundsCount || 0} subtitle="Cancelled / adjusted" icon={<RotateCcw size={20} />} tone="rose" />
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setTab('invoices')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            tab === 'invoices' ? 'border-[#0B3B69] text-[#0B3B69]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Receipt size={14} /> Invoices ({invoices.length})
        </button>
        <button
          onClick={() => setTab('transactions')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
            tab === 'transactions' ? 'border-[#0B3B69] text-[#0B3B69]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard size={14} /> Payment Transactions ({transactions.length})
        </button>
      </div>

      {tab === 'invoices' ? (
        <DataTable
          data={invoices}
          columns={invoiceCols}
          loading={loading}
          searchPlaceholder="Search invoice # or patient ID..."
          searchFilter={(r, q) =>
            (r.invoiceNumber || '').toLowerCase().includes(q) ||
            (r.patient?.fullName || '').toLowerCase().includes(q) ||
            (r.patient?.hospitalId || '').toLowerCase().includes(q)
          }
        />
      ) : (
        <DataTable
          data={transactions}
          columns={txCols}
          loading={loading}
          searchPlaceholder="Search transaction ID or patient..."
          searchFilter={(r, q) =>
            (r.transactionId || '').toLowerCase().includes(q) ||
            (r.patient?.fullName || '').toLowerCase().includes(q) ||
            (r.patient?.hospitalId || '').toLowerCase().includes(q)
          }
        />
      )}

      <EnterpriseModal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Generate Hospital Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Patient Hospital ID *</label>
              <input required value={newInv.patientHospitalId} onChange={e => setNewInv({ ...newInv, patientHospitalId: e.target.value })} placeholder="e.g. P101" className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Doctor Hospital ID</label>
              <input value={newInv.doctorHospitalId} onChange={e => setNewInv({ ...newInv, doctorHospitalId: e.target.value })} placeholder="e.g. D101" className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Consultation Fee (₹)</label>
              <input type="number" value={newInv.consultationFee} onChange={e => setNewInv({ ...newInv, consultationFee: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Lab Charges (₹)</label>
              <input type="number" value={newInv.labCharges} onChange={e => setNewInv({ ...newInv, labCharges: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pharmacy Charges (₹)</label>
              <input type="number" value={newInv.medicineCharges} onChange={e => setNewInv({ ...newInv, medicineCharges: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hospital / Treatment (₹)</label>
              <input type="number" value={newInv.hospitalCharges} onChange={e => setNewInv({ ...newInv, hospitalCharges: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 bg-slate-100 rounded-lg text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-[#0B3B69] text-white rounded-lg text-xs font-semibold hover:bg-[#082d52]">Create Invoice</button>
          </div>
        </form>
      </EnterpriseModal>

      <RazorpayCheckoutModal
        open={payBillId !== null}
        onClose={() => setPayBillId(null)}
        billingRecordId={payBillId || undefined}
        paymentType="INVOICE"
        onSuccess={fetchAll}
      />
    </div>
  );
};
