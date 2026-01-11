
import React, { useState } from 'react';
import { Inventory, BuyerWant, Trade } from '../types';

interface DealSheetModalProps {
  item: Inventory;
  buyerWants: BuyerWant[];
  onClose: () => void;
  onSubmit: (trade: Omit<Trade, 'id'>) => void;
}

export const DealSheetModal: React.FC<DealSheetModalProps> = ({ item, buyerWants, onClose, onSubmit }) => {
  const [buyerId, setBuyerId] = useState(buyerWants[0]?.buyerId || "");
  const [finalPrice, setFinalPrice] = useState(item.pricePerMt);
  const [quantity, setQuantity] = useState(item.quantityMt);
  const [deliveryDate, setDeliveryDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      buyerId,
      inventoryId: item.id,
      traderId: "trader_001",
      finalPricePerMt: finalPrice,
      quantityMt: quantity,
      deliveryDate,
      status: "PENDING"
    });
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 w-full max-w-md rounded-xl shadow-2xl overflow-hidden flex flex-col">
        <div className="bg-neutral-800 px-6 py-4 flex justify-between items-center border-b border-neutral-700">
          <h2 className="text-lg font-bold text-neutral-100 tracking-tight">Generate Deal Sheet</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-white">&times;</button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="p-3 bg-neutral-950 rounded border border-neutral-800">
            <div className="text-[10px] text-neutral-500 uppercase font-bold mb-1">Claimed Inventory</div>
            <div className="text-sm font-semibold text-white">{item.productName}</div>
            <div className="text-xs text-neutral-400">{item.supplierName} • {item.location}</div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase mb-1.5">Select Buyer</label>
              <select 
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                value={buyerId}
                onChange={(e) => setBuyerId(e.target.value)}
              >
                {buyerWants.map(bw => (
                  <option key={bw.id} value={bw.buyerId}>{bw.buyerName}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase mb-1.5">Final Price / MT</label>
                <input 
                  type="number"
                  step="0.01"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  value={finalPrice}
                  onChange={(e) => setFinalPrice(parseFloat(e.target.value))}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-500 uppercase mb-1.5">Qty (MT)</label>
                <input 
                  type="number"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  value={quantity}
                  onChange={(e) => setQuantity(parseFloat(e.target.value))}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-500 uppercase mb-1.5">Delivery Date</label>
              <input 
                type="date"
                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm font-bold transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="flex-[2] px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-bold shadow-lg shadow-emerald-900/20 transition-all active:scale-95"
            >
              Submit Deal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
