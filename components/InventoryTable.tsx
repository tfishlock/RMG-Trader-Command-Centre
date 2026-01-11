
import React, { useState, useEffect } from 'react';
import { Inventory, BuyerWant } from '../types';
import { CURRENT_USER_ID } from '../constants';

type SortConfig = {
  key: keyof Inventory | 'action';
  direction: 'asc' | 'desc';
} | null;

interface InventoryTableProps {
  inventory: Inventory[];
  buyerWants: BuyerWant[];
  onClaim: (id: string) => void;
  onTrade: (item: Inventory) => void;
  onFilterValue: (key: string, value: any) => void;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({ 
  inventory, 
  buyerWants, 
  onClaim, 
  onTrade,
  onFilterValue
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

  const sortedInventory = React.useMemo(() => {
    let sortableItems = [...inventory];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof Inventory];
        const bValue = b[sortConfig.key as keyof Inventory];
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [inventory, sortConfig]);

  const requestSort = (key: keyof Inventory) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const Header = ({ label, sortKey, align = 'left' }: { label: string, sortKey: keyof Inventory, align?: 'left' | 'right' | 'center' }) => (
    <th 
      className={`px-4 py-3 text-${align} cursor-pointer hover:bg-neutral-700/50 transition-colors select-none group`}
      onClick={() => requestSort(sortKey)}
    >
      <div className={`flex items-center gap-1 ${align === 'right' ? 'justify-end' : align === 'center' ? 'justify-center' : ''}`}>
        {label}
        <span className={`text-[8px] transition-opacity ${sortConfig?.key === sortKey ? 'opacity-100 text-emerald-400' : 'opacity-0 group-hover:opacity-50'}`}>
          {sortConfig?.key === sortKey ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '▲'}
        </span>
      </div>
    </th>
  );

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-2xl flex flex-col h-full">
      <div className="overflow-x-auto overflow-y-auto flex-1">
        <table className="w-full text-[13px] leading-tight text-neutral-300">
          <thead className="bg-neutral-800/80 text-neutral-400 uppercase text-[11px] font-semibold tracking-wider sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <Header label="Status" sortKey="status" />
              <Header label="Product" sortKey="productName" />
              <Header label="Supplier" sortKey="supplierName" />
              <Header label="Qty (MT)" sortKey="quantityMt" align="right" />
              <Header label="Price" sortKey="pricePerMt" align="right" />
              <Header label="Location" sortKey="location" />
              <Header label="Expiry" sortKey="expiryDate" />
              <th className="px-4 py-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {sortedInventory.map((item) => {
              const isReservedByMe = item.reservedBy === CURRENT_USER_ID;
              const isReservedByOther = item.status === "RESERVED" && !isReservedByMe;
              const hasMatch = buyerWants.some(w => 
                w.productName === item.productName && 
                item.pricePerMt <= w.maxPricePerMt
              );

              return (
                <tr 
                  key={item.id} 
                  className={`group transition-colors hover:bg-neutral-800/60 ${hasMatch ? 'bg-cyan-950/10' : ''}`}
                >
                  <td className="px-4 py-2">
                    <StatusBadge item={item} />
                  </td>
                  <td 
                    className="px-4 py-2 font-semibold text-neutral-100 cursor-pointer hover:text-emerald-400"
                    onClick={() => onFilterValue('productName', item.productName)}
                  >
                    {item.productName}
                    {hasMatch && <span className="ml-2 text-[10px] bg-cyan-500 text-black px-1 rounded uppercase font-bold">Match</span>}
                  </td>
                  <td 
                    className="px-4 py-2 text-neutral-400 cursor-pointer hover:text-emerald-400"
                    onClick={() => onFilterValue('supplierName', item.supplierName)}
                  >
                    {item.supplierName}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums font-mono">{item.quantityMt.toLocaleString()}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-mono text-emerald-400">${item.pricePerMt.toFixed(2)}</td>
                  <td 
                    className="px-4 py-2 text-neutral-400 cursor-pointer hover:text-emerald-400"
                    onClick={() => onFilterValue('location', item.location)}
                  >
                    {item.location}
                  </td>
                  <td className="px-4 py-2">
                    <ExpiryCountdown date={item.expiryDate} />
                  </td>
                  <td className="px-4 py-2 text-center">
                    {item.status === "AVAILABLE" && (
                      <button 
                        onClick={() => onClaim(item.id)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded text-xs font-bold transition-all active:scale-95"
                      >
                        CLAIM
                      </button>
                    )}
                    {isReservedByMe && (
                      <div className="flex items-center justify-center gap-2">
                        <CountdownTimer expiresAt={item.reservedUntil!} />
                        <button 
                          onClick={() => onTrade(item)}
                          className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-1 rounded text-xs font-bold transition-all"
                        >
                          TRADE
                        </button>
                      </div>
                    )}
                    {isReservedByOther && (
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-amber-500 uppercase font-bold">Locked</span>
                        <CountdownTimer expiresAt={item.reservedUntil!} />
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StatusBadge: React.FC<{ item: Inventory }> = ({ item }) => {
  if (item.status === "AVAILABLE") return <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>;
  if (item.status === "RESERVED") {
    const isMe = item.reservedBy === CURRENT_USER_ID;
    return <span className={`w-2 h-2 rounded-full inline-block ${isMe ? 'bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'}`}></span>;
  }
  return <span className="w-2 h-2 rounded-full bg-neutral-600 inline-block"></span>;
};

const ExpiryCountdown: React.FC<{ date: Date }> = ({ date }) => {
  const [timeLeft, setTimeLeft] = useState("");
  
  useEffect(() => {
    const update = () => {
      const diff = date.getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft("EXPIRED");
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      setTimeLeft(`${h}h ${m}m`);
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [date]);

  const isLow = (date.getTime() - Date.now()) < 3600000;

  return (
    <span className={`font-mono text-[11px] ${isLow ? 'text-red-400 animate-pulse' : 'text-neutral-500'}`}>
      {timeLeft}
    </span>
  );
};

const CountdownTimer: React.FC<{ expiresAt: Date }> = ({ expiresAt }) => {
  const [remaining, setRemaining] = useState(expiresAt.getTime() - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const next = expiresAt.getTime() - Date.now();
      setRemaining(next);
      if (next <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  const seconds = Math.max(0, Math.floor(remaining / 1000));
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;

  return (
    <span className="text-amber-400 font-mono font-bold text-[11px]">
      {m}:{s.toString().padStart(2, '0')}
    </span>
  );
};
