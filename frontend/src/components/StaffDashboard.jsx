import React, { useState } from 'react';
import Layout from './Layout';
import SalesModule from './SalesModule';
import InventoryManagement from './InventoryManagement';
import ProductManagement from './ProductManagement';
import TransferRequests from './TransferRequests';
import { 
  ShoppingBag, 
  Package, 
  ArrowRightLeft, 
  Bell,
  Search,
  Plus,
  Minus,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  History
} from 'lucide-react';

const StaffDashboard = () => {
  const [activeModule, setActiveModule] = useState('inventory');
  const [stockLevel, setStockLevel] = useState(45);

  const modules = [
    { id: 'inventory', label: 'Local Stock', icon: Package },
    { id: 'sales', label: 'New Sale', icon: ShoppingBag },
    { id: 'products', label: 'Manage Products', icon: Package },
    { id: 'requests', label: 'Transfer Requests', icon: ArrowRightLeft },
    { id: 'history', label: 'Sale History', icon: History },
  ];

  const renderContent = () => {
    const staffBranchId = localStorage.getItem('branchId');
    switch (activeModule) {
      case 'sales':
        return <SalesModule staffBranchId={staffBranchId} />;
      case 'inventory':
        return <InventoryManagement staffBranchId={staffBranchId} />;
      case 'products':
        return <ProductManagement />;
      case 'requests':
        return <TransferRequests staffBranchId={staffBranchId} />;
      default:
        return (
          <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-fade-in">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center mb-6 border border-slate-100">
              <TrendingUp className="w-10 h-10 text-brand-secondary" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">{modules.find(m => m.id === activeModule)?.label}</h2>
            <p className="text-sm text-slate-400 max-w-xs">This module is under development. Staff features will be operational soon.</p>
          </div>
        );
    }
  };

  return (
    <Layout 
      role="Staff" 
      modules={modules} 
      activeModule={activeModule} 
      setActiveModule={setActiveModule}
    >
      {renderContent()}
    </Layout>
  );
};

export default StaffDashboard;
