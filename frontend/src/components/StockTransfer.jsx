import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowRightLeft, MoveRight, Store, Package, AlertCircle, CheckCircle2, Clock, XCircle } from 'lucide-react';

const StockTransfer = () => {
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    productId: '',
    fromBranchId: '',
    toBranchId: '',
    quantity: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, branchRes, transferRes] = await Promise.all([
        axios.get('http://localhost:8080/api/products'),
        axios.get('http://localhost:8080/api/branches'),
        axios.get('http://localhost:8080/api/inventory/transfers')
      ]);
      setProducts(prodRes.data);
      setBranches(branchRes.data);
      setTransfers(transferRes.data.reverse());
    } catch (err) {
      console.error("Error fetching data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (formData.fromBranchId === formData.toBranchId) {
      setMessage({ type: 'error', text: 'Source and destination branches cannot be the same.' });
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/inventory/transfer/request', formData);
      setMessage({ type: 'success', text: 'Stock transfer request initiated successfully!' });
      setFormData({ productId: '', fromBranchId: '', toBranchId: '', quantity: '' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data || "Transfer failed. Check source stock levels." });
    }
  };

  const handleApprove = async (id) => {
    try {
      await axios.post(`http://localhost:8080/api/inventory/transfer/approve/${id}`);
      setMessage({ type: 'success', text: 'Transfer approved and stock updated!' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data || "Failed to approve transfer." });
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.post(`http://localhost:8080/api/inventory/transfer/reject/${id}`);
      setMessage({ type: 'success', text: 'Transfer request rejected.' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: "Failed to reject transfer." });
    }
  };

  const pendingTransfers = transfers.filter(t => t.status === 'PENDING');

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-white rounded-3xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
          <ArrowRightLeft className="w-8 h-8 text-brand-primary" />
        </div>
        <h3 className="text-2xl font-black text-slate-800">Inter-Branch Transfer</h3>
        <p className="text-slate-400 text-sm mt-1">Safely move inventory between your shop locations</p>
      </div>

      {message.text && (
        <div className={`mb-8 p-4 rounded-2xl flex items-center gap-3 font-bold text-sm ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
        } animate-slide-up`}>
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <div className="glass-card rounded-[2rem] p-10 shadow-2xl relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-secondary/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <form onSubmit={handleTransfer} className="relative space-y-8">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 ml-1">Product to Transfer</label>
            <div className="relative">
              <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select 
                required
                value={formData.productId}
                onChange={(e) => setFormData({...formData, productId: e.target.value})}
                className="w-full pl-11 pr-4 py-4 rounded-2xl bg-white border border-slate-100 focus:ring-2 focus:ring-brand-primary outline-none transition-all cursor-pointer appearance-none"
              >
                <option value="">-- Choose Item --</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.productName} ({p.category})</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 items-center gap-4">
            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 ml-1 text-rose-400">Source Branch</label>
              <div className="relative">
                <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  required
                  value={formData.fromBranchId}
                  onChange={(e) => setFormData({...formData, fromBranchId: e.target.value})}
                  className="w-full pl-11 pr-4 py-4 rounded-2xl bg-white border border-slate-100 focus:ring-2 focus:ring-rose-200 outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="">-- From --</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.branchName}</option>)}
                </select>
              </div>
            </div>

            <div className="md:col-span-1 flex justify-center pt-6">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                <MoveRight className="w-5 h-5" />
              </div>
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-slate-500 ml-1 text-emerald-500">Destination Branch</label>
              <div className="relative">
                <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select 
                  required
                  value={formData.toBranchId}
                  onChange={(e) => setFormData({...formData, toBranchId: e.target.value})}
                  className="w-full pl-11 pr-4 py-4 rounded-2xl bg-white border border-slate-100 focus:ring-2 focus:ring-emerald-200 outline-none transition-all cursor-pointer appearance-none"
                >
                  <option value="">-- To --</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.branchName}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 ml-1">Transfer Quantity</label>
            <input 
              type="number" 
              required
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              placeholder="Enter amount to move"
              className="w-full px-6 py-4 rounded-2xl bg-white border border-slate-100 focus:ring-2 focus:ring-brand-primary outline-none transition-all text-center text-lg font-black"
            />
          </div>

          <button 
            type="submit"
            className="w-full py-5 rounded-2xl bg-brand-primary text-white font-bold text-lg shadow-xl shadow-brand-primary/30 hover:shadow-2xl hover:-translate-y-1 transition-all active:translate-y-0"
          >
            Force Admin Stock Transfer
          </button>
        </form>
      </div>

      {/* Pending Approvals Table */}
      {pendingTransfers.length > 0 && (
        <div className="mt-12 glass-card rounded-[2rem] p-8 shadow-2xl relative overflow-hidden animate-slide-up border border-amber-100">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="w-6 h-6 text-amber-500" />
            <h3 className="text-xl font-bold text-slate-800">Pending Staff Requests</h3>
            <span className="ml-2 px-3 py-1 bg-amber-100 text-amber-600 rounded-full text-xs font-bold">{pendingTransfers.length} Action Needed</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">Product</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">From</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase">To (Requested By)</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase text-center">Qty</th>
                  <th className="px-4 py-3 text-[10px] font-bold text-slate-400 uppercase text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {pendingTransfers.map((t) => (
                  <tr key={t.id} className="hover:bg-amber-50/30 transition-colors">
                    <td className="px-4 py-4 font-bold text-slate-700 text-sm">
                      {t.product.productName}
                      <p className="text-[10px] text-slate-400 font-medium">{new Date(t.transferTime).toLocaleString()}</p>
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-slate-500">{t.fromBranch.branchName}</td>
                    <td className="px-4 py-4 text-xs font-bold text-brand-primary">{t.toBranch.branchName}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="px-3 py-1 rounded-lg bg-amber-100 text-amber-600 text-xs font-bold">{t.quantity}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-center gap-2">
                        <button onClick={() => handleApprove(t.id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors">
                          <CheckCircle2 className="w-4 h-4" /> Approve
                        </button>
                        <button onClick={() => handleReject(t.id)} className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 text-rose-500 rounded-lg text-xs font-bold hover:bg-rose-100 transition-colors">
                          <XCircle className="w-4 h-4" /> Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockTransfer;
