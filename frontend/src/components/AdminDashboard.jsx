import React, { useState } from 'react';
import Layout from './Layout';
import ProductManagement from './ProductManagement';
import BranchManagement from './BranchManagement';
import InventoryManagement from './InventoryManagement';
import SalesModule from './SalesModule';
import StockTransfer from './StockTransfer';
import AiInsights from './AiInsights';
import AdminOverview from './AdminOverview';
import { 
  LayoutDashboard, 
  Store, 
  Package, 
  ArrowRightLeft,
  ShoppingBag,
  Brain
} from 'lucide-react';


const AdminDashboard = () => {
  const [activeModule, setActiveModule] = useState('overview');

  const modules = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'branches', label: 'Branches', icon: Store },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'sales', label: 'Sales Logs', icon: ShoppingBag },
    { id: 'transfer', label: 'Stock Transfer', icon: ArrowRightLeft },
    { id: 'ai', label: 'AI Intelligence', icon: Brain },
  ];

  const renderContent = () => {
    switch (activeModule) {
      case 'overview':
        return <AdminOverview />;
      case 'products':
        return <ProductManagement />;
      case 'branches':
        return <BranchManagement />;
      case 'inventory':
        return <InventoryManagement />;
      case 'sales':
        return <SalesModule />;
      case 'transfer':
        return <StockTransfer />;
      case 'ai':
        return <AiInsights />;
      default:
        return (
          <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6 border border-slate-100">
              <Package className="w-10 h-10 text-brand-primary" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">{modules.find(m => m.id === activeModule)?.label}</h2>
            <p className="text-sm text-slate-400 max-w-xs">This module is under development and will be available in the next update.</p>
          </div>
        );
    }
  };

  return (
    <Layout 
      role="Admin" 
      modules={modules} 
      activeModule={activeModule} 
      setActiveModule={setActiveModule}
    >
      {renderContent()}
    </Layout>
  );
};

export default AdminDashboard;
