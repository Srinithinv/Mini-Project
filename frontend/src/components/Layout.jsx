import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Store, 
  Package, 
  Users, 
  BarChart3, 
  LogOut, 
  Menu, 
  X,
  Bell,
  Settings,
  RefreshCw,
  ShoppingBag
} from 'lucide-react';

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
      active 
        ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20' 
        : 'text-slate-500 hover:bg-white/50 hover:text-brand-primary'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const Layout = ({ children, role, modules, activeModule, setActiveModule }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside 
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } fixed inset-y-0 left-0 z-50 bg-white/70 backdrop-blur-xl border-r border-slate-200 transition-all duration-300 flex flex-col p-4`}
      >
        <div className="flex items-center justify-between mb-10 px-2">
          {isSidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-slate-800">StockSync</span>
            </div>
          )}
          {!isSidebarOpen && (
            <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center mx-auto">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
          )}
          <button 
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <div className="flex-1 space-y-2">
          {modules.map((module) => (
            <SidebarItem
              key={module.id}
              icon={module.icon}
              label={isSidebarOpen ? module.label : ''}
              active={activeModule === module.id}
              onClick={() => setActiveModule(module.id)}
            />
          ))}
        </div>

        <div className="pt-4 border-t border-slate-100">
          <SidebarItem
            icon={LogOut}
            label={isSidebarOpen ? 'Logout' : ''}
            onClick={handleLogout}
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Header */}
        <header className="h-20 bg-white/50 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <div>
            <h1 className="text-xl font-bold text-slate-800">
              {modules.find(m => m.id === activeModule)?.label || 'Dashboard'}
            </h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{role} Dashboard</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 relative transition-colors"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-400 rounded-full border-2 border-white"></span>
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute top-full right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 p-4 animate-slide-up z-50">
                  <h4 className="font-bold text-slate-800 text-sm mb-3">Recent Notifications</h4>
                  <div className="space-y-3">
                    <div className="flex gap-3 items-start p-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                      <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center shrink-0">
                        <Package className="w-4 h-4 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">Stock Transfer Update</p>
                        <p className="text-[10px] text-slate-400">Please review pending transfer requests.</p>
                      </div>
                    </div>
                    <div className="flex gap-3 items-start p-2 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer">
                      <div className="w-8 h-8 rounded-full bg-brand-primary/10 flex items-center justify-center shrink-0">
                        <BarChart3 className="w-4 h-4 text-brand-primary" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700">AI Intelligence Active</p>
                        <p className="text-[10px] text-slate-400">New pricing suggestions available.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-700 capitalize">{role}</p>
                <p className="text-[10px] text-slate-400">Online</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-pastel-blue border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${role}`} alt="avatar" />
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
