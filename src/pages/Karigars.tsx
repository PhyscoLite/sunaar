import React, { useState } from 'react';
import { useApp } from '../store';
import { Factory, Search, ChevronRight, UserCircle2, ArrowRightLeft, Clock, CheckCircle2 } from 'lucide-react';
import { KarigarJob } from '../types';
import { ReturnJobModal } from '../components/ReturnJobModal';

export function Karigars() {
  const { karigars, karigarJobs, orders, setView, setSelectedOrderId } = useApp();
  const [activeTab, setActiveTab] = useState<'jobs' | 'directory'>('jobs');
  
  const [selectedKarigarId, setSelectedKarigarId] = useState<string | null>(null);
  const [returnJob, setReturnJob] = useState<KarigarJob | null>(null);

  const activeJobs = karigarJobs.filter(j => j.status !== 'Completed' && j.status !== 'Returned');
  const totalGoldIssued = activeJobs.reduce((acc, j) => acc + j.goldIssuedWeight, 0);

  if (selectedKarigarId) {
     const karigar = karigars.find(k => k.id === selectedKarigarId);
     if (!karigar) return null;

     const kj = karigarJobs.filter(j => j.karigarId === karigar.id);
     const kja = kj.filter(j => j.status !== 'Returned' && j.status !== 'Completed');
     const holding = kja.reduce((acc, v) => acc + v.goldIssuedWeight, 0);

     return (
       <div className="space-y-6">
         <div className="flex items-center gap-3 mb-6">
            <button 
               onClick={() => setSelectedKarigarId(null)}
               className="p-2 hover:bg-zinc-100 rounded-full text-zinc-600 transition-colors"
            >
               <ChevronRight className="rotate-180" size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
                {karigar.name}
              </h1>
              <p className="text-sm text-zinc-500 mt-1">{karigar.specialty} • {karigar.phone}</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
                <p className="text-sm font-medium text-zinc-500 mb-1">Active Jobs</p>
                <p className="text-3xl font-bold text-zinc-900">{kja.length}</p>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
                <p className="text-sm font-medium text-amber-700 mb-1">Gold Holding</p>
                <p className="text-3xl font-bold text-amber-600">{holding.toFixed(1)}g</p>
            </div>
            <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
                <p className="text-sm font-medium text-zinc-500 mb-1">Pending Returns</p>
                <p className="text-3xl font-bold text-zinc-900">{kja.length}</p>
            </div>
         </div>

         <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
            <div className="p-5 border-b border-zinc-200">
               <h3 className="font-semibold text-zinc-900">Karigar Ledger</h3>
            </div>
            <div className="flex-1 bg-zinc-50 overflow-x-auto">
               <table className="w-full text-left text-sm whitespace-nowrap">
                   <thead className="bg-zinc-100 border-b border-zinc-200 text-zinc-500 font-medium">
                     <tr>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Order ID</th>
                        <th className="px-6 py-4">Transaction</th>
                        <th className="px-6 py-4">Weight (g)</th>
                        <th className="px-6 py-4">Wastage / Labour</th>
                        <th className="px-6 py-4 text-right">Balance</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-zinc-200">
                      {kj.sort((a,b) => new Date(a.assignedDate).getTime() - new Date(b.assignedDate).getTime()).map(job => {
                         const order = orders.find(o => o.id === job.orderId);
                         return (
                            <React.Fragment key={job.id}>
                               <tr className="hover:bg-zinc-100 transition-colors">
                                  <td className="px-6 py-4 text-zinc-600">{new Date(job.assignedDate).toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'})}</td>
                                  <td className="px-6 py-4 font-medium text-zinc-900">{order?.orderNumber}</td>
                                  <td className="px-6 py-4"><span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-xs font-semibold border border-amber-200">Issue</span></td>
                                  <td className="px-6 py-4 font-mono text-amber-700">{job.goldIssuedWeight}g</td>
                                  <td className="px-6 py-4 text-zinc-400">-</td>
                                  <td className="px-6 py-4 text-right font-medium">--</td>
                               </tr>
                               {job.status === 'Returned' && job.returnedDate && (
                                   <tr className="hover:bg-zinc-100 transition-colors">
                                      <td className="px-6 py-4 text-zinc-600">{new Date(job.returnedDate).toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'})}</td>
                                      <td className="px-6 py-4 font-medium text-zinc-500">{order?.orderNumber}</td>
                                      <td className="px-6 py-4"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-xs font-semibold border border-emerald-200">Return</span></td>
                                      <td className="px-6 py-4 font-mono text-emerald-700">{job.goldReturnedWeight}g</td>
                                      <td className="px-6 py-4 text-xs text-zinc-600">
                                          Wastage: {job.wastageWeight}g <br/>
                                          Labour: ₹{job.labourCharges}
                                      </td>
                                      <td className="px-6 py-4 text-right font-medium">--</td>
                                   </tr>
                               )}
                            </React.Fragment>
                         );
                      })}
                   </tbody>
               </table>
            </div>
         </div>
       </div>
     );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
            <Factory className="text-amber-600" />
            Karigar Tracking System
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Manage external artisans, track gold wastage & labour.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
         <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Active Jobs</p>
            <p className="text-3xl font-bold text-zinc-900">{activeJobs.length}</p>
         </div>
         <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 shadow-sm">
            <p className="text-sm font-medium text-amber-700 mb-1">Gold With Karigars</p>
            <p className="text-3xl font-bold text-amber-600">{totalGoldIssued.toFixed(1)}g</p>
         </div>
         <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Total Karigars</p>
            <p className="text-3xl font-bold text-zinc-900">{karigars.length}</p>
         </div>
         <div className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm">
            <p className="text-sm font-medium text-zinc-500 mb-1">Jobs Returned</p>
            <p className="text-3xl font-bold text-zinc-900">{karigarJobs.filter(j=> j.status === 'Returned' || j.status === 'Completed').length}</p>
         </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
        
        <div className="border-b border-zinc-200 flex">
           <button 
             onClick={() => setActiveTab('jobs')}
             className={`flex-1 sm:flex-none px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'jobs' ? 'border-amber-500 text-amber-900 bg-zinc-50/50' : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'}`}
           >
              Active Jobs
           </button>
           <button 
             onClick={() => setActiveTab('directory')}
             className={`flex-1 sm:flex-none px-6 py-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'directory' ? 'border-amber-500 text-amber-900 bg-zinc-50/50' : 'border-transparent text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50'}`}
           >
              Karigar Directory
           </button>
        </div>

        <div className="flex-1 bg-zinc-50/30 overflow-x-auto p-4 sm:p-0">
           {activeTab === 'jobs' && (
              <div className="w-full">
                 {activeJobs.length === 0 ? (
                    <div className="py-20 text-center text-zinc-500 flex flex-col items-center">
                       <CheckCircle2 size={48} className="text-zinc-300 mb-4" />
                       <p className="text-lg font-medium text-zinc-900">No active jobs</p>
                       <p className="text-sm mt-1">All karigar assignments have been returned.</p>
                    </div>
                 ) : (
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-medium">
                          <tr>
                             <th className="px-6 py-4">Order ID</th>
                             <th className="px-6 py-4">Karigar</th>
                             <th className="px-6 py-4">Assigned On</th>
                             <th className="px-6 py-4">Exp. Return</th>
                             <th className="px-6 py-4 text-center">Gold Issued</th>
                             <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                           {activeJobs.map(job => {
                              const order = orders.find(o => o.id === job.orderId);
                              const karigar = karigars.find(k => k.id === job.karigarId);
                              
                              const isLate = new Date(job.expectedReturnDate).getTime() < Date.now();

                              return (
                                 <tr key={job.id} className="hover:bg-amber-50/30 transition-colors group">
                                    <td className="px-6 py-4">
                                       <span 
                                         className="font-semibold text-amber-700 cursor-pointer hover:underline"
                                         onClick={() => {
                                            if (order) {
                                               setSelectedOrderId(order.id);
                                               setView('order-details');
                                            }
                                         }}
                                       >
                                          {order?.orderNumber}
                                       </span>
                                       <p className="text-xs text-zinc-500 mt-0.5">{order?.productType}</p>
                                    </td>
                                    <td className="px-6 py-4 text-zinc-900 font-medium">{karigar?.name}</td>
                                    <td className="px-6 py-4 text-zinc-600">{new Date(job.assignedDate).toLocaleDateString('en-IN', {day:'numeric', month:'short'})}</td>
                                    <td className="px-6 py-4">
                                       <span className={isLate ? 'text-red-600 font-medium' : 'text-zinc-600'}>
                                          {new Date(job.expectedReturnDate).toLocaleDateString('en-IN', {day:'numeric', month:'short'})}
                                       </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                       <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-md font-semibold text-xs border border-amber-200">
                                          {job.goldIssuedWeight}g ({job.goldIssuedPurity})
                                       </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                       <button 
                                         onClick={() => setReturnJob(job)}
                                         className="bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shadow-sm inline-flex items-center gap-1.5"
                                       >
                                          <ArrowRightLeft size={14} /> Receive Product
                                       </button>
                                    </td>
                                 </tr>
                              );
                           })}
                        </tbody>
                    </table>
                 )}
              </div>
           )}

           {activeTab === 'directory' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                 {karigars.map(k => {
                    const kj = karigarJobs.filter(j => j.karigarId === k.id);
                    const kja = kj.filter(j => j.status !== 'Returned' && j.status !== 'Completed');
                    const holding = kja.reduce((acc, v) => acc + v.goldIssuedWeight, 0);

                    return (
                       <div key={k.id} className="bg-white border border-zinc-200 rounded-xl p-5 shadow-sm hover:border-amber-300 transition-colors">
                          <div className="flex items-center gap-3 mb-4">
                             <div className="w-10 h-10 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center font-bold">
                                {k.name.charAt(0)}
                             </div>
                             <div>
                                <h3 className="font-semibold text-zinc-900">{k.name}</h3>
                                <p className="text-xs text-zinc-500">{k.specialty}</p>
                             </div>
                          </div>
                          
                          <div className="space-y-3 mt-4 text-sm">
                             <div className="flex justify-between">
                                <span className="text-zinc-500">Phone</span>
                                <span className="text-zinc-900">{k.phone}</span>
                             </div>
                             <div className="flex justify-between">
                                <span className="text-zinc-500">Active Jobs</span>
                                <span className="font-medium text-zinc-900">{kja.length}</span>
                             </div>
                             <div className="flex justify-between">
                                <span className="text-zinc-500">Gold Holding</span>
                                <span className="font-medium text-amber-700">{holding.toFixed(1)}g</span>
                             </div>
                             <div className="flex justify-between">
                                <span className="text-zinc-500">Total Completed</span>
                                <span className="font-medium text-emerald-600">{kj.length - kja.length}</span>
                             </div>
                          </div>
                          
                          <button 
                             onClick={() => setSelectedKarigarId(k.id)}
                             className="w-full mt-5 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-700 text-sm font-medium py-2 rounded-lg transition-colors"
                          >
                             View Ledger
                          </button>
                       </div>
                    );
                 })}
              </div>
           )}
        </div>
      </div>

      <ReturnJobModal 
        isOpen={!!returnJob} 
        onClose={() => setReturnJob(null)} 
        job={returnJob} 
      />
    </div>
  );
}
