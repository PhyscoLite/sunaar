import React, { useState } from 'react';
import { X, IndianRupee } from 'lucide-react';
import { useApp } from '../store';

export function AddPaymentModal({ 
  isOpen, 
  onClose, 
  orderId, 
  customerId, 
  remainingDue 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  orderId: string;
  customerId: string;
  remainingDue: number;
}) {
  const { addPayment } = useApp();
  const [formData, setFormData] = useState({
    amount: remainingDue > 0 ? remainingDue.toString() : '',
    paymentMethod: 'Cash' as const,
    notes: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (!amount || amount <= 0) return;
    
    addPayment({
      customerId,
      orderId,
      amount,
      paymentMethod: formData.paymentMethod as any,
      paymentDate: new Date().toISOString(),
      notes: formData.notes
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md flex flex-col shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-zinc-50">
          <h2 className="text-xl font-semibold text-zinc-900">Add Payment</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 p-1 bg-white rounded-full border border-zinc-200">
            <X size={18} />
          </button>
        </div>
        
        <form id="payment-form" onSubmit={handleSubmit} className="p-6 space-y-5">
           <div className="flex justify-between items-center bg-zinc-50 p-3 rounded-lg border border-zinc-100">
             <span className="text-sm font-medium text-zinc-600">Pending Amount</span>
             <span className="text-lg font-bold text-red-600">₹{remainingDue.toLocaleString('en-IN')}</span>
           </div>

           <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Payment Amount *</label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <input 
                  required 
                  type="number" 
                  min="1"
                  step="0.01"
                  value={formData.amount} 
                  onChange={e => setFormData({...formData, amount: e.target.value})} 
                  className="w-full pl-9 pr-3 py-2 bg-white border border-zinc-300 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none font-medium text-zinc-900" 
                />
              </div>
           </div>

           <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Payment Method *</label>
              <select 
                value={formData.paymentMethod} 
                onChange={e => setFormData({...formData, paymentMethod: e.target.value as any})} 
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-sm focus:border-amber-500 outline-none"
              >
                 <option value="Cash">Cash</option>
                 <option value="UPI">UPI</option>
                 <option value="Bank Transfer">Bank Transfer</option>
                 <option value="Card">Card</option>
              </select>
           </div>
           
           <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Notes (Optional)</label>
              <textarea 
                rows={2} 
                value={formData.notes} 
                onChange={e => setFormData({...formData, notes: e.target.value})} 
                className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-sm focus:border-amber-500 outline-none placeholder:text-zinc-400"
                placeholder="e.g. Cleared pending dues for ring"
              ></textarea>
           </div>
        </form>

        <div className="px-6 py-4 border-t border-zinc-100 flex justify-end gap-3 bg-zinc-50">
           <button type="button" onClick={onClose} className="px-4 py-2 border border-zinc-200 bg-white text-zinc-700 rounded-lg text-sm font-medium hover:bg-zinc-50 transition-colors">
              Cancel
           </button>
           <button type="submit" form="payment-form" className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-sm font-medium transition-colors">
              Record Payment
           </button>
        </div>
      </div>
    </div>
  );
}
