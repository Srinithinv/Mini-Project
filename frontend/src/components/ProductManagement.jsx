import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Plus, Search, Trash2, Edit3, Tag, DollarSign, AlertCircle } from 'lucide-react';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    productName: '',
    category: '',
    price: '',
    minimumStockThreshold: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/products');
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      console.log("Attempting to add product:", newProduct);
      const response = await axios.post('http://localhost:8080/api/products', newProduct);
      console.log("Product added successfully:", response.data);
      setShowModal(false);
      setNewProduct({ 
        productName: '', 
        category: '', 
        brand: '',
        description: '',
        imageUrl: '',
        price: '', 
        minimumStockThreshold: '' 
      });
      fetchProducts();
    } catch (err) {
      console.error("Full error object:", err);
      const errorMsg = err.response?.data || err.message || "Unknown error";
      alert("Failed to add product: " + errorMsg + "\n\nPlease ensure the Backend (Spring Boot) is running and MySQL is connected.");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Master Product Catalog</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-primary hover:-translate-y-0.5 transition-all shadow-lg shadow-slate-200"
        >
          <Plus className="w-5 h-5" /> Add New Product
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Info</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category & Brand</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Price (₹)</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Alert Limit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-slate-400">Loading products...</td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-slate-400">No products found. Add your first product!</td>
                </tr>
              ) : products.map((product) => (
                <tr key={product.id} className="hover:bg-white/40 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-pastel-blue flex items-center justify-center text-brand-primary font-bold">
                        {product.productName.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-700">{product.productName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 font-medium">{product.category}</td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-black text-slate-800">₹{product.price}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-amber-50 text-amber-600 rounded-lg w-fit text-[10px] font-bold">
                      <AlertCircle className="w-3 h-3" /> {product.minimumStockThreshold} units
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button className="p-2 rounded-lg text-slate-400 hover:text-brand-primary hover:bg-white transition-all shadow-sm group-hover:shadow-md">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-white transition-all shadow-sm group-hover:shadow-md">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md rounded-3xl p-8 shadow-2xl animate-slide-up relative">
            <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Package className="w-6 h-6 text-brand-primary" /> Add New Product
            </h3>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Product Name</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    required
                    value={newProduct.productName}
                    onChange={(e) => setNewProduct({...newProduct, productName: e.target.value})}
                    placeholder="e.g. Wireless Mouse"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 ml-1">Category</label>
                <input 
                  type="text" 
                  required
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  placeholder="e.g. Electronics"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1">Price (₹)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="number" 
                      required
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                      placeholder="0.00"
                      className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 ml-1">Threshold</label>
                  <input 
                    type="number" 
                    required
                    value={newProduct.minimumStockThreshold}
                    onChange={(e) => setNewProduct({...newProduct, minimumStockThreshold: e.target.value})}
                    placeholder="Min qty"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                  />
                </div>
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
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManagement;
