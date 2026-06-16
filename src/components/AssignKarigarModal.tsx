import React, { useState } from 'react';
import { useApp } from '../store';
import { Karigar, KarigarJob } from '../types';
import { X, Factory, CheckCircle2 } from 'lucide-react';

export function AssignKarigarModal({ isOpen, onClose, orderId }: { isOpen: boolean, onClose: () => void, orderId: string }) {
  const { karigars, orders, assignKarigarJob } = useApp();
  
  const [selectedKarigar, setSelectedKarigar] = useState<string>('');
  const [goldIssued, setGoldIssued] = useState('');
  const [goldPurity, setGoldPurity] = useState('22K');
  const [expectedReturn, setExpectedReturn] = useState('');

  if (!isOpen) return null;

  const order = orders.find(o => o.id === orderId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKarigar || !goldIssued || !expectedReturn) return;
    
    assignKarigarJob({
        karigarId: selectedKarigar,
        orderId: orderId,
        assignedDate: new Date().toISOString(),
        expectedReturnDate: new Date(expectedReturn).toISOString(),
        goldIssuedWeight: parseFloat(goldIssued),
        goldIssuedPurity: goldPurity,
        status: 'In Progress'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b border-zinc-200">
          <div>
             <h2 className="text-xl font-bold text-zinc-900 tracking-tight flex items-center gap-2">
                <Factory size={20} className="text-amber-600"/> Assign Job
             </h2>
             <p className="text-sm text-zinc-500 mt-1">{order?.orderNumber} • {order?.productType}</p>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-800 transition-colors p-2 rounded-full hover:bg-zinc-100">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
           <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Select Karigar</label>
              <select 
                 required
                 value={selectedKarigar} 
                 onChange={(e) => setSelectedKarigar(e.target.value)}
                 className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              >
                 <option value="">-- Select Artisan --</option>
                 {karigars.map(k => (
                    <option key={k.id} value={k.id}>{k.name} ({k.specialty})</option>
                 ))}
              </select>
           </div>
           
           <div className="grid grid-cols-2 gap-4">
              <div>
                 <label className="block text-sm font-medium text-zinc-700 mb-1">Gold Issued (g)</label>
                 <input 
                    type="number" 
                    step="0.01"
                    required
                    value={goldIssued} 
                    onChange={(e) => setGoldIssued(e.target.value)}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    placeholder={`Exp: ${order?.expectedWeight}g`}
                 />
              </div>
              <div>
                 <label className="block text-sm font-medium text-zinc-700 mb-1">Gold Purity</label>
                 <select 
                    value={goldPurity} 
                    onChange={(e) => setGoldPurity(e.target.value)}
                    className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                 >
                    <option value="24K">24K</option>
                    <option value="22K">22K</option>
                    <option value="18K">18K</option>
                    <option value="14K">14K</option>
                 </select>
              </div>
           </div>

           <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Expected Return Date</label>
              <input 
                 type="date" 
                 required
                 value={expectedReturn} 
                 onChange={(e) => setExpectedReturn(e.target.value)}
                 className="w-full px-4 py-2 border border-zinc-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
              />
           </div>
           
           <div className="mt-8 flex gap-3 pt-2">
             <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 border border-zinc-300 text-zinc-700 font-medium rounded-lg hover:bg-zinc-50 transition-colors">
               Cancel
             </button>
             <button type="submit" className="flex-1 px-4 py-2.5 bg-zinc-900 text-white font-medium rounded-lg hover:bg-zinc-800 transition-colors flex justify-center items-center gap-2">
               <CheckCircle2 size={18} /> Assign Order
             </button>
           </div>
        </form>
      </div>
    </div>
  );
}
