import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingBag, ArrowRight, Store, Package, Clock, User, CheckCircle2, AlertCircle, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const SalesModule = ({ staffBranchId }) => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    branchId: staffBranchId || '',
    quantity: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [salesRes, prodRes, branchRes] = await Promise.all([
        axios.get('http://localhost:8080/api/inventory/sales'),
        axios.get('http://localhost:8080/api/products'),
        axios.get('http://localhost:8080/api/branches')
      ]);
      setSales(salesRes.data.reverse()); // Latest first
      setProducts(prodRes.data);
      setBranches(branchRes.data);
    } catch (err) {
      console.error("Error fetching data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProcessSale = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('http://localhost:8080/api/inventory/sale', formData);
      setShowModal(false);
      setFormData({ productId: '', branchId: staffBranchId || '', quantity: '' });
      fetchData();
    } catch (err) {
      setError(err.response?.data || "Transaction failed. Please check stock levels.");
    }
  };

  const generateInvoice = (sale) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(30, 58, 138); // brand-primary color
    doc.text('GadgetSync Store', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Official Retail Invoice', 14, 28);
    
    // Transaction Details
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Transaction ID: #TRX-${sale.id}`, 14, 40);
    doc.text(`Branch: ${sale.branch.branchName}`, 14, 48);
    
    // Table
    autoTable(doc, {
      startY: 60,
      head: [['Product Description', 'Quantity', 'Unit Price (Est.)', 'Total Price']],
      body: [
        [
          sale.product.productName, 
          sale.quantity, 
          `Rs. ${Math.round(sale.totalPrice / sale.quantity)}`, 
          `Rs. ${sale.totalPrice}`
        ],
      ],
      headStyles: { fillColor: [30, 58, 138] },
      theme: 'grid'
    });
    
    // Footer
    const finalY = doc.lastAutoTable.finalY || 80;
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Thank you for shopping with GadgetSync!', 14, finalY + 20);
    
    // Save
    doc.save(`Invoice_TRX-${sale.id}.pdf`);
  };

  const displayedSales = staffBranchId 
    ? sales.filter(sale => sale.branch.id.toString() === staffBranchId.toString())
    : sales;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">{staffBranchId ? 'Local POS' : 'Global POS Interface'}</h3>
          <p className="text-2xl font-black text-slate-800">{staffBranchId ? 'Branch Sales Record' : 'Sales Record Management'}</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="px-8 py-3 bg-brand-primary text-white rounded-2xl font-bold text-sm shadow-lg shadow-brand-primary/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" /> New Transaction
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Table */}
        <div className="lg:col-span-2 glass-card rounded-3xl overflow-hidden shadow-xl border border-white/20">
          <div className="p-6 border-b border-slate-100 bg-white/30">
            <h4 className="font-bold text-slate-700 flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" /> Recent Activity
            </h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Item / ID</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Branch</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase text-center">Qty</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">Syncing sales data...</td></tr>
                ) : displayedSales.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">No transactions recorded yet.</td></tr>
                ) : displayedSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-white/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-700 text-sm">{sale.product.productName}</p>
                      <p className="text-[10px] text-slate-400 font-bold">#TRX-{sale.id}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-slate-500">{sale.branch.branchName}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="px-2 py-1 rounded-lg bg-pastel-blue text-brand-primary text-xs font-bold">{sale.quantity}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-slate-800">₹{sale.totalPrice}</span>
                        <button 
                          onClick={() => generateInvoice(sale)}
                          title="Download Invoice"
                          className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-brand-primary hover:bg-brand-primary/10 transition-colors"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stats Column */}
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-8 bg-gradient-to-br from-brand-primary to-indigo-500 text-white shadow-xl relative overflow-hidden">
            <ShoppingBag className="absolute -right-6 -bottom-6 w-32 h-32 opacity-10 rotate-12" />
            <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-2">{staffBranchId ? 'Branch Revenue' : 'Total Revenue Generated'}</p>
            <h4 className="text-4xl font-black mb-6">
              ₹{displayedSales.reduce((sum, s) => sum + s.totalPrice, 0).toLocaleString()}
            </h4>
            <div className="flex items-center gap-2 text-xs font-bold bg-white/20 w-fit px-3 py-1.5 rounded-full backdrop-blur-md">
              <CheckCircle2 className="w-3 h-3" /> Secure Sync Enabled
            </div>
          </div>

          {!staffBranchId && (
            <div className="glass-card rounded-3xl p-8 shadow-lg">
              <h5 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                <User className="w-4 h-4 text-brand-secondary" /> Top Branches
              </h5>
              <div className="space-y-4">
                {branches.slice(0, 3).map((b, i) => (
                  <div key={b.id} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">{b.branchName}</span>
                    <span className="text-xs font-bold text-slate-400">
                      {sales.filter(s => s.branch.id === b.id).length} Orders
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md rounded-3xl p-8 shadow-2xl animate-slide-up relative">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-brand-primary" /> New Sale Transaction
            </h3>
            
            {error && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 text-xs font-bold flex items-center gap-2 animate-shake">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <form onSubmit={handleProcessSale} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Branch</label>
                <div className="relative">
                  <Store className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select 
                    required
                    disabled={!!staffBranchId}
                    value={formData.branchId}
                    onChange={(e) => setFormData({...formData, branchId: e.target.value})}
                    className={`w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all appearance-none ${staffBranchId ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <option value="">-- Select Branch --</option>
                    {branches.map(b => <option key={b.id} value={b.id}>{b.branchName}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Product</label>
                <div className="relative">
                  <Package className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select 
                    required
                    value={formData.productId}
                    onChange={(e) => setFormData({...formData, productId: e.target.value})}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="">-- Select Product --</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.productName} (₹{p.price})</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Quantity</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  placeholder="e.g. 5"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => {setShowModal(false); setError('');}}
                  className="flex-1 py-3 rounded-2xl font-bold text-slate-400 hover:bg-slate-100 transition-all"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-brand-primary text-white font-bold shadow-lg shadow-brand-primary/30 hover:shadow-xl transition-all"
                >
                  Process Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesModule;
