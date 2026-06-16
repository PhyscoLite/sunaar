import React, { useState } from 'react';
import { useApp } from '../store';
import { KarigarJob } from '../types';
import { X, CheckCircle2 } from 'lucide-react';

export function ReturnJobModal({ isOpen, onClose, job }: { isOpen: boolean, onClose: () => void, job: KarigarJob | null }) {
  const { updateKarigarJob, orders, karigars } = useApp();
  
  const [goldReturned, setGoldReturned] = useState('');
  const [wastageGram, setWastageGram] = useState('');
  const [labourCharge, setLabourCharge] = useState('');

  if (!isOpen || !job) return null;

  const order = orders.find(o => o.id === job.orderId);
  const karigar = karigars.find(k => k.id === job.karigarId);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateKarigarJob(job.id, {
        status: 'Returned',
        returnedDate: new Date().toISOString(),
        goldReturnedWeight: parseFloat(goldReturned),
        wastageWeight: parseFloat(wastageGram),
        labourCharges: parseFloat(labourCharge),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-zinc-200">
          <div>
              <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Receive from Karigar</h2>
              <p className="text-sm text-zinc-500 mt-1">{order?.orderNumber} • {karigar?.name}</p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-800 transition-colors p-2 rounded-full hover:bg-zinc-100">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
           <div className="mb-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
               <div className="flex justify-between text-sm mb-1">
                  <span className="text-amber-800">Gold Issued:</span>
                  <span className="font-semibold text-amber-900">{job.goldIssuedWeight}g ({job.goldIssuedPurity})</span>
               </div>
               <div className="flex justify-between text-sm">
                  <span className="text-amber-800">Exp. Weight:</span>
                  <span className="font-medium text-amber-900">{order?.expectedWeight}g</span>
               </div>
           </div>

          <div className="space-y-4">
            
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Gold Returned (Grams)</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={goldReturned} 
                onChange={(e) => {
                    setGoldReturned(e.target.value);
                    if (e.target.value) {
                       const returned = parseFloat(e.target.value);
                       const w = job.goldIssuedWeight - returned;
                       setWastageGram(Math.max(0, parseFloat(w.toFixed(2))).toString());
                    }
                }}
                className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                placeholder="e.g. 45.20"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Wastage (Grams)</label>
              <div className="flex gap-2">
                 <input 
                   type="number" 
                   step="0.01"
                   value={wastageGram} 
                   onChange={(e) => setWastageGram(e.target.value)}
                   className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                   placeholder="e.g. 0.30"
                 />
                 <div className="px-4 py-2 bg-zinc-100 border border-zinc-300 rounded-lg flex items-center justify-center text-sm text-zinc-500 shrink-0">
                    {goldReturned && parseFloat(goldReturned) > 0 ? ((parseFloat(wastageGram) / job.goldIssuedWeight)*100).toFixed(1) + '%' : '-%'}
                 </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Labour Charges (₹)</label>
              <input 
                type="number" 
                value={labourCharge} 
                onChange={(e) => setLabourCharge(e.target.value)}
                className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                placeholder="e.g. 1500"
              />
            </div>
            
          </div>
          
          <div className="mt-8 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-zinc-300 text-zinc-700 font-medium rounded-lg hover:bg-zinc-50 transition-colors">
              Cancel
            </button>
            <button type="submit" className="flex-1 px-4 py-2.5 bg-zinc-900 text-white font-medium rounded-lg hover:bg-zinc-800 transition-colors flex justify-center items-center gap-2">
              <CheckCircle2 size={18} /> Confirm Return
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
