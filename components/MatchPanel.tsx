
import React from 'react';
import { Inventory, BuyerWant } from '../types';

interface MatchPanelProps {
  inventory: Inventory[];
  buyerWants: BuyerWant[];
}

export const MatchPanel: React.FC<MatchPanelProps> = ({ inventory, buyerWants }) => {
  const matches = buyerWants.flatMap(want => 
    inventory
      .filter(item => item.productName === want.productName && item.pricePerMt <= want.maxPricePerMt && item.status === "AVAILABLE")
      .map(item => ({ want, item }))
  );

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 h-full flex flex-col">
      <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
        Live Matches
      </h3>
      
      <div className="flex-1 overflow-y-auto space-y-3">
        {matches.length === 0 ? (
          <div className="text-neutral-600 text-xs italic text-center py-8 border border-dashed border-neutral-800 rounded">
            No price hits yet...
          </div>
        ) : (
          matches.map((m, idx) => (
            <div key={idx} className="bg-neutral-800/50 border-l-2 border-cyan-500 p-3 rounded shadow-lg group hover:bg-neutral-800 transition-colors">
              <div className="flex justify-between items-start mb-1">
                <span className="text-cyan-400 font-bold text-[13px]">{m.item.productName}</span>
                <span className="text-neutral-500 text-[10px] font-mono">${m.item.pricePerMt}</span>
              </div>
              <div className="text-[11px] text-neutral-300">
                Buyer: <span className="text-white font-medium">{m.want.buyerName}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[10px] bg-neutral-700 text-neutral-400 px-1.5 py-0.5 rounded">
                  Max: ${m.want.maxPricePerMt}
                </span>
                <span className="text-[10px] text-emerald-500 font-bold">
                  SAVE ${Math.floor(m.want.maxPricePerMt - m.item.pricePerMt)}/MT
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
