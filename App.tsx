
import React, { useState, useEffect, useMemo } from 'react';
import { Inventory, BuyerWant, Trade } from './types';
import { MOCK_INVENTORY, MOCK_BUYER_WANTS, CURRENT_USER_ID } from './constants';
import { InventoryTable } from './components/InventoryTable';
import { MatchPanel } from './components/MatchPanel';
import { DealSheetModal } from './components/DealSheetModal';
import { InventoryForm } from './components/InventoryForm';

const App: React.FC = () => {
  // Load initial data from localStorage or fallback to MOCK
  const [inventory, setInventory] = useState<Inventory[]>(() => {
    const saved = localStorage.getItem('rmg_inventory');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((i: any) => ({ ...i, expiryDate: new Date(i.expiryDate), reservedUntil: i.reservedUntil ? new Date(i.reservedUntil) : undefined }));
    }
    return MOCK_INVENTORY;
  });
  
  const [trades, setTrades] = useState<Trade[]>(() => {
    const saved = localStorage.getItem('rmg_trades');
    return saved ? JSON.parse(saved) : [];
  });

  const [buyerWants] = useState<BuyerWant[]>(MOCK_BUYER_WANTS);
  const [activeTradeItem, setActiveTradeItem] = useState<Inventory | null>(null);
  const [isAddingInventory, setIsAddingInventory] = useState(false);
  const [notifs, setNotifs] = useState<{ id: string; msg: string; type: 'success' | 'info' }[]>([]);
  
  const [globalSearch, setGlobalSearch] = useState('');
  const [filters, setFilters] = useState<{ key: string; value: string }[]>([]);

  // Sync to localStorage (This simulates the database update)
  useEffect(() => {
    localStorage.setItem('rmg_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('rmg_trades', JSON.stringify(trades));
  }, [trades]);

  // Simulation for real-time claim expiry
  useEffect(() => {
    const ticker = setInterval(() => {
      setInventory(prev => prev.map(item => {
        if (item.status === "RESERVED" && item.reservedUntil && item.reservedUntil.getTime() <= Date.now()) {
          return { ...item, status: "AVAILABLE", reservedBy: undefined, reservedUntil: undefined };
        }
        return item;
      }));
    }, 1000);
    return () => clearInterval(ticker);
  }, []);

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const passesChips = filters.every(f => (item as any)[f.key] === f.value);
      if (!passesChips) return false;
      if (!globalSearch) return true;
      const search = globalSearch.toLowerCase();
      return (
        item.productName.toLowerCase().includes(search) ||
        item.supplierName.toLowerCase().includes(search) ||
        item.location.toLowerCase().includes(search)
      );
    });
  }, [inventory, globalSearch, filters]);

  const addNotification = (msg: string, type: 'success' | 'info' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifs(prev => [{ id, msg, type }, ...prev].slice(0, 5));
    setTimeout(() => setNotifs(prev => prev.filter(n => n.id !== id)), 3000);
  };

  const handleClaim = (id: string) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id && item.status === "AVAILABLE") {
        addNotification(`Claimed ${item.productName}`, 'success');
        return {
          ...item,
          status: "RESERVED",
          reservedBy: CURRENT_USER_ID,
          reservedUntil: new Date(Date.now() + 15 * 60 * 1000)
        };
      }
      return item;
    }));
  };

  const addInventory = (newItem: Omit<Inventory, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => {
    const item: Inventory = {
      ...newItem,
      id: 'inv_' + Date.now(),
      status: 'AVAILABLE',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setInventory(prev => [item, ...prev]);
    setIsAddingInventory(false);
    addNotification(`New Hot Buy: ${item.productName} at ${item.location}`, 'success');
  };

  const addFilter = (key: string, value: string) => {
    if (!filters.find(f => f.key === key && f.value === value)) {
      setFilters(prev => [...prev, { key, value }]);
    }
  };

  const removeFilter = (key: string, value: string) => {
    setFilters(prev => prev.filter(f => !(f.key === key && f.value === value)));
  };

  const handleSubmitTrade = (tradeData: Omit<Trade, 'id'>) => {
    const newTrade: Trade = { ...tradeData, id: `trade_${Date.now()}` };
    setTrades(prev => [newTrade, ...prev]);
    setInventory(prev => prev.map(item => item.id === tradeData.inventoryId ? { ...item, status: "SOLD" } : item));
    setActiveTradeItem(null);
    addNotification(`Trade confirmed: ${tradeData.quantityMt}MT`, 'success');
  };

  const activeClaims = inventory.filter(i => i.reservedBy === CURRENT_USER_ID).length;
  const todayVolume = trades.reduce((sum, t) => sum + t.quantityMt, 0);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-neutral-950">
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
        {notifs.map(n => (
          <div key={n.id} className={`px-4 py-2 rounded-lg border text-xs font-bold shadow-xl animate-slide-in-right ${
            n.type === 'success' ? 'bg-emerald-900/80 border-emerald-500 text-emerald-200' : 'bg-neutral-800/80 border-neutral-600 text-white'
          }`}>
            {n.msg}
          </div>
        ))}
      </div>

      <header className="h-14 border-b border-neutral-800 flex items-center justify-between px-6 shrink-0 bg-neutral-900/50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center font-black text-white italic">R</div>
          <h1 className="font-bold text-lg tracking-tight text-white">RMG <span className="text-neutral-500 font-normal text-sm uppercase tracking-widest ml-1">Trader Command Center</span></h1>
        </div>
        
        <div className="flex-1 max-w-xl mx-12 flex gap-4">
          <div className="relative group flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-emerald-500 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </span>
            <input 
              type="text" 
              placeholder="Search product, supplier or location..."
              className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-neutral-200"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsAddingInventory(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-4 py-1.5 rounded-lg flex items-center gap-2 shadow-lg shadow-emerald-900/20 transition-all active:scale-95"
          >
            <span>+</span> NEW HOT BUY
          </button>
        </div>

        <div className="flex gap-8">
          <StatCard label="Active Claims" value={activeClaims} icon="🔒" />
          <StatCard label="Daily Volume" value={`${todayVolume} MT`} icon="📊" />
          <div className="flex items-center gap-2 pl-4 border-l border-neutral-800">
            <div className="text-right">
              <div className="text-[10px] text-neutral-500 uppercase font-bold">Trader</div>
              <div className="text-xs text-neutral-200">Alex Trader</div>
            </div>
            <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-xs">AT</div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden p-6 gap-6">
        <div className="flex-[3] flex flex-col gap-4 overflow-hidden">
          <div className="flex flex-col gap-3 bg-neutral-900/50 p-3 rounded-lg border border-neutral-800/50">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-4">
                 <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-400">Inventory Board</h2>
                 <div className="h-4 w-[1px] bg-neutral-800"></div>
                 <div className="flex items-center gap-2">
                    <span className="text-[10px] text-neutral-500 font-bold uppercase">Active Filters:</span>
                    {filters.length === 0 && <span className="text-[10px] text-neutral-600 italic">None</span>}
                    <div className="flex flex-wrap gap-2">
                      {filters.map(f => (
                        <button key={`${f.key}-${f.value}`} onClick={() => removeFilter(f.key, f.value)}
                          className="bg-emerald-950/50 border border-emerald-500/50 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold hover:bg-red-950/50 hover:border-red-500/50 hover:text-red-400 transition-colors flex items-center gap-1 group">
                          {f.value} <span className="text-emerald-500 group-hover:text-red-400">&times;</span>
                        </button>
                      ))}
                      {filters.length > 0 && <button onClick={() => setFilters([])} className="text-[10px] text-neutral-500 hover:text-white underline decoration-dotted">Clear all</button>}
                    </div>
                 </div>
              </div>

              <div className="flex gap-2">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 bg-neutral-950/80 px-2 py-1 rounded border border-neutral-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Available
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 bg-neutral-950/80 px-2 py-1 rounded border border-neutral-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Locked
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 bg-neutral-950/80 px-2 py-1 rounded border border-neutral-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> Mine
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex-1 overflow-hidden">
            <InventoryTable 
              inventory={filteredInventory} 
              buyerWants={buyerWants}
              onClaim={handleClaim}
              onTrade={(item) => setActiveTradeItem(item)}
              onFilterValue={addFilter}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-6 shrink-0 min-w-[320px]">
          <div className="h-2/3">
            <MatchPanel inventory={inventory} buyerWants={buyerWants} />
          </div>
          <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg p-4 flex flex-col">
             <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">Recent Settlements</h3>
             <div className="flex-1 overflow-y-auto space-y-2 pr-1">
               {trades.map(trade => (
                 <div key={trade.id} className="text-[11px] bg-neutral-800/30 p-2 rounded flex justify-between items-center border border-neutral-800">
                    <div>
                      <div className="text-neutral-200 font-bold">{trade.quantityMt} MT {inventory.find(i => i.id === trade.inventoryId)?.productName || 'Stock'}</div>
                      <div className="text-neutral-500 uppercase text-[9px]">Settle: {trade.deliveryDate}</div>
                    </div>
                    <div className="text-emerald-400 font-mono">${(trade.finalPricePerMt * trade.quantityMt).toLocaleString()}</div>
                 </div>
               ))}
               {trades.length === 0 && <div className="text-neutral-600 text-xs italic text-center py-4">No recent settlements.</div>}
             </div>
          </div>
        </div>
      </main>

      {activeTradeItem && (
        <DealSheetModal 
          item={activeTradeItem} 
          buyerWants={buyerWants}
          onClose={() => setActiveTradeItem(null)}
          onSubmit={handleSubmitTrade}
        />
      )}

      {isAddingInventory && (
        <InventoryForm onAdd={addInventory} onClose={() => setIsAddingInventory(false)} />
      )}

      <style>{`
        @keyframes slide-in-right { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        .animate-slide-in-right { animation: slide-in-right 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string | number; icon: string }> = ({ label, value, icon }) => (
  <div className="flex items-center gap-3">
    <div className="text-lg">{icon}</div>
    <div>
      <div className="text-[10px] text-neutral-500 uppercase font-bold leading-none mb-1">{label}</div>
      <div className="text-sm font-bold text-neutral-200 leading-none">{value}</div>
    </div>
  </div>
);

export default App;
