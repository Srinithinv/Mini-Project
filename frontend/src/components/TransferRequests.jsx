import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowRightLeft, Send, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

const TransferRequests = ({ staffBranchId }) => {
  const [transfers, setTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    productId: '',
    fromBranchId: '',
    toBranchId: staffBranchId || '',
    quantity: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchData();
  }, [staffBranchId]);

  const fetchData = async () => {
    try {
      const [transfersRes, prodRes, branchRes] = await Promise.all([
        axios.get('http://localhost:8080/api/inventory/transfers'),
        axios.get('http://localhost:8080/api/products'),
        axios.get('http://localhost:8080/api/branches')
      ]);
      
      // Filter transfers where this branch is the destination
      const myTransfers = transfersRes.data.filter(t => 
        t.toBranch.id.toString() === staffBranchId?.toString()
      ).reverse();
      
      setTransfers(myTransfers);
      setProducts(prodRes.data);
      setBranches(branchRes.data);
    } catch (err) {
      console.error("Error fetching data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    
    if (formData.fromBranchId === formData.toBranchId) {
      setMessage({ type: 'error', text: 'Source and Destination cannot be the same branch.' });
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/inventory/transfer/request', formData);
      setMessage({ type: 'success', text: 'Transfer request sent successfully! Awaiting Admin approval.' });
      setFormData({ ...formData, productId: '', fromBranchId: '', quantity: '' });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data || "Failed to submit request." });
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Local Inventory</h3>
          <p className="text-2xl font-black text-slate-800">Request Stock Transfer</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Request Form */}
        <div className="glass-card rounded-3xl p-8 border border-white/20 shadow-xl">
          <h4 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Send className="w-5 h-5 text-brand-primary" /> New Request
          </h4>

          {message.text && (
            <div className={`p-4 rounded-2xl mb-6 text-sm font-bold flex items-start gap-2 ${
              message.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
              {message.text}
            </div>
          )}

          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Product Needed</label>
              <select 
                required
                className="w-full bg-slate-50 border-0 rounded-2xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-brand-primary text-slate-700"
                value={formData.productId}
                onChange={(e) => setFormData({...formData, productId: e.target.value})}
              >
                <option value="">Select Product...</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.productName}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Request From Branch</label>
              <select 
                required
                className="w-full bg-slate-50 border-0 rounded-2xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-brand-primary text-slate-700"
                value={formData.fromBranchId}
                onChange={(e) => setFormData({...formData, fromBranchId: e.target.value})}
              >
                <option value="">Select Source Branch...</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id} disabled={b.id.toString() === staffBranchId?.toString()}>
                    {b.branchName} {b.id.toString() === staffBranchId?.toString() ? '(Your Branch)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Quantity Needed</label>
              <input 
                type="number" 
                required min="1"
                className="w-full bg-slate-50 border-0 rounded-2xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-brand-primary text-slate-700"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                placeholder="e.g. 10"
              />
            </div>

            <button type="submit" className="w-full mt-4 bg-brand-primary text-white py-3 rounded-2xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-brand-primary/30 flex justify-center items-center gap-2">
              <Send className="w-4 h-4" /> Submit Request
            </button>
          </form>
        </div>

        {/* Requests History */}
        <div className="lg:col-span-2 glass-card rounded-3xl overflow-hidden shadow-xl border border-white/20">
          <div className="p-6 border-b border-slate-100 bg-white/30">
            <h4 className="font-bold text-slate-700 flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" /> My Transfer Requests
            </h4>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Product</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Requested From</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase text-center">Qty</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">Loading requests...</td></tr>
                ) : transfers.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">No transfer requests made yet.</td></tr>
                ) : transfers.map((t) => (
                  <tr key={t.id} className="hover:bg-white/40 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-700 text-sm">
                      {t.product.productName}
                      <p className="text-[10px] text-slate-400 font-medium">{new Date(t.transferTime).toLocaleString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-slate-500">{t.fromBranch.branchName}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-3 py-1 rounded-lg bg-pastel-blue text-brand-primary text-xs font-bold">{t.quantity}</span>
                    </td>
                    <td className="px-6 py-4">
                      {t.status === 'PENDING' && <span className="flex w-fit items-center gap-1 px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold"><Clock className="w-3 h-3" /> Pending</span>}
                      {t.status === 'APPROVED' && <span className="flex w-fit items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold"><CheckCircle2 className="w-3 h-3" /> Approved</span>}
                      {t.status === 'REJECTED' && <span className="flex w-fit items-center gap-1 px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-xs font-bold"><XCircle className="w-3 h-3" /> Rejected</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransferRequests;
