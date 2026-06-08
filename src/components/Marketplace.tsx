import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShoppingBag, Search, ShoppingCart, Percent, Trash2, Clock, User } from 'lucide-react';

export const Marketplace: React.FC = () => {
  const { products, cart, orders, addToCart, removeFromCart, placeOrder } = useApp();
  
  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isContractor, setIsContractor] = useState(false);

  const categories = ['All', 'Wires', 'Switches', 'MCBs', 'Tools', 'Safety Gear', 'Meters'];

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartTotal = isContractor ? cartSubtotal * 0.90 : cartSubtotal; // 10% bulk discount

  const handleCheckout = () => {
    if (cart.length === 0) return;
    placeOrder(isContractor);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-400" />
            Hyperlocal Supply Arena
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse components and tools from verified local suppliers. Ultra-fast 10-minute delivery direct to site.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Product listings & search */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Search and Category Filters */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search wires, MCBs, safety tools..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-900 border border-slate-850 rounded-lg py-2.5 pl-10 pr-3.5 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            
            {/* Category horizontal scrolls */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedCategory(c)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === c ? 'bg-cyan-500 text-grid-dark' : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-850'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Product grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProducts.map((p) => (
              <div 
                key={p.id} 
                className="glass-card p-4 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-400 font-medium">
                      {p.category}
                    </span>
                    <span className="text-xs font-semibold text-emerald-400 font-mono">
                      {p.stock > 0 ? `${p.stock} in stock` : 'Out of Stock'}
                    </span>
                  </div>
                  <h3 className="font-bold text-white text-sm mt-2.5 leading-snug">{p.name}</h3>
                  <p className="text-[10px] text-slate-500 mt-1 font-mono">
                    Supplier: {p.vendorName} ({p.vendorDistanceMiles} miles away)
                  </p>
                </div>

                <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-900">
                  <span className="font-bold text-base text-white font-mono">₹{p.price.toFixed(2)}</span>
                  <button 
                    onClick={() => addToCart(p)}
                    className="bg-emerald-500 text-grid-dark font-bold text-xs px-3.5 py-1.5 rounded hover:bg-emerald-400 transition-all active:scale-[0.96]"
                    disabled={p.stock <= 0}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Cart Desk & Order Dispatch Telemetry */}
        <div className="space-y-6">
          
          {/* Checkout Cart */}
          <div className="glass-card p-5 rounded-xl border border-slate-850 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-850 pb-2.5">
              <ShoppingCart className="w-4.5 h-4.5 text-cyan-400" />
              Arena Checkout Desk
            </h3>

            {cart.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">Your shopping cart is empty.</p>
            ) : (
              <div className="space-y-3">
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex justify-between items-center text-xs text-slate-300 bg-slate-950/40 p-2 rounded border border-slate-850">
                      <div>
                        <span className="font-semibold text-white block truncate max-w-[150px]">{item.product.name}</span>
                        <span className="text-[10px] text-slate-500 font-mono">₹{item.product.price} × {item.quantity}</span>
                      </div>
                      <button 
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Bulk pricing contractor switch */}
                <div className="flex items-center justify-between p-2.5 bg-slate-900 border border-slate-850 rounded-lg text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-slate-300">
                    <Percent className="w-4 h-4 text-cyan-400" />
                    Contractor Account
                  </span>
                  <input 
                    type="checkbox" 
                    checked={isContractor}
                    onChange={(e) => setIsContractor(e.target.checked)}
                    className="w-4 h-4 accent-cyan-500 bg-slate-900 border-slate-800 rounded cursor-pointer"
                  />
                </div>

                <div className="border-t border-slate-850 pt-2.5 space-y-1.5 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-mono text-white">₹{cartSubtotal.toFixed(2)}</span>
                  </div>
                  {isContractor && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Contractor Discount (10%):</span>
                      <span className="font-mono">-₹{(cartSubtotal * 0.10).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-white pt-1.5 border-t border-slate-900">
                    <span>Grand Total:</span>
                    <span className="font-mono text-cyan-400">₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  className="w-full bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
                >
                  <Clock className="w-4 h-4" />
                  Order (10-Minute Delivery SLA)
                </button>
              </div>
            )}
          </div>

          {/* Active Orders Tracker */}
          {orders.length > 0 && (
            <div className="glass-card p-5 rounded-xl border border-slate-850 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Live Delivery Trackers</h3>
              
              <div className="space-y-4">
                {orders.map((o) => (
                  <div key={o.id} className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 space-y-3">
                    <div className="flex justify-between items-start text-xs border-b border-slate-900 pb-2">
                      <div>
                        <span className="font-bold text-white block truncate max-w-[150px]">{o.productName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">ID: {o.id}</span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        o.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-400' :
                        o.status === 'Near Area' ? 'bg-orange-500/10 text-orange-400 animate-pulse' :
                        'bg-cyan-500/10 text-cyan-400'
                      }`}>
                        {o.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
                        <span>Delivery ETA:</span>
                        <span className="font-bold text-cyan-400">{o.status === 'Delivered' ? 'Arrived ✓' : `~${o.etaMinutes} mins remaining`}</span>
                      </div>

                      {/* Route Progress bar */}
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-850">
                        <div 
                          className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-1000"
                          style={{ width: `${o.deliveryCoordinates.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {o.status !== 'Delivered' && (
                      <div className="text-[9px] text-slate-500 flex items-center justify-between border-t border-slate-900 pt-2">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3 text-cyan-400" />
                          Rider: {o.deliveryAgentName}
                        </span>
                        <span className="font-mono">10m Hyperlocal Contract</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
