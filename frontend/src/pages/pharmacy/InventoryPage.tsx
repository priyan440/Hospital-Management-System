import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from '../../context/NotificationContext';
import { API_BASE_URL } from '../../config';
import { ModulePageLayout, PageCard, SkeletonRow, EmptyState } from '../../components/ModulePageLayout';
import { Package, Search, Plus, RefreshCw, AlertTriangle, Edit3 } from 'lucide-react';

export const InventoryPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [medicines, setMedicines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'Tablet', stock: '', reorderLevel: '20', batchNo: '', expiryDate: '', unitPrice: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('hms_token');
      const res = await axios.get(`${API_BASE_URL}/pharmacy/medicines`, { headers: { Authorization: `Bearer ${token}` } });
      setMedicines(res.data);
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const filtered = medicines.filter(m => !search || m.name?.toLowerCase().includes(search.toLowerCase()) || m.category?.toLowerCase().includes(search.toLowerCase()));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { showNotification('Medicine name is required', 'warning'); return; }
    setSubmitting(true);
    try {
      const token = localStorage.getItem('hms_token');
      await axios.post(`${API_BASE_URL}/pharmacy/medicines`, {
        name: form.name, category: form.category, stockQuantity: Number(form.stock),
        lowStockThreshold: Number(form.reorderLevel), batchNumber: form.batchNo,
        expiryDate: form.expiryDate, unitPrice: Number(form.unitPrice)
      }, { headers: { Authorization: `Bearer ${token}` } });
      showNotification('Medicine added to inventory!', 'success');
      setShowAddForm(false);
      setForm({ name: '', category: 'Tablet', stock: '', reorderLevel: '20', batchNo: '', expiryDate: '', unitPrice: '' });
      fetchData();
    } catch (err: any) { showNotification(err.response?.data?.message || 'Failed to add medicine', 'error'); }
    finally { setSubmitting(false); }
  };

  const lowStockCount = medicines.filter(m => m.stockQuantity < m.lowStockThreshold).length;

  return (
    <ModulePageLayout
      breadcrumbs={[{ label: 'Pharmacy Portal', path: '/pharmacy/dashboard' }, { label: 'Medicine Inventory' }]}
      title="Medicine Inventory"
      subtitle="Add stock, update prices, batch numbers and expiry dates"
      actions={[
        { label: 'Refresh', icon: <RefreshCw size={14} />, onClick: fetchData, variant: 'secondary' },
        { label: 'Add Medicine', icon: <Plus size={14} />, onClick: () => setShowAddForm(!showAddForm), variant: 'primary' },
      ]}
    >
      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 mb-2">
          <AlertTriangle size={18} className="text-amber-600 shrink-0" />
          <p className="text-sm font-bold text-amber-800">{lowStockCount} medicine{lowStockCount > 1 ? 's are' : ' is'} below reorder level — please replenish stock immediately</p>
        </div>
      )}

      {showAddForm && (
        <PageCard className="border-[#DC2626] border mb-2">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Add New Medicine</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Medicine Name *', key: 'name', placeholder: 'Generic name' },
              { label: 'Batch No.', key: 'batchNo', placeholder: 'Batch number' },
              { label: 'Stock Quantity', key: 'stock', placeholder: '0', type: 'number' },
              { label: 'Reorder Level', key: 'reorderLevel', placeholder: '20', type: 'number' },
              { label: 'Unit Price (₹)', key: 'unitPrice', placeholder: '0.00', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">{f.label}</label>
                <input value={(form as any)[f.key]} type={f.type || 'text'} onChange={e => setForm({...form, [f.key]: e.target.value})} placeholder={f.placeholder}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/10" />
              </div>
            ))}
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/10">
                {['Tablet', 'Capsule', 'Syrup', 'Injection', 'Topical', 'Drops', 'Inhaler'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-1">Expiry Date</label>
              <input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/10" />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" disabled={submitting}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#DC2626] text-white font-bold text-sm hover:bg-[#B91C1C] transition-colors disabled:opacity-60">
                {submitting ? <><RefreshCw size={14} className="animate-spin"/>Adding...</> : <><Plus size={14}/>Add Medicine</>}
              </button>
              <button type="button" onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </PageCard>
      )}

      <PageCard>
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search medicine name or category..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#DC2626]/10" />
          </div>
          <span className="text-xs text-slate-400 font-medium">{filtered.length} medicines</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {['Medicine Name', 'Category', 'Stock', 'Reorder Level', 'Batch', 'Expiry', 'Unit Price', 'Status'].map(h => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase px-3 pb-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({length:7}).map((_,i) => <SkeletonRow key={i} cols={8} />) :
              filtered.length === 0 ? (
                <tr><td colSpan={8}><EmptyState message="No medicines in inventory" icon={<Package size={36} className="text-slate-200"/>}/></td></tr>
              ) : filtered.map(m => {
                const isLow = m.stockQuantity < m.lowStockThreshold;
                return (
                  <tr key={m.id} className={`border-b border-slate-50 hover:bg-slate-50 ${isLow ? 'bg-amber-50/30' : ''}`}>
                    <td className="px-3 py-2.5 text-xs font-semibold text-slate-800">{m.name}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-500">{m.category}</td>
                    <td className="px-3 py-2.5 text-xs font-bold" style={{ color: isLow ? '#D97706' : '#374151' }}>{m.stockQuantity}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-400">{m.lowStockThreshold}</td>
                    <td className="px-3 py-2.5 text-xs font-mono text-slate-400">{m.batchNumber || '--'}</td>
                    <td className="px-3 py-2.5 text-xs text-slate-400">{m.expiryDate || '--'}</td>
                    <td className="px-3 py-2.5 text-xs font-semibold text-slate-700">₹ {m.unitPrice?.toFixed(2) || '--'}</td>
                    <td className="px-3 py-2.5">
                      {isLow ? (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold">
                          <AlertTriangle size={10} /> Low Stock
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">In Stock</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PageCard>
    </ModulePageLayout>
  );
};
