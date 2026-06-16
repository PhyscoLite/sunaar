import React, { useState } from 'react';
import { useApp } from '../store';
import { 
  Users, AlertTriangle, IndianRupee, Phone, Calendar, ArrowUpRight, CheckCircle2, ChevronRight 
} from 'lucide-react';
import { AddPaymentModal } from '../components/AddPaymentModal';

export function Dues() {
  const { customers, orders, payments, setView, setSelectedCustomerId } = useApp();
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentTarget, setPaymentTarget] = useState<{orderId: string, customerId: string, remainingDue: number} | null>(null);

  // Computing totals
  const totalOutstanding = orders.reduce((acc, o) => acc + o.remainingDue, 0);
  
  const customersWithDuesIds = new Set(orders.filter(o => o.remainingDue > 0).map(o => o.customerId));
  const customersWithDuesCount = customersWithDuesIds.size;
  
  const overdueOrders = orders.filter(o => {
    if (o.remainingDue <= 0) return false;
    const dueDate = new Date(o.expectedDeliveryDate).getTime();
    return dueDate < Date.now();
  });
  
  const currentMonthStart = new Date();
  currentMonthStart.setDate(1);
  currentMonthStart.setHours(0,0,0,0);
  
  const collectedThisMonth = payments
    .filter(p => new Date(p.paymentDate) >= currentMonthStart)
    .reduce((acc, p) => acc + p.amount, 0);

  // Customer dues list
  const dueCustomers = Array.from(customersWithDuesIds).map(cid => {
    const cust = customers.find(c => c.id === cid);
    const custOrders = orders.filter(o => o.customerId === cid);
    const custOutstanding = custOrders.reduce((acc, o) => acc + o.remainingDue, 0);
    const custOverdueOrders = custOrders.filter(o => o.remainingDue > 0);
    
    // Find oldest due date
    let oldestDueDate = new Date();
    if (custOverdueOrders.length > 0) {
      oldestDueDate = new Date(Math.min(...custOverdueOrders.map(o => new Date(o.expectedDeliveryDate).getTime())));
    }
    
    const daysDue = Math.floor((Date.now() - oldestDueDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const custPayments = payments.filter(p => custOrders.some(o => o.id === p.orderId));
    custPayments.sort((a,b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
    const lastPayment = custPayments[0];

    return {
      customer: cust,
      outstanding: custOutstanding,
      orderCount: custOrders.length,
      daysDue: daysDue > 0 ? daysDue : 0,
      lastPaymentDate: lastPayment ? lastPayment.paymentDate : null,
      oldestOrderIdWithDue: custOverdueOrders[0]?.id
    };
  }).sort((a, b) => b.outstanding - a.outstanding); // Default sort by Highest Due
  
  // Aging Report
  let due0_30 = 0;
  let due31_60 = 0;
  let due61_90 = 0;
  let due90plus = 0;
  
  orders.filter(o => o.remainingDue > 0).forEach(o => {
      const days = Math.floor((Date.now() - new Date(o.expectedDeliveryDate).getTime()) / (1000 * 60 * 60 * 24));
      if (days > 90) due90plus += o.remainingDue;
      else if (days > 60) due61_90 += o.remainingDue;
      else if (days > 30) due31_60 += o.remainingDue;
      else due0_30 += o.remainingDue; // includes negative day meaning not due yet
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Due Recovery</h1>
        <div className="flex gap-3">
          <select className="border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-700 bg-white shadow-sm">
             <option>Highest Due</option>
             <option>Oldest Due</option>
             <option>Recent Due</option>
          </select>
        </div>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm">
          <div className="text-red-700 mb-2 flex items-center justify-between">
            <span className="font-medium text-sm">Total Outstanding</span>
            <AlertTriangle size={18} />
          </div>
          <p className="text-3xl font-bold text-red-700">₹{totalOutstanding.toLocaleString('en-IN')}</p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
          <div className="text-zinc-500 mb-2 flex items-center justify-between">
            <span className="font-medium text-sm">Customers W/ Dues</span>
            <Users size={18} />
          </div>
          <p className="text-3xl font-bold text-zinc-900">{customersWithDuesCount}</p>
        </div>
        <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
          <div className="text-zinc-500 mb-2 flex items-center justify-between">
            <span className="font-medium text-sm">Overdue Orders</span>
            <Calendar size={18} />
          </div>
          <p className="text-3xl font-bold text-zinc-900">{overdueOrders.length}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 shadow-sm">
          <div className="text-emerald-700 mb-2 flex items-center justify-between">
            <span className="font-medium text-sm">Collected This Month</span>
            <IndianRupee size={18} />
          </div>
          <p className="text-3xl font-bold text-emerald-700">₹{collectedThisMonth.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
         {/* Aging Report Widget */}
         <div className="lg:col-span-1 space-y-6">
            <div className="bg-zinc-900 rounded-xl p-6 shadow-sm text-white">
               <h3 className="font-semibold mb-6 flex items-center gap-2 tracking-tight">Aging Report Risk</h3>
               <div className="space-y-4">
                  <div>
                     <div className="flex justify-between text-sm mb-1 text-zinc-300">
                        <span>0–30 Days</span>
                        <span className="font-medium text-white">₹{due0_30.toLocaleString('en-IN')}</span>
                     </div>
                     <div className="w-full bg-zinc-800 rounded-full h-1.5"><div className="bg-amber-400 h-1.5 rounded-full" style={{width: (due0_30/Math.max(totalOutstanding,1))*100 + "%"}}></div></div>
                  </div>
                  <div>
                     <div className="flex justify-between text-sm mb-1 text-zinc-300">
                        <span>31–60 Days</span>
                        <span className="font-medium text-white">₹{due31_60.toLocaleString('en-IN')}</span>
                     </div>
                     <div className="w-full bg-zinc-800 rounded-full h-1.5"><div className="bg-orange-500 h-1.5 rounded-full" style={{width: (due31_60/Math.max(totalOutstanding,1))*100 + "%"}}></div></div>
                  </div>
                  <div>
                     <div className="flex justify-between text-sm mb-1 text-zinc-300">
                        <span>61–90 Days</span>
                        <span className="font-medium text-white">₹{due61_90.toLocaleString('en-IN')}</span>
                     </div>
                     <div className="w-full bg-zinc-800 rounded-full h-1.5"><div className="bg-red-500 h-1.5 rounded-full" style={{width: (due61_90/Math.max(totalOutstanding,1))*100 + "%"}}></div></div>
                  </div>
                  <div>
                     <div className="flex justify-between text-sm mb-1 text-zinc-300">
                        <span className="font-bold text-red-400">90+ Days</span>
                        <span className="font-medium text-red-400">₹{due90plus.toLocaleString('en-IN')}</span>
                     </div>
                     <div className="w-full bg-zinc-800 rounded-full h-1.5"><div className="bg-red-600 h-1.5 rounded-full" style={{width: (due90plus/Math.max(totalOutstanding,1))*100 + "%"}}></div></div>
                  </div>
               </div>
            </div>
         </div>

         {/* Outstanding Customers Table */}
         <div className="lg:col-span-3 bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
            <div className="p-5 border-b border-zinc-200">
               <h3 className="font-semibold text-zinc-900">Outstanding Accounts</h3>
            </div>
            <div className="overflow-x-auto flex-1 bg-zinc-50/30">
              {dueCustomers.length === 0 ? (
                <div className="py-16 text-center text-zinc-500 flex flex-col items-center">
                  <CheckCircle2 size={48} className="text-emerald-400 mb-4" />
                  <p className="font-medium text-zinc-700">All clear!</p>
                  <p className="text-sm">No customers have outstanding dues.</p>
                </div>
              ) : (
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-medium">
                    <tr>
                      <th className="px-5 py-4">Customer</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4 text-center">Orders</th>
                      <th className="px-5 py-4">Last Payment</th>
                      <th className="px-5 py-4">Days Due</th>
                      <th className="px-5 py-4 text-right">Outstanding</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {dueCustomers.map((d, i) => (
                      <tr key={i} className="hover:bg-red-50/30 transition-colors group">
                        <td className="px-5 py-4">
                           <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-zinc-100 text-xs flex items-center justify-center font-bold text-zinc-600">
                                 {d.customer?.fullName.charAt(0)}
                              </div>
                              <span className="font-medium text-zinc-900 group-hover:text-amber-700 cursor-pointer transition-colors" onClick={() => {
                                 if (d.customer) {
                                    setSelectedCustomerId(d.customer.id);
                                    setView('customer-profile');
                                 }
                              }}>
                                 {d.customer?.fullName}
                              </span>
                           </div>
                        </td>
                        <td className="px-5 py-4 text-zinc-600 font-mono text-xs">{d.customer?.mobile}</td>
                        <td className="px-5 py-4 text-center text-zinc-600">{d.orderCount}</td>
                        <td className="px-5 py-4 text-zinc-500 text-xs">
                           {d.lastPaymentDate ? new Date(d.lastPaymentDate).toLocaleDateString('en-IN', { day:'numeric', month:'short' }) : 'None'}
                        </td>
                        <td className="px-5 py-4">
                           {d.daysDue > 0 ? (
                               <span className={`px-2 py-0.5 rounded text-xs font-semibold ${d.daysDue > 60 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>{d.daysDue} Days</span>
                           ) : (
                               <span className="text-zinc-400 text-xs">Not due yet</span>
                           )}
                        </td>
                        <td className="px-5 py-4 text-right font-bold text-red-600">₹{d.outstanding.toLocaleString('en-IN')}</td>
                        <td className="px-5 py-4 text-right flex items-center justify-end gap-2">
                           <button 
                             onClick={() => {
                                if (d.customer && d.oldestOrderIdWithDue) {
                                   setPaymentTarget({
                                       orderId: d.oldestOrderIdWithDue,
                                       customerId: d.customer.id,
                                       remainingDue: d.outstanding
                                   });
                                   setIsPaymentModalOpen(true);
                                }
                             }}
                             className="text-xs bg-emerald-50 text-emerald-700 font-medium px-2 py-1.5 rounded border border-emerald-200 hover:bg-emerald-100"
                           >
                             Receive
                           </button>
                           <button className="p-1.5 bg-zinc-50 border border-zinc-200 rounded text-zinc-600 hover:text-amber-600 hover:bg-amber-50 hover:border-amber-200 transition-colors" onClick={() => {
                                 if (d.customer) {
                                    setSelectedCustomerId(d.customer.id);
                                    setView('customer-profile'); // Assume ledger is visible there
                                 }
                           }}>
                              <ArrowUpRight size={14} className="opacity-70" />
                           </button>
                           <button className="p-1.5 bg-zinc-50 border border-zinc-200 rounded text-zinc-600 hover:text-green-600 hover:bg-green-50 hover:border-green-200 transition-colors" title="WhatsApp">
                              <Phone size={14} />
                           </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
         </div>
      </div>
      
      <AddPaymentModal 
         isOpen={isPaymentModalOpen} 
         onClose={() => {
            setIsPaymentModalOpen(false);
            setPaymentTarget(null);
         }} 
         orderId={paymentTarget?.orderId || ''} 
         customerId={paymentTarget?.customerId || ''} 
         remainingDue={paymentTarget?.remainingDue || 0}
      />
    </div>
  );
}
