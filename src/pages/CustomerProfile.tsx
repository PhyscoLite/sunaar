import React, { useState } from 'react';
import { useApp } from '../store';
import { 
  ArrowLeft, Phone, MapPin, Calendar, Receipt, 
  CreditCard, Clock, FileText, CheckCircle2, AlertCircle, Plus, Edit, Bell, Image, IndianRupee 
} from 'lucide-react';
import { AddPaymentModal } from '../components/AddPaymentModal';

export function CustomerProfile() {
  const { customers, orders, payments, timeline, selectedCustomerId, setView, setSelectedOrderId } = useApp();
  const [activeTab, setActiveTab] = useState<'orders' | 'ledger' | 'timeline' | 'gallery' | 'notes'>('orders');
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentOrderRef, setPaymentOrderRef] = useState<{orderId: string, customerId: string, remainingDue: number} | null>(null);

  if (!selectedCustomerId) {
    return <div>Customer not found</div>;
  }

  const customer = customers.find(c => c.id === selectedCustomerId);
  if (!customer) return <div>Customer not found</div>;

  const customerOrders = orders.filter(o => o.customerId === selectedCustomerId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const customerPayments = payments.filter(p => p.customerId === selectedCustomerId).sort((a,b) => new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime());
  const customerTimeline = timeline.filter(t => t.customerId === selectedCustomerId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalValue = customerOrders.reduce((acc, o) => acc + o.estimatedAmount, 0);
  const totalOutstanding = customerOrders.reduce((acc, o) => acc + o.remainingDue, 0);
  const totalPaid = totalValue - totalOutstanding;

  const activeOrders = customerOrders.filter(o => !['Ready', 'Delivered', 'Cancelled'].includes(o.status)).length;
  const completedOrders = customerOrders.filter(o => ['Delivered'].includes(o.status)).length;
  const delayedOrders = customerOrders.filter(o => o.status === 'Delayed').length;
  
  // Find last payment date
  const lastPayment = customerPayments[0];

  const handleAddPayment = () => {
     // If there's an active order with due, just pick the first one, otherwise just empty
     const orderWithDue = customerOrders.find(o => o.remainingDue > 0);
     if (orderWithDue) {
        setPaymentOrderRef({ orderId: orderWithDue.id, customerId: customer.id, remainingDue: orderWithDue.remainingDue });
        setIsPaymentModalOpen(true);
     }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <button 
        onClick={() => setView('customers')}
        className="flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Customers
      </button>

      {/* Customer 360 Header Card */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-6">
        <div className="flex flex-col xl:flex-row justify-between gap-6">
          <div className="flex gap-5">
            <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-2xl shrink-0">
              {customer.fullName.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">{customer.fullName}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-600">
                <span className="flex items-center gap-1.5 font-medium text-zinc-800"><Phone size={14} className="text-zinc-400" /> {customer.mobile}</span>
                {customer.city && <span className="flex items-center gap-1.5"><MapPin size={14} className="text-zinc-400" /> {customer.city}</span>}
                <span className="flex items-center gap-1.5"><Calendar size={14} className="text-zinc-400" /> Customer Since {new Date(customer.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 lg:gap-3 shrink-0 items-start">
             <button onClick={() => setView('create-order')} className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
               <Plus size={16} /> New Order
             </button>
             {totalOutstanding > 0 && (
                <button onClick={handleAddPayment} className="bg-amber-100 hover:bg-amber-200 text-amber-800 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                  <IndianRupee size={16} /> Add Payment
                </button>
             )}
             <button className="bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
               <Edit size={16} /> Edit
             </button>
             {totalOutstanding > 0 && (
               <button className="bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors">
                 <Bell size={16} /> Reminder
               </button>
             )}
          </div>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
         <div className="col-span-2 md:col-span-1 bg-white border border-zinc-200 rounded-xl p-4 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Total</p>
            <p className="text-xl font-bold tracking-tight text-zinc-900">{customerOrders.length}</p>
         </div>
         <div className="col-span-2 md:col-span-1 bg-white border border-zinc-200 rounded-xl p-4 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Active</p>
            <p className="text-xl font-bold tracking-tight text-blue-600">{activeOrders}</p>
         </div>
         <div className="col-span-2 md:col-span-1 bg-white border border-zinc-200 rounded-xl p-4 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Delayed</p>
            <p className="text-xl font-bold tracking-tight text-red-600">{delayedOrders}</p>
         </div>
         <div className="col-span-2 md:col-span-1 border border-zinc-200 rounded-xl p-4 shadow-sm" style={{backgroundColor: '#fafafa'}}>
            <p className="text-sm font-medium text-zinc-500 mb-1">Delivered</p>
            <p className="text-xl font-bold tracking-tight text-emerald-600">{completedOrders}</p>
         </div>
         <div className="col-span-2 md:col-span-1 bg-white border border-zinc-200 rounded-xl p-4 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Total Paid</p>
            <p className="text-xl font-bold tracking-tight text-emerald-600">₹{totalPaid.toLocaleString('en-IN')}</p>
         </div>
         <div className={`col-span-2 md:col-span-1 rounded-xl p-4 shadow-sm border ${totalOutstanding > 0 ? 'bg-red-50 border-red-200' : 'bg-emerald-50 border-emerald-200'}`}>
            <p className={`text-sm font-medium mb-1 ${totalOutstanding > 0 ? 'text-red-700' : 'text-emerald-700'}`}>Outstanding</p>
            <p className={`text-xl font-bold tracking-tight ${totalOutstanding > 0 ? 'text-red-600' : 'text-emerald-600'}`}>₹{totalOutstanding.toLocaleString('en-IN')}</p>
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Main Content Area */}
        <div className="flex-1 bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          <div className="border-b border-zinc-200 flex overflow-x-auto">
            <TabButton active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} icon={Receipt} label={`Orders (${customerOrders.length})`} />
            <TabButton active={activeTab === 'ledger'} onClick={() => setActiveTab('ledger')} icon={CreditCard} label="Payment Ledger" />
            <TabButton active={activeTab === 'timeline'} onClick={() => setActiveTab('timeline')} icon={Clock} label="Timeline" />
            <TabButton active={activeTab === 'gallery'} onClick={() => setActiveTab('gallery')} icon={Image} label="Design Gallery" />
            <TabButton active={activeTab === 'notes'} onClick={() => setActiveTab('notes')} icon={FileText} label="Notes" />
          </div>
          
          <div className="flex-1 bg-zinc-50/30">
            {activeTab === 'orders' && (
              <div className="overflow-x-auto">
                {customerOrders.length === 0 ? (
                  <p className="text-zinc-500 text-center py-12">No orders present.</p>
                ) : (
                  <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-medium">
                        <tr>
                          <th className="px-6 py-4">Order ID</th>
                          <th className="px-6 py-4">Product</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Delivery Date</th>
                          <th className="px-6 py-4 text-right">Amount</th>
                          <th className="px-6 py-4 text-right">Due</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {customerOrders.map(order => (
                          <tr 
                            key={order.id} 
                            onClick={() => {
                               setSelectedOrderId(order.id);
                               setView('order-details');
                            }}
                            className="hover:bg-amber-50/50 cursor-pointer transition-colors"
                          >
                            <td className="px-6 py-4 font-semibold text-amber-700">{order.orderNumber}</td>
                            <td className="px-6 py-4 text-zinc-900 font-medium">{order.productType}</td>
                            <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${getStatusColor(order.status)}`}>{order.status}</span></td>
                            <td className="px-6 py-4 text-zinc-600">{new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                            <td className="px-6 py-4 text-right font-medium text-zinc-900">₹{order.estimatedAmount.toLocaleString('en-IN')}</td>
                            <td className="px-6 py-4 text-right font-semibold text-red-600">₹{order.remainingDue.toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'ledger' && (
               <div className="overflow-x-auto">
                 {customerPayments.length === 0 ? (
                   <p className="text-zinc-500 text-center py-12">No payment ledger records.</p>
                 ) : (
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-medium">
                          <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Type</th>
                            <th className="px-6 py-4">Description</th>
                            <th className="px-6 py-4 text-right">Credit Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {customerPayments.map(p => {
                            const order = orders.find(o => o.id === p.orderId);
                            // Simple logic to classify advance vs standard payment based on dates (mock)
                            const isAdvance = order && new Date(p.paymentDate).toDateString() === new Date(order.createdAt).toDateString();
                            return (
                            <tr key={p.id} className="hover:bg-emerald-50/20 transition-colors">
                              <td className="px-6 py-4 text-zinc-600 font-medium">{new Date(p.paymentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric'})}</td>
                              <td className="px-6 py-4">
                                 <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800">
                                   {isAdvance ? 'Advance' : 'Payment'}
                                 </span>
                              </td>
                              <td className="px-6 py-4 text-zinc-600">For {order?.orderNumber || '-'} via {p.paymentMethod}</td>
                              <td className="px-6 py-4 text-right text-emerald-600 font-bold">+ ₹{p.amount.toLocaleString('en-IN')}</td>
                            </tr>
                          )})}
                        </tbody>
                    </table>
                 )}
               </div>
            )}

            {activeTab === 'timeline' && (
              <div className="p-6">
                <div className="space-y-6">
                  {customerTimeline.map((item, i) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-500 mt-2 shadow-[0_0_0_4px_#fdfbd4]"></div>
                        {i !== customerTimeline.length - 1 && <div className="w-px h-full bg-zinc-200 my-1"></div>}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm font-medium text-zinc-900">{item.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-zinc-500 font-medium">{new Date(item.date).toLocaleDateString('en-IN', {
                              day: 'numeric', month: 'short'
                          })}</span>
                          <span className="text-xs text-zinc-400">•</span>
                          <span className="text-xs text-zinc-500">Auto-generated by {item.actionBy}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'gallery' && (
               <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Mock empty state for now */}
                  <div className="col-span-full py-12 text-center text-zinc-500">
                     <Image size={32} className="mx-auto mb-3 text-zinc-300" />
                     <p>All design reference images and customer uploads will appear here.</p>
                  </div>
               </div>
            )}

            {activeTab === 'notes' && (
              <div className="p-6">
                 <div className="bg-amber-50 border border-amber-200 text-sm text-zinc-800 rounded-lg p-5">
                   {customer.notes ? (
                       <div className="whitespace-pre-line">{customer.notes}</div>
                   ) : (
                       <p className="text-zinc-600 italic">No notes added.</p>
                   )}
                 </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="w-full lg:w-80 space-y-6 shrink-0">
          
          {totalOutstanding > 0 && (
             <div className="bg-red-50 border border-red-200 text-red-900 rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4 text-red-700">
                  <AlertCircle size={20} />
                  <h3 className="font-semibold tracking-tight">Outstanding Due</h3>
                </div>
                <p className="text-3xl font-bold tracking-tight mb-4">₹{totalOutstanding.toLocaleString('en-IN')}</p>
                
                <div className="space-y-2 text-sm text-red-800 mb-6">
                   <div className="flex justify-between border-b border-red-100 pb-2">
                      <span className="font-medium">Last Payment:</span>
                      <span>{lastPayment ? new Date(lastPayment.paymentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'None'}</span>
                   </div>
                   <div className="flex justify-between">
                      <span className="font-medium">Days Outstanding:</span>
                      <span>
                         {lastPayment ? Math.floor((Date.now() - new Date(lastPayment.paymentDate).getTime()) / (1000 * 60 * 60 * 24)) : 'N/A'} Days
                      </span>
                   </div>
                </div>

                <button className="w-full bg-white hover:bg-red-50 border border-red-200 text-red-700 font-medium py-2 rounded-lg text-sm transition-colors text-center shadow-sm">
                   Send WhatsApp Reminder
                </button>
             </div>
          )}

          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm p-5">
             <h3 className="font-semibold text-zinc-900 mb-4">Activity Log</h3>
             <div className="space-y-4">
                 {customerTimeline.slice(0,4).map(item => (
                    <div key={item.id} className="text-sm">
                       <p className="text-zinc-800"><span className="font-medium">{item.actionBy}</span> {item.description.toLowerCase()}</p>
                       <p className="text-xs text-zinc-500 mt-0.5">{new Date(item.date).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</p>
                    </div>
                 ))}
             </div>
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

function TabButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`
        flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
        ${active 
          ? 'border-amber-500 text-amber-900 bg-white' 
          : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'
        }
      `}
    >
      <Icon size={16} className={active ? 'text-amber-600' : 'text-zinc-400'} />
      {label}
    </button>
  );
}

function getStatusColor(status: string) {
  switch(status) {
    case 'New':
    case 'Confirmed': return 'bg-blue-50 text-blue-700 border border-blue-200';
    case 'In Production':
    case 'With Karigar': return 'bg-purple-50 text-purple-700 border border-purple-200';
    case 'Ready': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Delayed': return 'bg-red-50 text-red-700 border border-red-200';
    case 'Delivered': return 'bg-zinc-100 text-zinc-700 border border-zinc-200';
    default: return 'bg-zinc-50 text-zinc-600 border border-zinc-200';
  }
}

