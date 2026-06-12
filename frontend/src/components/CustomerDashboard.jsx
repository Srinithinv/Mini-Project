import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, 
  Search, 
  Star, 
  Heart, 
  ShoppingCart, 
  Menu, 
  User, 
  Smartphone,
  Laptop,
  MonitorSmartphone,
  Headphones,
  ChevronDown,
  Filter,
  ArrowRight,
  Bot,
  Sparkles,
  Send,
  BrainCircuit,
  X,
  ChevronRight,
  CheckCircle2,
  MapPin
} from 'lucide-react';

const ProductCard = ({ product, onAddToCart, onClick }) => (
  <div onClick={() => onClick(product)} className="cursor-pointer bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100 flex flex-col overflow-hidden group">
    <div className="relative h-56 bg-slate-50 flex items-center justify-center overflow-hidden">
      <img 
        src={product.imageUrl ? (product.imageUrl.includes('unsplash') && !product.imageUrl.includes('?') ? `${product.imageUrl}?auto=format&fit=crop&w=500&q=60` : product.imageUrl) : `https://api.dicebear.com/7.x/shapes/svg?seed=${product.productName}`} 
        alt={product.productName}
        onError={(e) => { e.target.onerror = null; e.target.src = `https://api.dicebear.com/7.x/shapes/svg?seed=${product.productName}`; }}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <button onClick={(e) => e.stopPropagation()} className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-md rounded-full text-slate-400 hover:text-rose-500 transition-colors shadow-sm">
        <Heart className="w-4 h-4" />
      </button>
      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-slate-900 text-[10px] font-bold px-2 py-1 rounded-lg shadow-sm border border-slate-100">
        {product.brand}
      </span>
    </div>
    
    <div className="p-5 flex-1 flex flex-col">
      <div className="flex items-center gap-1 mb-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <Star key={s} className={`w-3 h-3 ${s <= 4 ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
        ))}
        <span className="text-[10px] text-slate-400 ml-1">(120+)</span>
      </div>
      
      <h4 className="font-bold text-slate-800 text-sm mb-1 group-hover:text-brand-secondary transition-colors line-clamp-1">
        {product.productName}
      </h4>
      <p className="text-[10px] text-slate-500 mb-3 line-clamp-2 h-8 font-medium">
        {product.description}
      </p>
      
      <div className="mt-auto flex items-center justify-between">
        <div>
          <span className="text-xs text-slate-400 line-through">₹{(product.price * 1.2).toFixed(0)}</span>
          <p className="text-lg font-black text-slate-900">₹{product.price.toLocaleString()}</p>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center hover:bg-brand-secondary transition-colors shadow-lg shadow-slate-200 group-hover:-translate-y-1"
        >
          <ShoppingCart className="w-4 h-4" />
        </button>
      </div>
    </div>
  </div>
);

const CustomerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [sortBy, setSortBy] = useState('Featured');
  const [cart, setCart] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([{ text: "Hi there! I'm your GadgetSync AI Assistant. How can I help you today?", isBot: true }]);
  const [chatInput, setChatInput] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Cross-Branch Order States
  const [branches, setBranches] = useState([]);
  const [globalInventory, setGlobalInventory] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');

  // AI Trainer States
  const [isAiTrainerOpen, setIsAiTrainerOpen] = useState(false);
  const [aiTrainingStep, setAiTrainingStep] = useState(0); 
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [lossValue, setLossValue] = useState(1.4532);
  const [userPreferences, setUserPreferences] = useState({ categories: [], brands: [] });
  const [aiEnabled, setAiEnabled] = useState(false);
  const [trainingLogs, setTrainingLogs] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchRecommendations();
    fetchBranchesAndInventory();
  }, []);

  const fetchBranchesAndInventory = async () => {
    try {
      const [branchRes, invRes] = await Promise.all([
        axios.get('http://localhost:8080/api/branches'),
        axios.get('http://localhost:8080/api/inventory')
      ]);
      setBranches(branchRes.data);
      setGlobalInventory(invRes.data);
      if (branchRes.data.length > 0) {
        setSelectedBranch(branchRes.data[0].id);
      }
    } catch (err) {
      console.error("Error fetching branches/inventory", err);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/ai/recommendations');
      setRecommendations(res.data);
    } catch (err) {
      console.error("Error fetching AI recommendations", err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { text: userMsg, isBot: false }]);
    setChatInput('');

    try {
      const res = await axios.post('http://localhost:8080/api/ai/chat', { message: userMsg });
      setChatMessages(prev => [...prev, { text: res.data.reply, isBot: true }]);
    } catch (err) {
      setChatMessages(prev => [...prev, { text: "Sorry, my AI engine is currently offline.", isBot: true }]);
    }
  };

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

  const handleCategoryToggle = (category) => {
    if (category === 'All') {
      setSelectedCategories([]);
    } else {
      // Set to exactly one category (Single Select behavior)
      setSelectedCategories([category]);
    }
  };

  const handleAddToCart = (product, branchId = null, branchName = null) => {
    const itemToAdd = { 
      ...product, 
      orderBranchId: branchId || selectedBranch,
      orderBranchName: branchName || branches.find(b => b.id === Number(selectedBranch))?.branchName
    };
    setCart([...cart, itemToAdd]);
    setIsCartOpen(true);
  };

  const handleBuyNow = (product, branchId = null, branchName = null) => {
    const itemToAdd = { 
      ...product, 
      orderBranchId: branchId || selectedBranch,
      orderBranchName: branchName || branches.find(b => b.id === Number(selectedBranch))?.branchName
    };
    setCart([...cart, itemToAdd]);
    setSelectedProduct(null);
    setIsCartOpen(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    try {
      // Process each cart item
      for (const item of cart) {
        await axios.post('http://localhost:8080/api/inventory/sale', {
          productId: item.productId || item.id,
          branchId: item.orderBranchId || selectedBranch,
          quantity: 1
        });
      }
      alert('Checkout Successful! Your orders have been placed and stock has been updated.');
      setCart([]);
      setIsCartOpen(false);
      fetchBranchesAndInventory(); // Refresh global inventory to reflect changes
    } catch (err) {
      console.error("Checkout failed:", err);
      alert('Checkout failed. Some items might be out of stock.');
    }
  };

  const handleAiChoice = (category, brand) => {
    setUserPreferences(prev => ({
      categories: [...prev.categories, category],
      brands: [...prev.brands, brand]
    }));
    if (aiTrainingStep < 2) {
      setAiTrainingStep(prev => prev + 1);
    } else {
      startTrainingSimulation();
    }
  };

  const startTrainingSimulation = () => {
    setAiTrainingStep(3);
    setTrainingProgress(0);
    setLossValue(1.4532);
    setTrainingLogs(['Initializing Neural Network...']);
    
    let progress = 0;
    let loss = 1.4532;
    
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 12) + 4;
      loss = loss - (Math.random() * 0.15);
      
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => setAiTrainingStep(4), 1000);
        setAiEnabled(true);
      }
      
      setTrainingProgress(progress);
      setLossValue(Math.max(0.0124, loss));
      
      const logs = [
        'Initializing Neural Network...',
        'Loading User Preference Weights...',
        `Epoch ${Math.floor(progress/2)}/50... Loss: ${Math.max(0.0124, loss).toFixed(4)}`,
        'Optimizing Gradient Descent...',
        progress === 100 ? 'Model Trained Successfully!' : 'Updating Tensors...'
      ];
      setTrainingLogs(logs.slice(0, Math.floor(progress/20) + 1));
      
    }, 400);
  };

  let filteredProducts = products.filter(p => {
    const matchesSearch = p.productName.toLowerCase().includes(searchTerm.toLowerCase()) || p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.some(cat => cat.toLowerCase() === (p.category || '').toLowerCase());
    
    // Ensure product is in stock somewhere (globally)
    const productInv = globalInventory.filter(inv => inv.product.id === p.id);
    const totalStock = productInv.reduce((sum, inv) => sum + inv.quantity, 0);

    return matchesSearch && matchesCategory && totalStock > 0;
  });

  if (aiEnabled && userPreferences.categories.length > 0) {
    // AI Personalized Sorting
    filteredProducts.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (userPreferences.categories.includes(a.category)) scoreA += 10;
      if (userPreferences.brands.includes(a.brand)) scoreA += 5;
      
      if (userPreferences.categories.includes(b.category)) scoreB += 10;
      if (userPreferences.brands.includes(b.brand)) scoreB += 5;
      
      return scoreB - scoreA;
    });
  } else {
    // Normal Sorting
    if (sortBy === 'Price: Low to High') {
      filteredProducts.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'Price: High to Low') {
      filteredProducts.sort((a, b) => b.price - a.price);
    }
  }

  const categories = ['Mobiles', 'Laptops', 'Tablets', 'Accessories'];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-outfit">
      {/* Premium Accessories Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-slate-100 sticky top-0 z-[100] shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-8 px-6 py-4">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="w-10 h-10 bg-gradient-to-br from-pastel-pink to-brand-secondary rounded-xl flex items-center justify-center group-hover:rotate-6 transition-transform shadow-md shadow-brand-secondary/30">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-slate-800 hidden md:block">Gadget<span className="text-brand-secondary">Sync</span></span>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl flex items-center h-12 bg-slate-100 rounded-2xl px-4 border border-slate-200 focus-within:ring-2 focus-within:ring-brand-secondary/50 focus-within:bg-white transition-all">
            <Search className="w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search Laptops, Mobiles, Accessories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 h-full px-4 text-slate-900 bg-transparent outline-none text-sm font-medium"
            />
          </div>

          {/* Local Branch Selector */}
          <div className="hidden lg:flex items-center gap-2 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-brand-secondary transition-colors">
            <MapPin className="w-4 h-4 text-brand-secondary" />
            <select 
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(Number(e.target.value))}
              className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer appearance-none pr-4"
            >
              {branches.length > 0 ? branches.map(b => (
                <option key={b.id} value={b.id}>{b.branchName} Branch</option>
              )) : (
                <option value="">Loading...</option>
              )}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 -ml-3 pointer-events-none" />
          </div>

          {/* Nav Items */}
          <div className="flex items-center gap-4 md:gap-6">
            <Link to="/login" className="hidden md:flex flex-col cursor-pointer group hover:opacity-80 transition-opacity">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest group-hover:text-brand-secondary transition-colors">Staff / Admin</span>
              <span className="text-sm font-bold text-slate-800">Sign In</span>
            </Link>
            <div onClick={() => setIsCartOpen(true)} className="relative cursor-pointer group bg-slate-50 p-3 rounded-xl hover:bg-brand-secondary/10 transition-colors">
              <ShoppingCart className="w-6 h-6 text-slate-700 group-hover:text-brand-secondary" />
              <span className="absolute -top-1 -right-1 bg-brand-secondary text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                {cart.length}
              </span>
            </div>
          </div>
        </div>

        {/* Categories Sub Header */}
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center gap-6 overflow-x-auto hide-scrollbar border-t border-slate-50">
          <span onClick={() => handleCategoryToggle('All')} className={`flex items-center gap-2 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${selectedCategories.length === 0 ? 'text-brand-secondary' : 'text-slate-500 hover:text-slate-800'}`}>
            <Menu className="w-4 h-4" /> All Gadgets
          </span>
          <span onClick={() => handleCategoryToggle('Mobiles')} className={`flex items-center gap-1.5 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${selectedCategories.includes('Mobiles') ? 'text-brand-secondary' : 'text-slate-500 hover:text-slate-800'}`}>
            <Smartphone className="w-4 h-4" /> Mobiles
          </span>
          <span onClick={() => handleCategoryToggle('Laptops')} className={`flex items-center gap-1.5 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${selectedCategories.includes('Laptops') ? 'text-brand-secondary' : 'text-slate-500 hover:text-slate-800'}`}>
            <Laptop className="w-4 h-4" /> Laptops
          </span>
          <span onClick={() => handleCategoryToggle('Tablets')} className={`flex items-center gap-1.5 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${selectedCategories.includes('Tablets') ? 'text-brand-secondary' : 'text-slate-500 hover:text-slate-800'}`}>
            <MonitorSmartphone className="w-4 h-4" /> Tablets
          </span>
          <span onClick={() => handleCategoryToggle('Accessories')} className={`flex items-center gap-1.5 text-sm font-bold cursor-pointer whitespace-nowrap transition-colors ${selectedCategories.includes('Accessories') ? 'text-brand-secondary' : 'text-slate-500 hover:text-slate-800'}`}>
            <Headphones className="w-4 h-4" /> Accessories
          </span>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="w-full bg-pastel-pink relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between px-8 py-16 md:py-24 relative z-10">
          <div className="max-w-lg text-center md:text-left mb-10 md:mb-0 animate-fade-in">
            <span className="bg-white/60 backdrop-blur-md text-brand-secondary text-xs font-black px-4 py-2 rounded-full uppercase tracking-widest mb-6 inline-block shadow-sm">
              New Arrivals 2024
            </span>
            <h1 className="text-4xl md:text-6xl font-black text-slate-800 leading-[1.1] mb-6">
              Upgrade Your <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-purple-500">
                Digital Life.
              </span>
            </h1>
            <p className="text-slate-600 mb-8 font-medium text-lg">Premium laptops, mobiles, and accessories to power your productivity and play.</p>
            <button 
              onClick={() => document.getElementById('product-grid').scrollIntoView({ behavior: 'smooth' })}
              className="bg-slate-800 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center md:justify-start gap-2 hover:bg-brand-secondary hover:shadow-xl hover:shadow-brand-secondary/30 transition-all mx-auto md:mx-0"
            >
              Explore Collection <ArrowRight className="w-5 h-5" />
            </button>
          </div>
          <div className="w-full max-w-md animate-slide-up relative">
            <div className="absolute inset-0 bg-white/40 blur-3xl rounded-full"></div>
            <img src="https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=800&auto=format&fit=crop&q=60" alt="Tech Showcase" className="relative z-10 w-full h-auto rounded-3xl shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500 border-4 border-white/50" />
          </div>
        </div>
      </div>

      {/* AI Recommendations Section */}
      {recommendations.length > 0 && selectedCategories.length === 0 && (
        <div className="max-w-7xl mx-auto px-4 md:px-8 mt-12 mb-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-secondary" />
              <h3 className="text-xl font-black text-slate-800">
                {aiEnabled ? "Your Personalized AI Matches" : "AI Recommended for You"}
              </h3>
            </div>
            
            {!aiEnabled && (
              <button 
                onClick={() => { setIsAiTrainerOpen(true); setAiTrainingStep(0); setUserPreferences({ categories: [], brands: [] }); }}
                className="group flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all hover:scale-105"
              >
                <BrainCircuit className="w-4 h-4 text-emerald-400 group-hover:rotate-12 transition-transform" />
                Train Your AI Personal Shopper
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.filter(p => {
              const productInv = globalInventory.filter(inv => inv.product.id === p.id);
              const totalStock = productInv.reduce((sum, inv) => sum + inv.quantity, 0);
              return totalStock > 0;
            }).map(product => (
              <div key={product.id} className="relative group/rec">
                <div className="absolute -inset-1 bg-gradient-to-r from-brand-secondary to-indigo-500 rounded-2xl blur opacity-25 group-hover/rec:opacity-50 transition duration-500"></div>
                <div className="relative">
                  <ProductCard 
                    product={product} 
                    onAddToCart={handleAddToCart} 
                    onClick={(p) => setSelectedProduct(p)} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="product-grid" className="max-w-7xl mx-auto w-full px-6 py-12 relative z-10 flex-1">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h5 className="font-black text-slate-800 mb-6 flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-secondary" /> Filter Options
              </h5>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Categories</p>
                  <div className="space-y-3">
                    {categories.map(cat => (
                      <label key={cat} className="flex items-center gap-3 text-sm font-medium text-slate-600 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input 
                            type="checkbox" 
                            checked={selectedCategories.includes(cat)}
                            onChange={() => handleCategoryToggle(cat)}
                            className="w-5 h-5 rounded-lg border-2 border-slate-200 text-brand-secondary focus:ring-brand-secondary/30 transition-all cursor-pointer appearance-none checked:bg-brand-secondary checked:border-brand-secondary" 
                          />
                          {selectedCategories.includes(cat) && <Menu className="w-3 h-3 text-white absolute pointer-events-none" />}
                        </div>
                        <span className="group-hover:text-brand-secondary transition-colors">{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Price Range</p>
                  <input type="range" className="w-full accent-brand-secondary" />
                  <div className="flex justify-between text-xs font-bold text-slate-400 mt-2">
                    <span>₹0</span>
                    <span>₹2L+</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 w-full min-w-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 gap-4">
              <p className="text-sm text-slate-500 font-medium ml-2">
                Showing <span className="text-slate-900 font-black">{filteredProducts.length}</span> premium products
              </p>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest whitespace-nowrap">Sort by:</span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 outline-none cursor-pointer focus:ring-2 focus:ring-brand-secondary/30 w-full sm:w-auto transition-all"
                >
                  <option>Featured</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Newest Arrivals</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="h-80 bg-white rounded-2xl animate-pulse flex flex-col gap-4 p-4 border border-slate-100">
                    <div className="h-40 bg-slate-50 rounded-xl"></div>
                    <div className="h-4 w-3/4 bg-slate-50 rounded"></div>
                    <div className="h-4 w-1/2 bg-slate-50 rounded"></div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="h-96 flex flex-col items-center justify-center text-center">
                <ShoppingCart className="w-16 h-16 text-slate-200 mb-4" />
                <h3 className="text-xl font-bold text-slate-800">No products found</h3>
                <p className="text-slate-400 text-sm">Try searching for something else or check another category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
                {filteredProducts.map(product => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    onAddToCart={handleAddToCart} 
                    onClick={(p) => setSelectedProduct(p)} 
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-16 px-8 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-brand-secondary rounded-xl flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-black text-slate-800 tracking-tight">GadgetSync</span>
            </div>
            <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-xs">Your premium destination for high-end electronics, laptops, mobiles, and accessories.</p>
          </div>
          <div>
            <h6 className="text-slate-800 font-black mb-6 uppercase tracking-widest text-xs">Get to Know Us</h6>
            <ul className="text-sm text-slate-500 space-y-3 font-medium">
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">About GadgetSync</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Careers</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Press Releases</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Store Locations</li>
            </ul>
          </div>
          <div>
            <h6 className="text-slate-800 font-black mb-6 uppercase tracking-widest text-xs">Connect with Us</h6>
            <ul className="text-sm text-slate-500 space-y-3 font-medium">
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Facebook</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Twitter (X)</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Instagram</li>
            </ul>
          </div>
          <div>
            <h6 className="text-slate-800 font-black mb-6 uppercase tracking-widest text-xs">Let Us Help You</h6>
            <ul className="text-sm text-slate-500 space-y-3 font-medium">
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Your Account</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Returns Centre</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">100% Purchase Protection</li>
              <li className="hover:text-brand-secondary cursor-pointer transition-colors">Help & Support</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            © 2024 GadgetSync.in • All Rights Reserved
          </p>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Built with ❤️ by Google Deepmind
          </p>
        </div>
      </footer>

      {/* Product Details Modal (Amazon Style) */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}></div>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row relative z-10 animate-slide-up">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 z-20 w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 transition-colors shadow-sm">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            
            {/* Image Section */}
            <div className="w-full md:w-1/2 bg-slate-50 flex items-center justify-center p-8 relative">
              <img 
                src={selectedProduct.imageUrl ? (selectedProduct.imageUrl.includes('unsplash') && !selectedProduct.imageUrl.includes('?') ? `${selectedProduct.imageUrl}?auto=format&fit=crop&w=800&q=80` : selectedProduct.imageUrl) : `https://api.dicebear.com/7.x/shapes/svg?seed=${selectedProduct.productName}`} 
                alt={selectedProduct.productName}
                onError={(e) => { e.target.onerror = null; e.target.src = `https://api.dicebear.com/7.x/shapes/svg?seed=${selectedProduct.productName}`; }}
                className="w-full max-h-[500px] object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Details Section */}
            <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col">
              <div className="mb-2">
                <span className="text-xs font-black tracking-widest uppercase text-brand-secondary bg-brand-secondary/10 px-3 py-1 rounded-full">{selectedProduct.brand}</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-2 leading-tight">{selectedProduct.productName}</h2>
              
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`w-4 h-4 ${s <= 4 ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                  ))}
                </div>
                <span className="text-sm font-bold text-slate-700">4.8</span>
                <span className="text-sm text-slate-400 font-medium">(2,145 reviews)</span>
              </div>

              <div className="mb-8">
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Description</p>
                <p className="text-slate-600 leading-relaxed font-medium">
                  {selectedProduct.description}
                  <br/><br/>
                  Experience premium quality with this top-of-the-line {selectedProduct.category.toLowerCase()}. Designed to deliver exceptional performance and stunning aesthetics, it perfectly fits your modern lifestyle.
                </p>
              </div>

              {/* Dynamic Cross-Branch Stock Logic */}
              {(() => {
                const productInv = globalInventory.filter(inv => inv.product.id === selectedProduct.id);
                const localInv = productInv.find(inv => inv.branch.id === Number(selectedBranch));
                const localStock = localInv ? localInv.quantity : 0;
                
                const otherBranchInv = productInv.find(inv => inv.branch.id !== Number(selectedBranch) && inv.quantity > 0);
                const isCrossBranch = localStock === 0 && otherBranchInv;
                const completelyOut = localStock === 0 && !otherBranchInv;

                return (
                  <div className={`mb-8 p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isCrossBranch ? 'bg-amber-50 border-amber-200' : completelyOut ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-100'}`}>
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Stock Status</p>
                      
                      {completelyOut ? (
                        <p className="text-sm font-black text-rose-500 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                          Out of Stock Worldwide
                        </p>
                      ) : isCrossBranch ? (
                        <div className="flex flex-col">
                           <p className="text-sm font-black text-amber-500 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                            Out of Stock Locally
                           </p>
                           <p className="text-xs font-bold text-amber-700 mt-1">Available in {otherBranchInv.branch.branchName} (Cross-Branch Order)</p>
                        </div>
                      ) : (
                        <p className="text-sm font-black text-emerald-500 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                          In Stock (Ready to Ship)
                        </p>
                      )}
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Delivery</p>
                      <p className="text-sm font-bold text-slate-800">
                        {isCrossBranch ? '3-5 Business Days' : completelyOut ? 'Currently Unavailable' : 'Free by Tomorrow'}
                      </p>
                    </div>
                  </div>
                );
              })()}

              <div className="mt-auto pt-6 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-6">
                  <div>
                    <span className="text-sm font-bold text-slate-400 line-through mb-1 block">M.R.P: ₹{(selectedProduct.price * 1.2).toLocaleString()}</span>
                    <div className="flex items-start gap-2">
                      <span className="text-2xl font-black text-rose-500 mt-1">-20%</span>
                      <p className="text-5xl font-black text-slate-900 tracking-tight">₹{selectedProduct.price.toLocaleString()}</p>
                    </div>
                    <p className="text-xs font-bold text-slate-400 mt-2">Inclusive of all taxes</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  {(() => {
                    const productInv = globalInventory.filter(inv => inv.product.id === selectedProduct.id);
                    const localStock = productInv.find(inv => inv.branch.id === Number(selectedBranch))?.quantity || 0;
                    const otherBranchInv = productInv.find(inv => inv.branch.id !== Number(selectedBranch) && inv.quantity > 0);
                    const completelyOut = localStock === 0 && !otherBranchInv;
                    const isCrossBranch = localStock === 0 && otherBranchInv;

                    return (
                      <>
                        <button 
                          disabled={completelyOut}
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            if (isCrossBranch) {
                              setSelectedBranch(otherBranchInv.branch.id);
                              alert(`Switched your local branch to ${otherBranchInv.branch.branchName} to place this order.`);
                              handleAddToCart(selectedProduct, otherBranchInv.branch.id, otherBranchInv.branch.branchName);
                            } else {
                              handleAddToCart(selectedProduct);
                            }
                            setSelectedProduct(null); 
                          }}
                          className={`flex-1 h-14 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-colors shadow-xl ${completelyOut ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none' : isCrossBranch ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-amber-500/20' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/20'}`}
                        >
                          <ShoppingCart className="w-5 h-5" />
                          {isCrossBranch ? 'Order from ' + otherBranchInv.branch.branchName : completelyOut ? 'Out of Stock' : 'Add to Cart'}
                        </button>
                        <button 
                          disabled={completelyOut}
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            if (isCrossBranch) {
                              setSelectedBranch(otherBranchInv.branch.id);
                              alert(`Switched your local branch to ${otherBranchInv.branch.branchName} to place this order.`);
                              handleBuyNow(selectedProduct, otherBranchInv.branch.id, otherBranchInv.branch.branchName);
                            } else {
                              handleBuyNow(selectedProduct);
                            }
                          }}
                          className={`flex-1 h-14 rounded-2xl text-white font-bold text-lg flex items-center justify-center transition-colors shadow-xl ${completelyOut ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' : 'bg-brand-secondary hover:bg-opacity-90 shadow-brand-secondary/20'}`}
                        >
                          Buy Now
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Chatbot Floating Widget */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end animate-fade-in">
        {chatOpen && (
          <div className="bg-white w-80 md:w-96 rounded-3xl shadow-2xl mb-4 overflow-hidden border border-slate-100 flex flex-col h-[400px] animate-slide-up">
            <div className="bg-slate-900 p-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-secondary flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">GadgetSync AI</h4>
                  <p className="text-[10px] text-slate-400">Online</p>
                </div>
              </div>
              <button onClick={() => setChatOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${msg.isBot ? 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm' : 'bg-brand-primary text-white rounded-tr-sm shadow-md shadow-brand-primary/20'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask me anything..." 
                className="flex-1 bg-slate-50 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all"
              />
              <button type="submit" className="w-10 h-10 rounded-xl bg-brand-secondary text-white flex items-center justify-center hover:bg-opacity-90 transition-all shadow-md">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        <button 
          onClick={() => setChatOpen(!chatOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl transition-transform hover:scale-110 ${chatOpen ? 'bg-slate-800' : 'bg-brand-secondary animate-bounce'}`}
        >
          {chatOpen ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg> : <Bot className="w-7 h-7" />}
        </button>
      </div>

      {/* Cart Sidebar Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[200] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className="bg-white w-full max-w-md h-full flex flex-col relative z-10 shadow-2xl animate-slide-left">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-brand-secondary" />
                Your Cart
                <span className="bg-slate-200 text-slate-700 text-xs px-2 py-0.5 rounded-full ml-2">{cart.length}</span>
              </h2>
              <button onClick={() => setIsCartOpen(false)} className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 hover:text-slate-800 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 bg-slate-50">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                  <ShoppingCart className="w-16 h-16 mb-4 text-slate-400" />
                  <p className="font-bold text-slate-600">Your cart is empty</p>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div key={idx} className="flex gap-4 p-4 border border-slate-100 rounded-2xl bg-white shadow-sm hover:shadow-md transition-shadow">
                    <img src={item.imageUrl ? (item.imageUrl.includes('unsplash') && !item.imageUrl.includes('?') ? `${item.imageUrl}?auto=format&fit=crop&w=200&q=60` : item.imageUrl) : `https://api.dicebear.com/7.x/shapes/svg?seed=${item.productName}`} className="w-20 h-20 object-contain bg-slate-50 rounded-xl p-2" alt={item.productName} />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{item.productName}</h4>
                        <p className="text-[10px] font-bold text-brand-secondary uppercase tracking-widest">{item.brand} {item.orderBranchName ? `• From ${item.orderBranchName}` : ''}</p>
                      </div>
                      <div className="flex justify-between items-end">
                        <p className="font-black text-slate-900">₹{item.price.toLocaleString()}</p>
                        <button onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="text-xs font-bold text-rose-500 hover:bg-rose-50 px-2 py-1 rounded transition-colors">Remove</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {cart.length > 0 && (
              <div className="p-6 border-t border-slate-100 bg-white">
                <div className="flex justify-between items-center mb-4 text-sm font-bold text-slate-600">
                  <span>Subtotal</span>
                  <span className="text-lg font-black text-slate-900">₹{cart.reduce((sum, item) => sum + item.price, 0).toLocaleString()}</span>
                </div>
                <button onClick={handleCheckout} className="w-full h-14 bg-brand-secondary text-white font-bold text-lg rounded-2xl shadow-xl shadow-brand-secondary/20 hover:bg-opacity-90 transition-colors flex items-center justify-center gap-2">
                  Proceed to Checkout <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Trainer Modal */}
      {isAiTrainerOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={() => setIsAiTrainerOpen(false)}></div>
          
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden relative z-10 animate-slide-up flex flex-col min-h-[400px]">
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <BrainCircuit className="w-5 h-5 text-brand-secondary" />
                <h3 className="font-black text-slate-800">AI Personal Shopper</h3>
              </div>
              <button onClick={() => setIsAiTrainerOpen(false)} className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-slate-400 hover:text-slate-800 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 p-8 flex flex-col justify-center relative">
              
              {/* STEP 0: Intro */}
              {aiTrainingStep === 0 && (
                <div className="text-center animate-fade-in">
                  <div className="w-20 h-20 bg-brand-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-10 h-10 text-brand-secondary animate-pulse" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 mb-4">Let AI learn your taste.</h2>
                  <p className="text-slate-500 font-medium mb-8 max-w-md mx-auto">
                    Answer 3 quick preferences and our neural network will curate the perfect digital showroom for you.
                  </p>
                  <button onClick={() => setAiTrainingStep(1)} className="bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all flex items-center gap-2 mx-auto">
                    Start Training <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* STEP 1: Choice 1 */}
              {aiTrainingStep === 1 && (
                <div className="animate-fade-in w-full">
                  <p className="text-center text-sm font-bold text-brand-secondary uppercase tracking-widest mb-6">Question 1 of 3</p>
                  <h2 className="text-2xl font-black text-slate-900 text-center mb-8">What defines your tech style?</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div onClick={() => handleAiChoice('Mobiles', 'Apple')} className="cursor-pointer border-2 border-slate-100 hover:border-brand-secondary bg-slate-50 hover:bg-white rounded-2xl p-6 flex flex-col items-center text-center transition-all group">
                      <Smartphone className="w-12 h-12 text-slate-400 group-hover:text-brand-secondary mb-4 transition-colors" />
                      <h4 className="font-bold text-slate-800">Premium & Sleek</h4>
                      <p className="text-xs text-slate-400 mt-2">Apple, Flagships, High-End</p>
                    </div>
                    <div onClick={() => handleAiChoice('Tablets', 'Samsung')} className="cursor-pointer border-2 border-slate-100 hover:border-brand-secondary bg-slate-50 hover:bg-white rounded-2xl p-6 flex flex-col items-center text-center transition-all group">
                      <Bot className="w-12 h-12 text-slate-400 group-hover:text-brand-secondary mb-4 transition-colors" />
                      <h4 className="font-bold text-slate-800">Versatile & Open</h4>
                      <p className="text-xs text-slate-400 mt-2">Android, Customization, Power</p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Choice 2 */}
              {aiTrainingStep === 2 && (
                <div className="animate-fade-in w-full">
                  <p className="text-center text-sm font-bold text-brand-secondary uppercase tracking-widest mb-6">Question 2 of 3</p>
                  <h2 className="text-2xl font-black text-slate-900 text-center mb-8">How do you work & play?</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div onClick={() => handleAiChoice('Laptops', 'ASUS')} className="cursor-pointer border-2 border-slate-100 hover:border-brand-secondary bg-slate-50 hover:bg-white rounded-2xl p-6 flex flex-col items-center text-center transition-all group">
                      <MonitorSmartphone className="w-12 h-12 text-slate-400 group-hover:text-brand-secondary mb-4 transition-colors" />
                      <h4 className="font-bold text-slate-800">Hardcore Gaming</h4>
                      <p className="text-xs text-slate-400 mt-2">RGB, High Refresh Rate, GPU</p>
                    </div>
                    <div onClick={() => handleAiChoice('Accessories', 'Sony')} className="cursor-pointer border-2 border-slate-100 hover:border-brand-secondary bg-slate-50 hover:bg-white rounded-2xl p-6 flex flex-col items-center text-center transition-all group">
                      <Headphones className="w-12 h-12 text-slate-400 group-hover:text-brand-secondary mb-4 transition-colors" />
                      <h4 className="font-bold text-slate-800">Studio & Audio</h4>
                      <p className="text-xs text-slate-400 mt-2">Headphones, Creators, Music</p>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Training Animation (Terminal) */}
              {aiTrainingStep === 3 && (
                <div className="w-full bg-slate-900 rounded-2xl p-6 font-mono text-xs text-emerald-400 h-64 flex flex-col relative overflow-hidden animate-fade-in">
                  <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
                    <div className="h-full bg-emerald-500 transition-all duration-300" style={{ width: `${trainingProgress}%` }}></div>
                  </div>
                  <div className="flex items-center gap-2 mb-4 text-emerald-500/50">
                    <BrainCircuit className="w-4 h-4 animate-pulse" />
                    <span>GadgetSync AI Engine v2.4 (TensorFlow.js)</span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto space-y-2 flex flex-col justify-end pb-4">
                    {trainingLogs.map((log, i) => (
                      <div key={i} className="animate-slide-up">> {log}</div>
                    ))}
                    {trainingProgress < 100 && (
                      <div className="animate-pulse">> _</div>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-end border-t border-emerald-900/50 pt-3 text-[10px] text-emerald-600">
                    <span>Loss: {lossValue.toFixed(4)}</span>
                    <span>Progress: {trainingProgress}%</span>
                  </div>
                </div>
              )}

              {/* STEP 4: Complete */}
              {aiTrainingStep === 4 && (
                <div className="text-center animate-fade-in">
                  <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 mb-2">Training Complete!</h2>
                  <p className="text-slate-500 font-medium mb-8 max-w-md mx-auto">
                    Your personal AI model is now active. Your dashboard has been completely rearranged to match your precise preferences.
                  </p>
                  <button onClick={() => setIsAiTrainerOpen(false)} className="bg-brand-secondary text-white px-8 py-3.5 rounded-2xl font-bold text-lg shadow-xl shadow-brand-secondary/20 hover:bg-opacity-90 transition-all flex items-center gap-2 mx-auto">
                    View My Showroom <Sparkles className="w-5 h-5" />
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerDashboard;
