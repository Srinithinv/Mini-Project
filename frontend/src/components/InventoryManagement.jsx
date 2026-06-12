import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, MapPin, Search, AlertTriangle, RefreshCcw } from 'lucide-react';

const InventoryManagement = ({ staffBranchId }) => {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    branchId: staffBranchId || '',
    quantity: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invRes, prodRes, branchRes] = await Promise.all([
        axios.get('http://localhost:8080/api/inventory'),
        axios.get('http://localhost:8080/api/products'),
        axios.get('http://localhost:8080/api/branches')
      ]);
      setInventory(invRes.data);
      setProducts(prodRes.data);
      setBranches(branchRes.data);
    } catch (err) {
      console.error("Error fetching data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStock = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/inventory/add', formData);
      setShowModal(false);
      setFormData({ productId: '', branchId: staffBranchId || '', quantity: '' });
      fetchData();
    } catch (err) {
      alert("Failed to add stock");
    }
  };

  const displayedInventory = staffBranchId 
    ? inventory.filter(item => item.branch.id.toString() === staffBranchId.toString())
    : inventory;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-3xl p-6 flex items-center gap-6 border-l-4 border-l-brand-primary shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-pastel-blue flex items-center justify-center text-brand-primary">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{staffBranchId ? 'Local Branch SKUs' : 'Total SKU items'}</p>
            <p className="text-2xl font-black text-slate-800">{displayedInventory.length}</p>
          </div>
        </div>
        
        <div className="lg:col-span-2 glass-card rounded-3xl p-6 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-pastel-purple flex items-center justify-center text-slate-500">
              <MapPin className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{staffBranchId ? 'Local Stock In' : 'Manage Global Stock'}</p>
              <p className="text-sm text-slate-500 font-medium">{staffBranchId ? 'Update inventory for your branch' : `Update inventory across ${branches.length} branches`}</p>
            </div>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="px-8 py-3 bg-slate-800 text-white rounded-2xl font-bold text-sm hover:bg-slate-900 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Stock In
          </button>
        </div>
      </div>

      {/* Inventory List */}
      <div className="glass-card rounded-3xl overflow-hidden border border-white/20 shadow-xl">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white/30">
          <h4 className="font-black text-slate-800 flex items-center gap-2">
            <RefreshCcw className="w-5 h-5 text-brand-primary" /> Live Inventory Feed
          </h4>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input 
              type="text" 
              placeholder="Filter by product..."
              className="pl-9 pr-4 py-2 rounded-xl bg-white border border-slate-100 text-sm focus:ring-2 focus:ring-brand-primary outline-none transition-all"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Branch</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">In Stock</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">Loading inventory data...</td></tr>
              ) : displayedInventory.length === 0 ? (
                <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-400">Inventory is empty. Use "Stock In" to add items.</td></tr>
              ) : displayedInventory.map((item) => {
                const isLow = item.quantity <= (item.product.minimumStockThreshold || 0);
                return (
                  <tr key={item.id} className="hover:bg-white/40 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-700">{item.product.productName}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{item.product.category}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-300" />
                        <span className="text-sm font-medium text-slate-600">{item.branch.branchName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-lg font-black ${isLow ? 'text-rose-500' : 'text-slate-800'}`}>
                        {item.quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {isLow ? (
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-rose-50 text-rose-500 rounded-full text-[10px] font-bold w-fit animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5" /> REPLENISH
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-500 rounded-full text-[10px] font-bold w-fit">
                          Optimal
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md rounded-3xl p-8 shadow-2xl animate-slide-up relative">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Plus className="w-6 h-6 text-brand-primary" /> Update Inventory
            </h3>
            <form onSubmit={handleAddStock} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Select Product</label>
                <select 
                  required
                  value={formData.productId}
                  onChange={(e) => setFormData({...formData, productId: e.target.value})}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all appearance-none cursor-pointer"
                >
                  <option value="">-- Choose Product --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.productName}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Target Branch</label>
                <select 
                  required
                  disabled={!!staffBranchId}
                  value={formData.branchId}
                  onChange={(e) => setFormData({...formData, branchId: e.target.value})}
                  className={`w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all appearance-none ${staffBranchId ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <option value="">-- Choose Branch --</option>
                  {branches.map(b => <option key={b.id} value={b.id}>{b.branchName}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Quantity to Add</label>
                <input 
                  type="number" 
                  required
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  placeholder="Enter positive integer"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-2xl font-bold text-slate-400 hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 rounded-2xl bg-brand-primary text-white font-bold shadow-lg shadow-brand-primary/30 hover:shadow-xl transition-all"
                >
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;
