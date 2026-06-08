import React, { useState } from 'react';
import { useApp, type Product } from '../context/AppContext';
import { Search, ShoppingCart, Percent, Trash2, Clock, User, Star, Eye, X } from 'lucide-react';

export const Marketplace: React.FC = () => {
  const { products, cart, orders, addToCart, removeFromCart, placeOrder, location } = useApp();
  
  // States
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isContractor, setIsContractor] = useState(false);
  const [activeDetailProduct, setActiveDetailProduct] = useState<Product | null>(null);
  const [buyNowProduct, setBuyNowProduct] = useState<Product | null>(null);
  const [checkoutProcessing, setCheckoutProcessing] = useState(false);

  const categories = [
    'All',
    'Switches',
    'Wires & Cables',
    'MCBs',
    'Distribution Boards',
    'Bulbs & LED Lights',
    'Fans',
    'Sockets & Plugs',
    'Electrical Tools',
    'Safety Equipment',
    'Testers & Multimeters',
    'PVC Pipes & Fittings',
    'Circuit Components',
    'Smart Home Devices',
    'Inverters & Batteries',
    'Solar Equipment',
    'Transformers',
    'Connectors',
    'Fuses',
    'Industrial Components',
    'Others'
  ];

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const cartTotal = isContractor ? cartSubtotal * 0.90 : cartSubtotal;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    placeOrder(isContractor);
  };

  const handleBuyNowTrigger = (p: Product) => {
    setBuyNowProduct(p);
  };

  const handleConfirmBuyNow = () => {
    if (!buyNowProduct) return;
    setCheckoutProcessing(true);
    setTimeout(() => {
      setCheckoutProcessing(false);
      // Place order directly
      addToCart(buyNowProduct);
      placeOrder(isContractor);
      setBuyNowProduct(null);
    }, 1200);
  };

  // Recommendations: products in same category or adjacent
  const getRecommendations = (prod: Product) => {
    return products.filter(p => p.id !== prod.id && (p.category === prod.category || p.rating >= 4.8)).slice(0, 3);
  };

  return (
    <div className="space-y-6">
      
      {/* Search Header Banner */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-xl"></div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/30">SUPPLY ARENA</span>
          <h1 className="text-lg font-bold text-white mt-1">Hyperlocal Electrical E-Commerce Portal</h1>
          <p className="text-xs text-slate-400">
            Suppliers near <span className="font-semibold text-white">{location.colony}</span> verified. Guaranteed 10-minute delivery SLA.
          </p>
        </div>

        {/* Search Input bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search switches, transformers, multimeters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-3 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Horizontal Category selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCategory(c)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap transition-all border ${
              selectedCategory === c 
                ? 'bg-cyan-500 text-grid-dark border-cyan-400 shadow-cyan-glow' 
                : 'bg-slate-900 text-slate-400 border-slate-850 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Main portal grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Professional product cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredProducts.map((p) => (
            <div 
              key={p.id} 
              className="glass-card p-4 rounded-xl border border-slate-850 hover:border-slate-800 hover:scale-[1.01] transition-all flex flex-col justify-between group relative"
            >
              {/* Distance badge */}
              <span className="absolute top-3 right-3 text-[9px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full font-mono text-cyan-400 font-bold">
                {p.vendorDistanceMiles} mi away
              </span>

              <div className="space-y-3">
                {/* SVG Image container */}
                <div className="w-full h-32 bg-slate-950/60 rounded-lg border border-slate-900 flex items-center justify-center p-3">
                  <img src={p.imageUrl} alt={p.name} className="h-full object-contain max-w-[120px]" />
                </div>

                <div className="text-left space-y-1">
                  <span className="text-[9px] uppercase font-bold text-slate-500 font-mono tracking-wider">{p.category}</span>
                  <h3 className="font-bold text-white text-sm leading-snug truncate" title={p.name}>{p.name}</h3>
                  
                  {/* Star rating */}
                  <div className="flex items-center gap-1 text-[10px] text-amber-400">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                    <span className="font-bold text-white mt-0.5">{p.rating}</span>
                    <span className="text-slate-500">({p.reviews.length} reviews)</span>
                  </div>
                  
                  <p className="text-[9px] text-slate-500">Supplier: <span className="font-medium text-slate-400">{p.vendorName}</span></p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-900">
                <div className="text-left">
                  <span className="text-[9px] text-slate-500 block">PRICE</span>
                  <span className="font-bold text-sm text-white font-mono">₹{p.price.toLocaleString()}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setActiveDetailProduct(p)}
                    className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleBuyNowTrigger(p)}
                    className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-cyan-400 font-bold text-[10px] px-2.5 py-1.5 rounded transition-all active:scale-[0.96]"
                    disabled={p.stock <= 0}
                  >
                    Buy Now
                  </button>
                  <button 
                    onClick={() => addToCart(p)}
                    className="bg-emerald-500 text-grid-dark font-bold text-[10px] px-2.5 py-1.5 rounded hover:bg-emerald-400 transition-all active:scale-[0.96]"
                    disabled={p.stock <= 0}
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          ))}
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
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                  {cart.map((item) => (
                    <div key={item.product.id} className="flex justify-between items-center text-xs text-slate-300 bg-slate-950/40 p-2 rounded border border-slate-850">
                      <div className="text-left">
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
                    Contractor Account (10% Off)
                  </span>
                  <input 
                    type="checkbox" 
                    checked={isContractor}
                    onChange={(e) => setIsContractor(e.target.checked)}
                    className="w-4 h-4 accent-cyan-500 bg-slate-900 border-slate-800 rounded cursor-pointer"
                  />
                </div>

                <div className="border-t border-slate-850 pt-2.5 space-y-1.5 text-xs text-slate-450">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-mono text-white">₹{cartSubtotal.toFixed(2)}</span>
                  </div>
                  {isContractor && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Contractor Discount:</span>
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
                      <div className="text-left">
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

      {/* Product Detail Modal (1) */}
      {activeDetailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card max-w-lg w-full p-6 rounded-2xl glow-border-cyan relative space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
              <h3 className="font-bold text-white text-base">Product Specifications</h3>
              <button onClick={() => setActiveDetailProduct(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="w-full h-40 bg-slate-950/60 rounded-lg flex items-center justify-center border border-slate-900 p-4">
                <img src={activeDetailProduct.imageUrl} alt={activeDetailProduct.name} className="h-full object-contain" />
              </div>
              <div className="space-y-3.5 text-xs text-left">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-mono">{activeDetailProduct.category}</span>
                  <h4 className="font-bold text-white text-base leading-snug">{activeDetailProduct.name}</h4>
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 stroke-none" />
                  <span className="font-bold text-white">{activeDetailProduct.rating} / 5.0</span>
                </div>
                <div className="font-mono">
                  <p><strong>Supplier:</strong> {activeDetailProduct.vendorName} ({activeDetailProduct.vendorDistanceMiles} miles)</p>
                  <p className="mt-1"><strong>Stock Status:</strong> {activeDetailProduct.stock} units available</p>
                </div>
                <div className="text-lg font-bold text-cyan-400 font-mono">
                  ₹{activeDetailProduct.price.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Customer reviews */}
            <div className="border-t border-slate-850 pt-3 text-left">
              <h4 className="text-xs font-bold text-white uppercase mb-2">Verified Reviews</h4>
              <div className="space-y-2 max-h-24 overflow-y-auto">
                {activeDetailProduct.reviews.map((rev, i) => (
                  <div key={i} className="p-2.5 bg-slate-900/40 rounded border border-slate-850 text-[10px] text-slate-300 italic">
                    "{rev}"
                  </div>
                ))}
              </div>
            </div>

            {/* Product recommendations */}
            <div className="border-t border-slate-850 pt-3 text-left">
              <h4 className="text-xs font-bold text-white uppercase mb-2">Electricians Also Bought</h4>
              <div className="grid grid-cols-3 gap-2">
                {getRecommendations(activeDetailProduct).map((rec) => (
                  <button
                    key={rec.id}
                    onClick={() => {
                      setActiveDetailProduct(rec);
                    }}
                    className="p-2 bg-slate-900 hover:bg-slate-850 rounded border border-slate-800 text-left space-y-1 block w-full transition-colors group"
                  >
                    <span className="text-[8px] uppercase text-slate-500 block font-mono truncate">{rec.category}</span>
                    <span className="text-[9px] text-white font-bold block truncate group-hover:text-cyan-400">{rec.name}</span>
                    <span className="text-[9px] font-mono text-slate-400 block">₹{rec.price}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 font-semibold text-xs pt-2">
              <button
                onClick={() => {
                  addToCart(activeDetailProduct);
                  setActiveDetailProduct(null);
                }}
                className="w-1/2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white py-2.5 rounded-lg"
              >
                Add to Cart
              </button>
              <button
                onClick={() => {
                  handleBuyNowTrigger(activeDetailProduct);
                  setActiveDetailProduct(null);
                }}
                className="w-1/2 bg-cyan-500 hover:bg-cyan-400 text-grid-dark py-2.5 rounded-lg"
              >
                Instant Buy Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Buy Now Instant Checkout Modal (1) */}
      {buyNowProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl glow-border-cyan space-y-4">
            <h3 className="font-bold text-white text-base">Instant Buy Now Checkout</h3>
            
            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-900 flex items-center gap-3">
              <img src={buyNowProduct.imageUrl} alt="" className="w-10 h-10 object-contain shrink-0" />
              <div className="text-left text-xs min-w-0">
                <span className="font-bold text-white block truncate">{buyNowProduct.name}</span>
                <span className="font-mono text-cyan-400">₹{buyNowProduct.price}</span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-left">
              <p><strong>Deliver Coordinates:</strong> {location.colony}, {location.city}</p>
              <p><strong>Delivery SLA:</strong> Ultra-fast 10-minute carrier dispatch</p>
              <p><strong>Supplier Assigned:</strong> {buyNowProduct.vendorName} ({buyNowProduct.vendorDistanceMiles} miles)</p>
            </div>

            <div className="flex gap-2 pt-2 text-xs font-semibold">
              <button
                onClick={() => setBuyNowProduct(null)}
                className="w-1/2 bg-slate-900 border border-slate-800 text-slate-400 py-2.5 rounded-lg"
                disabled={checkoutProcessing}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmBuyNow}
                className="w-1/2 bg-emerald-500 hover:bg-emerald-400 text-grid-dark py-2.5 rounded-lg flex items-center justify-center gap-1.5"
                disabled={checkoutProcessing}
              >
                {checkoutProcessing ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-grid-dark border-t-transparent rounded-full animate-spin"></span>
                    Routing...
                  </>
                ) : (
                  'Confirm Order'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
