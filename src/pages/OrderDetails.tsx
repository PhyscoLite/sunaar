import React, { useState } from 'react';
import { useApp } from '../store';
import { 
  ArrowLeft, Calendar, Package, IndianRupee, Image, User, Clock, CheckCircle2, Factory, History, Tag, FileText, ChevronRight
} from 'lucide-react';
import { AddPaymentModal } from '../components/AddPaymentModal';
import { AssignKarigarModal } from '../components/AssignKarigarModal';

export function OrderDetails() {
  const { orders, customers, timeline, setView, selectedOrderId, updateOrderStatus, karigarJobs, karigars } = useApp();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  if (!selectedOrderId) {
    return <div>Order not found</div>;
  }

  const order = orders.find(o => o.id === selectedOrderId);
  if (!order) return <div>Order not found</div>;

  const customer = customers.find(c => c.id === order.customerId);
  const orderTimeline = timeline.filter(t => t.orderId === order.id).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const paidAmount = order.estimatedAmount - order.remainingDue;
  const progressPercent = paidAmount > 0 ? (paidAmount / order.estimatedAmount) * 100 : 0;

  const steps = [
    { label: 'New', value: 'New' },
    { label: 'Confirmed', value: 'Confirmed' },
    { label: 'In Production', value: 'In Production' },
    { label: 'Ready', value: 'Ready' },
    { label: 'Delivered', value: 'Delivered' }
  ];

  const currentStepIndex = steps.findIndex(s => s.value === order.status);
  
  // Handling edge cases like Delayed or With Karigar for the visual timeline map
  const visualStepIndex = order.status === 'Delayed' ? 2 : (order.status === 'With Karigar' ? 2 : currentStepIndex);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => setView('orders')}
          className="p-2 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors text-zinc-600"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight flex items-center gap-3">
             {order.orderNumber}
             <span className={`text-xs px-2.5 py-1 rounded-md font-semibold ${getStatusBadgeClasses(order.status)}`}>{order.status}</span>
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric'})}</p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         
         {/* Left Column - Main Details */}
         <div className="lg:col-span-2 space-y-6">
            
            {/* Status Tracker */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
               <h3 className="font-semibold text-zinc-900 mb-6 flex items-center gap-2"><Package size={18} className="text-amber-600" /> Order Progress</h3>
               <div className="relative">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-zinc-100 rounded-full"></div>
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-amber-500 rounded-full transition-all duration-500" style={{ width: `${Math.max(0, visualStepIndex) * 25}%` }}></div>
                  <div className="relative flex justify-between">
                     {steps.map((step, i) => (
                        <div key={step.value} className="flex flex-col items-center">
                           <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors z-10 ${
                             i <= visualStepIndex ? 'bg-amber-500 border-amber-500 text-white' : 'bg-white border-zinc-200 text-transparent'
                           }`}>
                              {i < visualStepIndex ? <CheckCircle2 size={14} /> : (i === visualStepIndex ? <div className="w-2 h-2 bg-white rounded-full"></div> : null)}
                           </div>
                           <p className={`text-xs mt-2 font-medium ${i <= visualStepIndex ? 'text-zinc-900' : 'text-zinc-400'}`}>{step.label}</p>
                        </div>
                     ))}
                  </div>
               </div>
               {/* Quick Action to next state if not delivered */}
               {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                  <div className="mt-8 pt-4 border-t border-zinc-100 flex gap-3">
                     <button onClick={() => updateOrderStatus(order.id, 'With Karigar')} className="bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 text-zinc-700 font-medium px-4 py-2 rounded-lg text-sm transition-colors text-center shadow-sm">Assign to Karigar</button>
                     <button onClick={() => updateOrderStatus(order.id, 'Ready')} className="bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700 font-medium px-4 py-2 rounded-lg text-sm transition-colors text-center shadow-sm">Mark Ready</button>
                     <button onClick={() => updateOrderStatus(order.id, 'Delivered')} className="bg-zinc-900 border border-zinc-900 hover:bg-zinc-800 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors text-center shadow-sm ml-auto">Finish Order</button>
                  </div>
               )}
            </div>

            {/* Product Workspace */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
               <h3 className="font-semibold text-zinc-900 mb-4 flex items-center gap-2"><Tag size={18} className="text-amber-600" /> Product Details</h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-xl">
                     <span className="text-xs text-zinc-500 block mb-1">Product</span>
                     <span className="font-semibold text-zinc-900">{order.productType}</span>
                  </div>
                  <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-xl">
                     <span className="text-xs text-zinc-500 block mb-1">Metal & Purity</span>
                     <span className="font-semibold text-zinc-900">{order.metalType} {order.goldPurity && `(${order.goldPurity})`}</span>
                  </div>
                  <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-xl">
                     <span className="text-xs text-zinc-500 block mb-1">Exp. Weight</span>
                     <span className="font-semibold text-zinc-900">{order.expectedWeight}g</span>
                  </div>
                  <div className="bg-zinc-50 border border-zinc-100 p-4 rounded-xl">
                     <span className="text-xs text-zinc-500 block mb-1">Delivery Info</span>
                     <span className="font-semibold text-amber-700 flex items-center gap-1"><Calendar size={14} /> {new Date(order.expectedDeliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  </div>
               </div>

               <h4 className="text-sm font-semibold text-zinc-700 mb-3 border-t border-zinc-100 pt-6">Design Gallery & References</h4>
               <div className="flex gap-4">
                  <div className="w-24 h-24 border-2 border-dashed border-zinc-200 rounded-xl flex items-center justify-center text-zinc-400 hover:border-amber-400 hover:text-amber-600 transition-colors cursor-pointer bg-zinc-50">
                     <div className="flex flex-col items-center">
                        <Image size={24} />
                        <span className="text-xs mt-1 font-medium">Add Photo</span>
                     </div>
                  </div>
                  {/* Empty state mock images */}
               </div>
            </div>

            {/* Timeline */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
               <h3 className="font-semibold text-zinc-900 mb-6 flex items-center gap-2"><History size={18} className="text-amber-600" /> Activity Timeline</h3>
               <div className="space-y-6">
                 {orderTimeline.map((item, i) => (
                   <div key={item.id} className="flex gap-4">
                     <div className="flex flex-col items-center">
                       <div className="w-2.5 h-2.5 rounded-full bg-zinc-800 mt-1.5 shadow-[0_0_0_4px_white,0_0_0_6px_#f4f4f5]"></div>
                       {i !== orderTimeline.length - 1 && <div className="w-px h-full bg-zinc-200 my-1"></div>}
                     </div>
                     <div className="pb-4">
                       <p className="text-sm font-medium text-zinc-900">{item.description}</p>
                       <div className="flex items-center gap-2 mt-1">
                         <span className="text-xs text-zinc-500">{new Date(item.date).toLocaleString('en-IN', {
                             day: 'numeric', month: 'short', hour:'2-digit', minute:'2-digit'
                         })}</span>
                         <span className="text-xs text-zinc-400">•</span>
                         <span className="text-xs text-zinc-500">by {item.actionBy}</span>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>

         </div>

         {/* Right Column - Sidebars */}
         <div className="space-y-6">
            
            {/* Customer Widget */}
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm hover:border-amber-200 transition-colors group cursor-pointer" onClick={() => { setView('customer-profile'); }}>
               {customer ? (
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 bg-amber-50 text-amber-700 rounded-full flex items-center justify-center font-bold text-lg border border-amber-100 group-hover:bg-amber-100 transition-colors">
                        {customer.fullName.charAt(0)}
                     </div>
                     <div className="flex-1">
                        <h3 className="font-semibold text-zinc-900">{customer.fullName}</h3>
                        <p className="text-sm text-zinc-500">{customer.mobile}</p>
                     </div>
                     <ChevronRight size={18} className="text-zinc-400 group-hover:text-amber-600" />
                  </div>
               ) : (
                  <p className="text-sm text-zinc-500">No customer attached.</p>
               )}
            </div>

            {/* Payment Summary */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
               <h3 className="font-semibold text-zinc-900 mb-4 flex items-center gap-2"><IndianRupee size={18} className="text-amber-600" /> Financials</h3>
               
               <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-zinc-500">Estimated Total</span>
                     <span className="font-medium text-zinc-900">₹{order.estimatedAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="px-1">
                     <div className="h-2 w-full bg-red-100 rounded-full overflow-hidden flex">
                        <div className="h-full bg-emerald-500 transition-all duration-500" style={{width: `${progressPercent}%`}}></div>
                     </div>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                     <span className="text-zinc-500">Paid to date</span>
                     <span className="font-semibold text-emerald-600">+ ₹{paidAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="h-px bg-zinc-100 w-full"></div>
                  <div className="flex justify-between items-center pt-2">
                     <span className="font-medium text-red-800">Remaining Due</span>
                     <span className="text-xl font-bold tracking-tight text-red-600">₹{order.remainingDue.toLocaleString('en-IN')}</span>
                  </div>
               </div>

               {order.remainingDue > 0 && (
                  <button 
                     onClick={() => setIsPaymentModalOpen(true)}
                     className="w-full mt-6 bg-amber-100 hover:bg-amber-200 border border-amber-200 text-amber-800 font-medium py-2.5 rounded-lg text-sm transition-colors text-center shadow-sm"
                  >
                     Log Payment
                  </button>
               )}
            </div>

            {/* Operations Setup */}
            <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm">
               <h3 className="font-semibold text-zinc-900 mb-4 flex items-center gap-2"><Factory size={18} className="text-amber-600" /> Operations</h3>
               {karigarJobs.some(j => j.orderId === order.id && j.status !== 'Returned' && j.status !== 'Completed') ? (() => {
                  const job = karigarJobs.find(j => j.orderId === order.id && j.status !== 'Returned' && j.status !== 'Completed');
                  const assignedKarigar = karigars.find(k => k.id === job?.karigarId);
                  return (
                     <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                           <div>
                              <p className="text-xs text-amber-700 font-semibold mb-0.5">WITH KARIGAR</p>
                              <p className="text-sm font-medium text-amber-900">{assignedKarigar?.name}</p>
                           </div>
                           <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded font-medium">{job?.goldIssuedWeight}g</span>
                        </div>
                        <p className="text-xs text-amber-700 font-medium">Expected Return: {job?.expectedReturnDate ? new Date(job.expectedReturnDate).toLocaleDateString() : ''}</p>
                     </div>
                  );
               })() : (
                  <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-lg text-center">
                     <p className="text-sm font-medium text-zinc-700">Karigar Assignment</p>
                     <p className="text-xs text-zinc-500 mt-1 mb-3">Send this order to an artisan.</p>
                     <button onClick={() => setIsAssignModalOpen(true)} className="text-xs bg-white border border-zinc-300 text-zinc-900 font-medium px-3 py-1.5 rounded-md hover:bg-zinc-50 transition-colors shadow-sm">Assign Artisan</button>
                  </div>
               )}
            </div>

         </div>
      </div>
      
      <AddPaymentModal 
         isOpen={isPaymentModalOpen} 
         onClose={() => setIsPaymentModalOpen(false)} 
         orderId={order.id} 
         customerId={order.customerId} 
         remainingDue={order.remainingDue}
      />

      <AssignKarigarModal 
         isOpen={isAssignModalOpen}
         onClose={() => setIsAssignModalOpen(false)}
         orderId={order.id}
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
