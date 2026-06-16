import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../store';

export function AddCustomerModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { addCustomer } = useApp();
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    alternateMobile: '',
    address: '',
    city: '',
    state: '',
    notes: '',
    birthday: '',
    anniversary: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName || !formData.mobile) return;
    
    addCustomer(formData);
    onClose();
    setFormData({
      fullName: '',
      mobile: '',
      alternateMobile: '',
      address: '',
      city: '',
      state: '',
      notes: '',
      birthday: '',
      anniversary: '',
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-semibold text-zinc-900">Add New Customer</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600 p-1">
            <X size={20} />
          </button>
        </div>
        
        <div className="overflow-y-auto px-6 py-6 flex-1">
          <form id="customer-form" onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Full Name *</label>
                  <input required type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Mobile Number *</label>
                  <input required type="tel" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Alternate Number</label>
                  <input type="tel" value={formData.alternateMobile} onChange={e => setFormData({...formData, alternateMobile: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">City</label>
                  <input type="text" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none" />
               </div>
            </div>

            <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Address</label>
               <textarea rows={2} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Birthday (Optional)</label>
                  <input type="date" value={formData.birthday} onChange={e => setFormData({...formData, birthday: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-zinc-700 mb-1">Anniversary (Optional)</label>
                  <input type="date" value={formData.anniversary} onChange={e => setFormData({...formData, anniversary: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none" />
               </div>
            </div>

            <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Notes</label>
               <textarea rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"></textarea>
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-zinc-100 flex justify-end gap-3 shrink-0 bg-zinc-50 rounded-b-2xl">
           <button onClick={onClose} className="px-4 py-2 border border-zinc-200 text-zinc-700 rounded-lg text-sm font-medium hover:bg-white transition-colors">
              Cancel
           </button>
           <button type="submit" form="customer-form" className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-sm font-medium transition-colors">
              Save Customer
           </button>
        </div>
      </div>
    </div>
  );
}
