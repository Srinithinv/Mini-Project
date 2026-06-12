import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Store, MapPin, Phone, Plus, Search, Building2, ExternalLink } from 'lucide-react';

const BranchManagement = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newBranch, setNewBranch] = useState({
    branchName: '',
    location: '',
    contactNumber: ''
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/branches');
      setBranches(res.data);
    } catch (err) {
      console.error("Error fetching branches", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBranch = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8080/api/branches', newBranch);
      setShowModal(false);
      setNewBranch({ branchName: '', location: '', contactNumber: '' });
      fetchBranches();
    } catch (err) {
      alert("Failed to add branch");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Company Network</h3>
          <p className="text-2xl font-black text-slate-800">Branch Locations</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="px-6 py-3 bg-brand-secondary text-white rounded-2xl font-bold text-sm shadow-lg shadow-brand-secondary/30 hover:-translate-y-0.5 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Open New Branch
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          <p className="col-span-full text-center text-slate-400 py-20">Locating branches...</p>
        ) : branches.length === 0 ? (
          <div className="col-span-full text-center py-20 glass-card rounded-3xl">
            <Building2 className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400">No active branches found.</p>
          </div>
        ) : branches.map((branch) => (
          <div key={branch.id} className="glass-card rounded-3xl p-6 group hover:border-brand-secondary/30 transition-all relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-20 h-20 bg-brand-secondary/10 rounded-full blur-2xl group-hover:bg-brand-secondary/20 transition-all"></div>
            
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 rounded-2xl bg-pastel-pink flex items-center justify-center text-brand-secondary">
                <Store className="w-6 h-6" />
              </div>
              <button className="p-2 text-slate-300 hover:text-slate-800 transition-colors">
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>

            <h4 className="text-lg font-black text-slate-800 mb-4">{branch.branchName}</h4>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-slate-500">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium">{branch.location}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500">
                <Phone className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium">{branch.contactNumber}</span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-1 rounded-lg uppercase">Status: Active</span>
              <button className="text-xs font-bold text-brand-secondary hover:underline transition-all">Manage Stock</button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md rounded-3xl p-8 shadow-2xl animate-slide-up relative">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-brand-secondary" /> Add New Branch
            </h3>
            <form onSubmit={handleAddBranch} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Branch Name</label>
                <input 
                  type="text" 
                  required
                  value={newBranch.branchName}
                  onChange={(e) => setNewBranch({...newBranch, branchName: e.target.value})}
                  placeholder="e.g. Coimbatore Hub"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-secondary outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Location</label>
                <input 
                  type="text" 
                  required
                  value={newBranch.location}
                  onChange={(e) => setNewBranch({...newBranch, location: e.target.value})}
                  placeholder="e.g. Near Clock Tower"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-secondary outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Contact Number</label>
                <input 
                  type="text" 
                  required
                  value={newBranch.contactNumber}
                  onChange={(e) => setNewBranch({...newBranch, contactNumber: e.target.value})}
                  placeholder="e.g. +91 9876543210"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-secondary outline-none transition-all"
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
                  className="flex-1 py-3 rounded-2xl bg-brand-secondary text-white font-bold shadow-lg shadow-brand-secondary/30 hover:shadow-xl transition-all"
                >
                  Register Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchManagement;
