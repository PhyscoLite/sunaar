import React, { useState } from 'react';
import { useApp } from '../store';
import { Search, Plus, Filter, AlertTriangle, CheckCircle, Package, Truck, Eye, Wallet, IndianRupee } from 'lucide-react';
import { AddPaymentModal } from '../components/AddPaymentModal';

export function Orders() {
  const { orders, customers, setView, setSelectedCustomerId, updateOrderStatus } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentOrderRef, setPaymentOrderRef] = useState<{orderId: string, customerId: string, remainingDue: number} | null>(null);

  const filteredOrders = orders.filter(o => 
    o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customers.find(c => c.id === o.customerId)?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customers.find(c => c.id === o.customerId)?.mobile.includes(searchTerm)
  );

  const totalOrders = orders.length;
  const pendingOrders = orders.filter(o => !['Ready', 'Delivered', 'Cancelled'].includes(o.status)).length;
  const delayedOrdersList = orders.filter(o => o.status === 'Delayed');
  const delayedOrders = delayedOrdersList.length;
  const totalOutstanding = orders.reduce((acc, o) => acc + o.remainingDue, 0);

  // Calculate customer dues for outstanding side panel
  const customerDues = customers.map(c => {
     const due = orders.filter(o => o.customerId === c.id).reduce((acc, o) => acc + o.remainingDue, 0);
     return { ...c, due };
  }).filter(c => c.due > 0).sort((a,b) => b.due - a.due).slice(0, 5);

  const handleCustomerClick = (e: React.MouseEvent, customerId: string) => {
    e.stopPropagation();
    setSelectedCustomerId(customerId);
    setView('customer-profile');
  };

  const handleAddPayment = (e: React.MouseEvent, order: any, customerId: string) => {
    e.stopPropagation();
    setPaymentOrderRef({
      orderId: order.id,
      customerId,
      remainingDue: order.remainingDue
    });
    setIsPaymentModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Orders</h1>
          <p className="text-sm text-zinc-500 mt-1">Track and manage all customer orders</p>
        </div>
        <button 
          onClick={() => setView('create-order')}
          className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors shadow-sm w-full sm:w-auto shrink-0"
        >
          <Plus size={16} />
          New Order
        </button>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-sm">
           <p className="text-sm font-medium text-zinc-500 mb-1">Total Orders</p>
           <p className="text-2xl font-bold tracking-tight text-zinc-900">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-sm">
           <p className="text-sm font-medium text-zinc-500 mb-1">Pending Orders</p>
           <p className="text-2xl font-bold tracking-tight text-zinc-900">{pendingOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-sm">
           <p className="text-sm font-medium text-zinc-500 mb-1">Delayed Orders</p>
           <p className="text-2xl font-bold tracking-tight text-red-600">{delayedOrders}</p>
        </div>
        <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-sm bg-gradient-to-br from-amber-50 to-white hidden sm:block">
           <p className="text-sm font-medium text-amber-700 mb-1">Outstanding Due</p>
           <p className="text-2xl font-bold tracking-tight text-amber-700">₹{totalOutstanding.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Delayed Orders Red Zone */}
      {delayedOrdersList.length > 0 && (
         <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start sm:items-center gap-4">
            <div className="text-red-500 p-2 bg-red-100 rounded-full shrink-0">
               <AlertTriangle size={20} />
            </div>
            <div className="flex-1">
               <h3 className="font-semibold text-red-800 text-sm">⚠️ {delayedOrdersList.length} Orders Delayed</h3>
               <p className="text-red-700 text-xs mt-1">
                 Order items {delayedOrdersList.map(o => o.orderNumber).join(', ')} have passed their expected delivery dates.
               </p>
            </div>
         </div>
      )}

      {/* Main Layout: Table and Sidebar */}
      <div className="flex flex-col xl:flex-row gap-6">
        
        {/* Main Orders Table */}
        <div className="flex-1 bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col min-h-0">
          <div className="p-4 border-b border-zinc-200 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-50/50">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input 
                type="text" 
                placeholder="Search mobile, order #, or name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none hover:border-zinc-300 transition-colors text-zinc-900"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button className="text-sm font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 bg-white border border-zinc-200 rounded-lg flex items-center gap-2 transition-colors">
                <Filter size={16} />
                Filter Activity
              </button>
            </div>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-sm whitespace-nowrap min-w-[800px]">
              <thead className="bg-zinc-50/80 text-zinc-500 font-medium border-b border-zinc-200 sticky top-0 z-10">
                <tr>
                  <th className="px-5 py-3.5">Order Info</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5 w-40">Amount Summary</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Quick Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredOrders.map(order => {
                  const customer = customers.find(c => c.id === order.customerId);
                  const paid = order.estimatedAmount - order.remainingDue;
                  const percentPaid = order.estimatedAmount > 0 ? (paid / order.estimatedAmount) * 100 : 0;
                  
                  return (
                    <tr 
                      key={order.id} 
                      onClick={() => {
                         setSelectedOrderId(order.id);
                         setView('order-details');
                      }}
                      className="hover:bg-amber-50/30 transition-colors cursor-pointer group"
                    >
                      <td className="px-5 py-4 align-top">
                        <div className="font-semibold text-amber-700">{order.orderNumber}</div>
                        <div className="text-zinc-600 font-medium mt-1">{order.productType}</div>
                        <div className="text-xs text-zinc-400 mt-1">Due {new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        {customer ? (
                           <>
                             <div 
                                onClick={(e) => handleCustomerClick(e, customer.id)}
                                className="font-semibold text-zinc-900 hover:text-amber-600 cursor-pointer inline-block transition-colors"
                             >
                               {customer.fullName}
                             </div>
                             <div className="text-xs text-zinc-500 mt-1">{customer.mobile}</div>
                           </>
                        ) : '-'}
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className="flex flex-col gap-1 w-full max-w-[140px]">
                           <div className="flex justify-between text-xs">
                             <span className="text-zinc-500">Total:</span>
                             <span className="font-semibold text-zinc-900">₹{order.estimatedAmount.toLocaleString('en-IN')}</span>
                           </div>
                           <div className="flex justify-between text-xs">
                             <span className="text-zinc-500">Paid:</span>
                             <span className="text-emerald-600 font-medium">₹{paid.toLocaleString('en-IN')}</span>
                           </div>
                           <div className="flex justify-between text-xs border-t border-zinc-100 pt-1 mt-0.5">
                             <span className="text-zinc-500">Due:</span>
                             <span className={`font-semibold ${order.remainingDue > 0 ? 'text-red-600' : 'text-zinc-400'}`}>₹{order.remainingDue.toLocaleString('en-IN')}</span>
                           </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <div className={`mt-1 flex items-center gap-1.5 text-xs font-semibold ${getPriorityClasses(order.priority)}`}>
                            {getPriorityIcon(order.priority)}
                            {order.priority || 'Normal'}
                        </div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-semibold mt-1 inline-block ${getStatusBadgeClasses(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-top text-right">
                         <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {order.remainingDue > 0 && customer && (
                               <button 
                                 onClick={(e) => handleAddPayment(e, order, customer.id)}
                                 className="p-1.5 text-zinc-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors tooltip"
                                 title="Add Payment"
                               >
                                  <Wallet size={16} />
                               </button>
                            )}
                            {order.status !== 'Ready' && order.status !== 'Delivered' && order.status !== 'Delayed' && (
                               <button 
                                 onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'Ready'); }}
                                 className="p-1.5 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors tooltip"
                                 title="Mark Ready"
                               >
                                  <CheckCircle size={16} />
                               </button>
                            )}
                            {order.status === 'Ready' && (
                               <button 
                                 onClick={(e) => { e.stopPropagation(); updateOrderStatus(order.id, 'Delivered'); }}
                                 className="p-1.5 text-zinc-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors tooltip"
                                 title="Deliver"
                               >
                                  <Truck size={16} />
                               </button>
                            )}
                            <button 
                               className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors tooltip"
                               title="View Details"
                            >
                               <Eye size={16} />
                            </button>
                         </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar: Important Outstanding */}
        <div className="w-full xl:w-80 shrink-0">
           <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5 sticky top-6">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-zinc-100">
                 <IndianRupee size={18} className="text-amber-600" />
                 <h3 className="font-semibold text-zinc-900 tracking-tight">Largest Active Dues</h3>
              </div>
              <div className="space-y-4">
                 {customerDues.length === 0 ? (
                    <p className="text-sm text-zinc-500 text-center py-4">No outstanding dues.</p>
                 ) : (
                    customerDues.map((c, i) => (
                       <div key={c.id} className="flex justify-between items-center group cursor-pointer" onClick={(e) => handleCustomerClick(e, c.id)}>
                          <div className="flex items-center gap-3">
                             <div className="w-8 h-8 bg-amber-50 rounded-full font-semibold text-amber-700 text-xs flex items-center justify-center">
                                {i + 1}
                             </div>
                             <div>
                                <p className="font-medium text-sm text-zinc-900 group-hover:text-amber-600 transition-colors">{c.fullName}</p>
                                <p className="text-xs text-zinc-500">{c.mobile.slice(0,5)} {c.mobile.slice(5)}</p>
                             </div>
                          </div>
                          <span className="font-bold text-sm text-red-600">₹{c.due.toLocaleString('en-IN')}</span>
                       </div>
                    ))
                 )}
              </div>
              {customerDues.length > 0 && (
                 <button 
                    onClick={() => setView('customers')}
                    className="w-full mt-6 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 text-sm font-medium py-2 rounded-lg transition-colors border border-zinc-200"
                 >
                    View All Customers
                 </button>
              )}
           </div>
        </div>
      </div>

      <AddPaymentModal 
         isOpen={isPaymentModalOpen} 
         onClose={() => {
            setIsPaymentModalOpen(false);
            setPaymentOrderRef(null);
         }} 
         orderId={paymentOrderRef?.orderId || ''} 
         customerId={paymentOrderRef?.customerId || ''} 
         remainingDue={paymentOrderRef?.remainingDue || 0}
      />
    </div>
  );
}

function getStatusBadgeClasses(status: string) {
    switch(status) {
      case 'New':
      case 'Confirmed': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'In Production': return 'bg-purple-50 text-purple-700 border border-purple-200';
      case 'With Karigar': return 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200';
      case 'Ready': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Delayed': return 'bg-red-50 text-red-700 border border-red-200';
      case 'Delivered': return 'bg-zinc-100 text-zinc-700 border border-zinc-200';
      case 'Cancelled': return 'bg-zinc-100 text-zinc-500 border border-zinc-200 line-through';
      default: return 'bg-zinc-50 text-zinc-600 border border-zinc-200';
    }
}

function getPriorityClasses(priority?: string) {
  switch(priority) {
    case 'Wedding': return 'text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full border border-pink-100';
    case 'Urgent': return 'text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100';
    default: return 'text-zinc-500 bg-zinc-50 px-2 py-0.5 rounded-full border border-zinc-200';
  }
}

function getPriorityIcon(priority?: string) {
  switch(priority) {
    case 'Wedding': return '🔥';
    case 'Urgent': return '⚠️';
    default: return '●';
  }
}

