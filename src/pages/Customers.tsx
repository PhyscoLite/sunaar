import React, { useState } from 'react';
import { useApp } from '../store';
import { Search, Plus, Phone, LayoutList, ArrowUpDown, MoreVertical } from 'lucide-react';
import { AddCustomerModal } from '../components/AddCustomerModal';

export function Customers() {
  const { customers, orders, setView, setSelectedCustomerId } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCustomerClick = (id: string) => {
    setSelectedCustomerId(id);
    setView('customer-profile');
  };

  const filteredCustomers = customers.filter(c => 
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.mobile.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Customers</h1>
          <p className="text-sm text-zinc-500 mt-1">Manage your customer base</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-sm w-full sm:w-auto"
        >
          <Plus size={16} />
          Add Customer
        </button>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or mobile..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none hover:border-zinc-300 transition-colors text-zinc-900"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 border border-zinc-200 rounded-lg flex items-center gap-2 transition-colors">
              <ArrowUpDown size={16} />
              Sort
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-zinc-50/50 text-zinc-500 font-medium border-b border-zinc-200">
              <tr>
                <th className="px-6 py-4">Customer Name</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4 text-center">Total Orders</th>
                <th className="px-6 py-4 text-right">Outstanding Due</th>
                <th className="px-6 py-4">Last Active</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {filteredCustomers.map(customer => {
                const customerOrders = orders.filter(o => o.customerId === customer.id);
                const outstanding = customerOrders.reduce((acc, o) => acc + o.remainingDue, 0);
                // simplify last active as max created date of orders or customer creation
                const lastOrderDate = customerOrders.length > 0 ? 
                  Math.max(...customerOrders.map(o => new Date(o.createdAt).getTime())) : 
                  new Date(customer.createdAt).getTime();

                return (
                  <tr key={customer.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-medium text-xs">
                          {customer.fullName.charAt(0)}
                        </div>
                        <span className="font-medium text-zinc-900">{customer.fullName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-600">
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-zinc-400" />
                        {customer.mobile}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2 py-1 rounded-md bg-zinc-100 text-zinc-700 font-medium text-xs">
                         {customerOrders.length}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-medium ${outstanding > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        ₹{outstanding.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-500">
                      {new Date(lastOrderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                         onClick={() => handleCustomerClick(customer.id)}
                         className="text-amber-600 hover:text-amber-700 font-medium text-sm px-3 py-1.5 rounded-md hover:bg-amber-50 transition-colors"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <AddCustomerModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
