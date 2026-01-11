
import React, { useState } from 'react';
import { Inventory, Category } from '../types';

interface InventoryFormProps {
  onAdd: (item: Omit<Inventory, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
  onClose: () => void;
}

export const InventoryForm: React.FC<InventoryFormProps> = ({ onAdd, onClose }) => {
  const [formData, setFormData] = useState({
    productName: '',
    category: 'Protein' as Category,
    supplierName: '',
    quantityMt: 0,
    pricePerMt: 0,
    location: '',
    expiryHours: 4
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      productName: formData.productName,
      category: formData.category,
      supplierId: 'sup_' + Math.random().toString(36).substr(2, 4),
      supplierName: formData.supplierName,
      quantityMt: formData.quantityMt,
      pricePerMt: formData.pricePerMt,
      location: formData.location,
      expiryDate: new Date(Date.now() + formData.expiryHours * 60 * 60 * 1000),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[60] flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-emerald-500/30 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden">
        <div className="bg-emerald-900/20 px-6 py-4 flex justify-between items-center border-b border-neutral-800">
          <h2 className="text-lg font-bold text-emerald-400">Add New Hot Buy</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-white text-2xl">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Product Name</label>
              <input required type="text" className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none" 
                value={formData.productName} onChange={e => setFormData({...formData, productName: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Category</label>
              <select className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as Category})}>
                <option>Protein</option>
                <option>Stockfeed</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Supplier Name</label>
              <input required type="text" className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none"
                value={formData.supplierName} onChange={e => setFormData({...formData, supplierName: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Quantity (MT)</label>
              <input required type="number" className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm font-mono"
                value={formData.quantityMt} onChange={e => setFormData({...formData, quantityMt: parseFloat(e.target.value)})} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Price / MT</label>
              <input required type="number" step="0.01" className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm font-mono"
                value={formData.pricePerMt} onChange={e => setFormData({...formData, pricePerMt: parseFloat(e.target.value)})} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Location</label>
              <input required type="text" className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm"
                value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1">Expiry (Hours)</label>
              <input required type="number" className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-sm font-mono"
                value={formData.expiryHours} onChange={e => setFormData({...formData, expiryHours: parseInt(e.target.value)})} />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 bg-neutral-800 rounded font-bold text-sm">Cancel</button>
            <button type="submit" className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded font-bold text-sm shadow-lg shadow-emerald-900/20 transition-all">
              Broadcast to Team
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
