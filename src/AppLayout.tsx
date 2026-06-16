import { useApp } from './store';
import { 
  Users, 
  ShoppingBag, 
  LayoutDashboard, 
  Bell, 
  Search, 
  Menu,
  Plus,
  Wallet,
  Factory
} from 'lucide-react';
import React, { useState } from 'react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { view, setView, customers, setSelectedCustomerId } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'dues', label: 'Dues & Recovery', icon: Wallet },
    { id: 'karigars', label: 'Karigars', icon: Factory },
  ] as const;

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-zinc-200 p-4 flex items-center justify-between">
        <div className="font-semibold text-xl text-zinc-900 tracking-tight flex items-center gap-2">
            <span className="bg-amber-100 text-amber-700 p-1.5 rounded-md">
                <ShoppingBag size={20} />
            </span>
            Swarn
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-zinc-600">
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        ${isMobileMenuOpen ? 'block' : 'hidden'} 
        md:block w-full md:w-64 bg-white border-r border-zinc-200 flex-shrink-0 flex flex-col
      `}>
        <div className="hidden md:flex p-6 items-center gap-3 font-semibold text-xl text-zinc-900 tracking-tight border-b border-zinc-100">
          <span className="bg-amber-100 text-amber-700 p-2 rounded-lg">
             <ShoppingBag size={24} />
          </span>
          Swarn SaaS
        </div>
        
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = view === item.id || 
                             (item.id === 'customers' && view === 'customer-profile') || 
                             (item.id === 'orders' && (view === 'create-order' || view === 'order-details'));
            return (
              <button
                key={item.id}
                onClick={() => {
                    setView(item.id);
                    setIsMobileMenuOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                  ${isActive 
                    ? 'bg-zinc-100 text-zinc-900' 
                    : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
                  }
                `}
              >
                <Icon size={20} className={isActive ? 'text-amber-600' : 'text-zinc-400'} />
                {item.label}
              </button>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center text-sm font-medium text-zinc-600">
              OW
            </div>
            <div className="flex flex-col text-left">
              <span className="text-sm font-medium text-zinc-900">Owner User</span>
              <span className="text-xs text-zinc-500">Admin Role</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-zinc-200 px-8 py-4 flex items-center justify-between shrink-0">
          <div className="flex-1 flex items-center">
            <div className="relative w-full max-w-md hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input 
                type="text" 
                placeholder="Search customers by mobile or name (Press Enter)..." 
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const search = e.currentTarget.value.trim().toLowerCase();
                    if (!search) return;
                    
                    const match = customers.find(c => c.mobile.includes(search) || c.fullName.toLowerCase().includes(search));
                    if (match) {
                      setSelectedCustomerId(match.id);
                      setView('customer-profile');
                      e.currentTarget.value = ''; // clear input
                    } else {
                      // fallback to customers list with search
                      setView('customers');
                    }
                  }
                }}
                className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-transparent rounded-lg text-sm focus:bg-white focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all text-zinc-900"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-zinc-500 hover:bg-zinc-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <button 
              onClick={() => setView('create-order')}
              className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">New Order</span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
             {children}
          </div>
        </main>
      </div>
    </div>
  );
}
