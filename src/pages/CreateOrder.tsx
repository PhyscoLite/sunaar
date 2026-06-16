import React, { useState } from 'react';
import { useApp } from '../store';
import { ArrowLeft, Upload, IndianRupee } from 'lucide-react';
import { ProductType, MetalType, GoldPurity } from '../types';

export function CreateOrder() {
  const { customers, setView, addOrder } = useApp();
  
  const [formData, setFormData] = useState({
    customerId: '',
    expectedDeliveryDate: '',
    productType: 'Ring' as ProductType,
    designName: '',
    metalType: 'Gold' as MetalType,
    goldPurity: '22K' as GoldPurity,
    expectedWeight: '',
    description: '',
    priority: 'Normal',
    estimatedAmount: '',
    advanceReceived: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId || !formData.expectedDeliveryDate || !formData.estimatedAmount) return;

    addOrder({
      customerId: formData.customerId,
      orderDate: new Date().toISOString(),
      expectedDeliveryDate: new Date(formData.expectedDeliveryDate).toISOString(),
      productType: formData.productType,
      designName: formData.designName,
      description: formData.description,
      priority: formData.priority as any,
      metalType: formData.metalType,
      goldPurity: formData.metalType === 'Gold' ? formData.goldPurity : undefined,
      expectedWeight: formData.expectedWeight ? parseFloat(formData.expectedWeight) : undefined,
      estimatedAmount: parseFloat(formData.estimatedAmount),
      advanceReceived: formData.advanceReceived ? parseFloat(formData.advanceReceived) : 0,
      designImages: [],
    });
    
    setView('orders');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button 
        onClick={() => setView('orders')}
        className="flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Orders
      </button>

      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Create New Order</h1>
        <p className="text-sm text-zinc-500 mt-1">Fill out the details to create a custom order.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Basic Information */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm space-y-4">
           <h2 className="text-lg font-medium text-zinc-900 mb-4">Basic Information</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Customer *</label>
               <select 
                 required
                 value={formData.customerId}
                 onChange={e => setFormData({...formData, customerId: e.target.value})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
               >
                 <option value="">Select Customer</option>
                 {customers.map(c => <option key={c.id} value={c.id}>{c.fullName} ({c.mobile})</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Expected Delivery Date *</label>
               <input 
                 type="date"
                 required
                 value={formData.expectedDeliveryDate}
                 onChange={e => setFormData({...formData, expectedDeliveryDate: e.target.value})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
               />
             </div>
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Priority</label>
               <select 
                 value={formData.priority}
                 onChange={e => setFormData({...formData, priority: e.target.value as any})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"
               >
                 <option value="Normal">Normal</option>
                 <option value="Urgent">Urgent</option>
                 <option value="Wedding">Wedding</option>
               </select>
             </div>
           </div>
        </div>

        {/* Jewellery Information */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm space-y-4">
           <h2 className="text-lg font-medium text-zinc-900 mb-4">Jewellery Information</h2>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Product Type *</label>
               <select 
                 value={formData.productType}
                 onChange={e => setFormData({...formData, productType: e.target.value as ProductType})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"
               >
                 {['Ring', 'Chain', 'Necklace', 'Pendant', 'Bangle', 'Mangalsutra', 'Custom'].map(t => <option key={t} value={t}>{t}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Metal Type *</label>
               <select 
                 value={formData.metalType}
                 onChange={e => setFormData({...formData, metalType: e.target.value as MetalType})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"
               >
                 {['Gold', 'Silver', 'Diamond', 'Custom'].map(t => <option key={t} value={t}>{t}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Gold Purity</label>
               <select 
                 disabled={formData.metalType !== 'Gold'}
                 value={formData.goldPurity}
                 onChange={e => setFormData({...formData, goldPurity: e.target.value as GoldPurity})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none disabled:opacity-50"
               >
                 {['24K', '22K', '18K', '14K'].map(t => <option key={t} value={t}>{t}</option>)}
               </select>
             </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Design Name/Reference</label>
               <input 
                 type="text"
                 placeholder="e.g. Floral pattern pendant"
                 value={formData.designName}
                 onChange={e => setFormData({...formData, designName: e.target.value})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"
               />
             </div>
             <div>
               <label className="block text-sm font-medium text-zinc-700 mb-1">Expected Weight (grams)</label>
               <input 
                 type="number"
                 placeholder="e.g. 15.5"
                 step="0.1"
                 value={formData.expectedWeight}
                 onChange={e => setFormData({...formData, expectedWeight: e.target.value})}
                 className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"
               />
             </div>
           </div>

           <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Design Image</label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-zinc-300 border-dashed rounded-xl hover:bg-zinc-50 transition-colors cursor-pointer">
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-12 w-12 text-zinc-400" />
                  <div className="flex justify-center text-sm text-zinc-600">
                    <span className="relative cursor-pointer bg-transparent rounded-md font-medium text-amber-600 hover:text-amber-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-amber-500">
                      Upload a file
                    </span>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-zinc-500">PNG, JPG, GIF up to 10MB</p>
                </div>
              </div>
           </div>
        </div>

        {/* Pricing Details */}
        <div className="bg-white rounded-xl border border-zinc-200 p-6 shadow-sm space-y-4">
           <h2 className="text-lg font-medium text-zinc-900 mb-4">Pricing Details</h2>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="relative">
               <label className="block text-sm font-medium text-zinc-700 mb-1">Estimated Amount *</label>
               <IndianRupee className="absolute left-3 top-8 text-zinc-400" size={16} />
               <input 
                 type="number"
                 required
                 min="0"
                 placeholder="Total estimated price"
                 value={formData.estimatedAmount}
                 onChange={e => setFormData({...formData, estimatedAmount: e.target.value})}
                 className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none font-medium text-zinc-900"
               />
             </div>
             <div className="relative">
               <label className="block text-sm font-medium text-zinc-700 mb-1">Advance Received</label>
               <IndianRupee className="absolute left-3 top-8 text-zinc-400" size={16} />
               <input 
                 type="number"
                 min="0"
                 placeholder="0"
                 value={formData.advanceReceived}
                 onChange={e => setFormData({...formData, advanceReceived: e.target.value})}
                 className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm focus:border-amber-500 outline-none"
               />
             </div>
           </div>
           
           {(formData.estimatedAmount || formData.advanceReceived) && (
              <div className="p-4 bg-zinc-50 rounded-lg flex justify-between items-center border border-zinc-100 mt-4">
                 <span className="font-medium text-zinc-700">Remaining Due:</span>
                 <span className="text-lg font-bold text-red-600">
                    ₹{Math.max(0, (parseFloat(formData.estimatedAmount || '0') - parseFloat(formData.advanceReceived || '0'))).toLocaleString('en-IN')}
                 </span>
              </div>
           )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
          <button 
             type="button" 
             onClick={() => setView('orders')}
             className="px-6 py-2 border border-zinc-200 text-zinc-700 rounded-lg text-sm font-medium hover:bg-zinc-50 transition-colors"
          >
            Cancel
          </button>
          <button 
             type="submit"
             className="px-6 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            Create Order
          </button>
        </div>
      </form>
    </div>
  );
}
