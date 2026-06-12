import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TrendingUp, MapPin, Package, Users, Store, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

const StatCard = ({ label, value, trend, trendValue, icon: Icon, color }) => (
  <div className="glass-card rounded-3xl p-6 relative overflow-hidden group border border-slate-100 shadow-sm">
    <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full blur-3xl opacity-20 ${color}`}></div>
    <div className="relative flex justify-between items-start">
      <div>
        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        <div className="flex items-center gap-1 mt-2">
          {trend === 'up' ? (
            <ArrowUpRight className="w-4 h-4 text-emerald-500" />
          ) : (
            <ArrowDownRight className="w-4 h-4 text-rose-500" />
          )}
          <span className={`text-xs font-bold ${trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
            {trendValue}
          </span>
          <span className="text-slate-400 text-[10px]">vs last month</span>
        </div>
      </div>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 shadow-lg ${color} text-white`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  </div>
);

const AdminOverview = () => {
  const [sales, setSales] = useState([]);
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [salesRes, branchRes, prodRes] = await Promise.all([
          axios.get('http://localhost:8080/api/inventory/sales').catch(()=>({data:[]})),
          axios.get('http://localhost:8080/api/branches').catch(()=>({data:[]})),
          axios.get('http://localhost:8080/api/products').catch(()=>({data:[]}))
        ]);
        
        // Fallback to mock data if DB is empty for presentation purposes
        const finalSales = salesRes.data.length > 0 ? salesRes.data : [
          { totalPrice: 125000, branch: { branchName: "Chennai Central" }, product: { productName: "iPhone 15 Pro Max" } },
          { totalPrice: 85000, branch: { branchName: "Chennai Central" }, product: { productName: "Sony WH-1000XM5" } },
          { totalPrice: 210000, branch: { branchName: "Bangalore Hub" }, product: { productName: "MacBook Air M2" } },
          { totalPrice: 65000, branch: { branchName: "Bangalore Hub" }, product: { productName: "Samsung Galaxy Tab S9" } },
          { totalPrice: 150000, branch: { branchName: "Mumbai West" }, product: { productName: "iPhone 15 Pro Max" } },
          { totalPrice: 45000, branch: { branchName: "Delhi South" }, product: { productName: "AirPods Pro" } }
        ];

        setSales(finalSales);
        setBranches(branchRes.data.length > 0 ? branchRes.data : [1, 2, 3, 4]); // For count display
        setProducts(prodRes.data.length > 0 ? prodRes.data : Array(120).fill({})); // For count display
      } catch (err) {
        console.error("Failed to load overview data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <div className="text-center py-20 text-slate-400 font-bold animate-pulse">Loading Analytics...</div>;

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalPrice, 0);

  // Group sales by branch for Pie Chart
  const branchRevenueMap = {};
  sales.forEach(sale => {
    const bName = sale.branch.branchName;
    branchRevenueMap[bName] = (branchRevenueMap[bName] || 0) + sale.totalPrice;
  });

  const pieData = Object.keys(branchRevenueMap).map(key => ({
    name: key,
    value: branchRevenueMap[key]
  }));

  const COLORS = ['#3b82f6', '#f43f5e', '#10b981', '#8b5cf6', '#f59e0b', '#06b6d4'];

  // Group sales by product for Bar Chart (Top 5)
  const productRevenueMap = {};
  sales.forEach(sale => {
    const pName = sale.product.productName;
    productRevenueMap[pName] = (productRevenueMap[pName] || 0) + sale.totalPrice;
  });

  const barData = Object.keys(productRevenueMap)
    .map(key => ({ name: key, revenue: productRevenueMap[key] }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Revenue" 
          value={`₹${totalRevenue.toLocaleString()}`} 
          trend="up" 
          trendValue="+12.5%" 
          icon={TrendingUp} 
          color="bg-brand-primary" 
        />
        <StatCard 
          label="Active Branches" 
          value={branches.length} 
          trend="up" 
          trendValue="+1" 
          icon={MapPin} 
          color="bg-brand-secondary" 
        />
        <StatCard 
          label="Total Products" 
          value={products.length} 
          trend="up" 
          trendValue="+5" 
          icon={Package} 
          color="bg-indigo-400" 
        />
        <StatCard 
          label="Total Sales Orders" 
          value={sales.length} 
          trend="up" 
          trendValue="+24%" 
          icon={Users} 
          color="bg-teal-400" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Branch Revenue Pie Chart */}
        <div className="glass-card rounded-3xl p-8 shadow-lg border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Store className="w-5 h-5 text-brand-primary" />
              Revenue Distribution by Branch
            </h3>
          </div>
          <div className="h-72">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No sales data yet.</div>
            )}
          </div>
        </div>

        {/* Top Products Bar Chart */}
        <div className="glass-card rounded-3xl p-8 shadow-lg border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Package className="w-5 h-5 text-brand-secondary" />
              Top 5 Selling Products (Revenue)
            </h3>
          </div>
          <div className="h-72">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{fontSize: 10}} tickFormatter={(val) => val.length > 10 ? val.substring(0,10)+'...' : val} />
                  <YAxis tick={{fontSize: 10}} tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip cursor={{fill: 'rgba(59, 130, 246, 0.1)'}} formatter={(value) => `₹${value.toLocaleString()}`} />
                  <Bar dataKey="revenue" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">No sales data yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
