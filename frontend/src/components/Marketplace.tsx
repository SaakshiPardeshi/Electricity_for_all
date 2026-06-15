import React, { useState, useEffect } from 'react';
import { useApp, type Product, type Order } from '../context/AppContext';
import { GoogleMap } from './GoogleMap';
import { 
  Search, ShoppingCart, Heart, Eye, Percent, Trash2, 
  AlertTriangle, Truck, SlidersHorizontal, X, Star, Sparkles 
} from 'lucide-react';

export const Marketplace: React.FC = () => {
  const { 
    products, 
    cart, 
    orders, 
    wishlist, 
    savedAddresses, 
    bulkQuotationRequests,
    toggleWishlist, 
    addToCart, 
    removeFromCart, 
    placeOrder, 
    createBulkQuoteRequest,
    addAddress,
    location,
    user,
    googleMapsApiKey,
    setGoogleMapsApiKey,
    addLog 
  } = useApp();

  // View States
  const [search, setSearch] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Advanced Filters
  const [priceRange, setPriceRange] = useState<number>(50000);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<string>('All');
  const [sortOption, setSortOption] = useState<string>('popular');

  // Interactive panels
  const [activeDetailProduct, setActiveDetailProduct] = useState<Product | null>(null);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showBulkOrderTab, setShowBulkOrderTab] = useState(false);

  // Address picking
  const [checkoutAddressId, setCheckoutAddressId] = useState(savedAddresses[0]?.id || '');
  const [newAddrLabel, setNewAddrLabel] = useState('');
  const [newAddrLine, setNewAddrLine] = useState('');
  const [newAddrZip, setNewAddrZip] = useState('');
  const [newAddrCoords, setNewAddrCoords] = useState({ lat: 22.6328, lng: 75.7792 });
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);

  // Checkout states
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [saveForLater, setSaveForLater] = useState<Product[]>([]);

  // Bulk Negotiation request Form
  const [bulkProductSelect, setBulkProductSelect] = useState(products[0]?.id || '');
  const [bulkQty, setBulkQty] = useState('50');
  const [bulkTargetPrice, setBulkTargetPrice] = useState('');


  const categories = [
    'All', 'Switches', 'Wires & Cables', 'MCBs', 'Distribution Boards', 
    'Bulbs & LED Lights', 'Fans', 'Sockets & Plugs', 'Electrical Tools', 
    'Safety Equipment', 'Testers & Multimeters', 'PVC Pipes & Fittings', 
    'Circuit Components', 'Smart Home Devices', 'Inverters & Batteries', 
    'Solar Equipment', 'Transformers', 'Connectors', 'Fuses', 
    'Industrial Components', 'Others'
  ];

  // Distinct Brands dynamically
  const allBrands = Array.from(new Set(products.map(p => p.brand).filter(Boolean))) as string[];
  // Distinct Suppliers
  const allSuppliers = Array.from(new Set(products.map(p => p.vendorName)));

  // Autocomplete suggestions
  useEffect(() => {
    if (!search.trim()) {
      setSearchSuggestions([]);
      return;
    }
    const matches = products
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
      .map(p => p.name)
      .slice(0, 5);
    setSearchSuggestions(matches);
  }, [search, products]);

  // Filters logic
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                        (p.brand && p.brand.toLowerCase().includes(search.toLowerCase()));
    const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchPrice = p.price <= priceRange;
    const matchBrand = selectedBrands.length === 0 || (p.brand && selectedBrands.includes(p.brand));
    const matchStock = !inStockOnly || p.stock > 0;
    const matchSupplier = selectedSupplier === 'All' || p.vendorName === selectedSupplier;

    return matchSearch && matchCategory && matchPrice && matchBrand && matchStock && matchSupplier;
  });

  // Sorting logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOption === 'price-asc') return a.price - b.price;
    if (sortOption === 'price-desc') return b.price - a.price;
    if (sortOption === 'rating') return b.rating - a.rating;
    return 0; // popular/default
  });

  // Cart math
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  
  // Coupon logic
  let couponDiscount = 0;
  if (appliedCoupon === 'WELCOME10') couponDiscount = cartSubtotal * 0.10;
  if (appliedCoupon === 'BULKSUPER') couponDiscount = cartSubtotal * 0.15;
  const isElectrician = user?.role === 'Electrician';
  const roleDiscount = isElectrician ? cartSubtotal * 0.10 : 0; // 10% off for Electricians

  const deliveryCharges = emergencyMode ? 150 : cartSubtotal > 1000 ? 0 : 50;
  const gstTax = (cartSubtotal - couponDiscount - roleDiscount) * 0.18;
  const grandTotal = cartSubtotal - couponDiscount - roleDiscount + gstTax + deliveryCharges;

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'WELCOME10' || code === 'BULKSUPER') {
      setAppliedCoupon(code);
      addLog(`Applied coupon code: ${code}`);
    } else {
      alert('Invalid Coupon Code! Try WELCOME10 or BULKSUPER.');
    }
  };

  const handleCheckoutSubmit = () => {
    const addr = savedAddresses.find(a => a.id === checkoutAddressId);
    if (!addr) {
      alert('Please select or add a delivery address.');
      return;
    }

    placeOrder(isElectrician, {
      address: `${addr.label}: ${addr.addressLine}, PIN: ${addr.zip}`,
      emergencyMode,
      couponApplied: appliedCoupon,
      taxes: gstTax,
      deliveryCharges
    });

    setShowCheckoutModal(false);
    setAppliedCoupon('');
    setCouponCode('');
  };

  const handleViewProduct = (p: Product) => {
    setActiveDetailProduct(p);
  };

  const handleSaveForLater = (p: Product) => {
    removeFromCart(p.id);
    setSaveForLater(prev => [...prev.filter(item => item.id !== p.id), p]);
    addLog(`Moved "${p.name}" to Save for Later.`);
  };

  const handleMoveToCart = (p: Product) => {
    setSaveForLater(prev => prev.filter(item => item.id !== p.id));
    addToCart(p);
    addLog(`Moved "${p.name}" back to Cart.`);
  };

  const handleAddAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLabel.trim() || !newAddrLine.trim() || !newAddrZip.trim()) {
      alert('Please fill out all address fields.');
      return;
    }
    addAddress({
      label: newAddrLabel,
      addressLine: newAddrLine,
      city: location.city,
      state: location.state,
      zip: newAddrZip,
      lat: newAddrCoords.lat,
      lng: newAddrCoords.lng
    });
    setNewAddrLabel('');
    setNewAddrLine('');
    setNewAddrZip('');
    setShowAddAddressForm(false);
  };

  const handleBulkQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(bulkQty);
    const targetPrice = parseFloat(bulkTargetPrice);
    const selectedProd = products.find(p => p.id === bulkProductSelect);

    if (!selectedProd || isNaN(qty) || isNaN(targetPrice)) {
      alert('Please fill out negotiation quotation fields.');
      return;
    }

    createBulkQuoteRequest({
      productId: selectedProd.id,
      productName: selectedProd.name,
      quantity: qty,
      targetPrice,
      supplierId: selectedProd.vendorName,
      supplierName: selectedProd.vendorName,
      customerName: user?.name || 'Saakshi'
    });

    setBulkTargetPrice('');
    addLog(`Submitted wholesale quote request for ${selectedProd.name}`);
  };

  const handleBrandToggle = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  return (
    <div className="space-y-6">
      
      {/* E-Commerce Search & Settings Bar */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950/40 px-2.5 py-1 rounded border border-cyan-800/30">Supply Arena Marketplace</span>
            <h1 className="text-xl font-bold mt-1 text-white">Centralized Hyperlocal Procurement</h1>
            <p className="text-xs text-slate-400">
              Licensed local stores verified near <span className="font-semibold text-white">{location.colony}</span>.
            </p>
          </div>

          {/* Autocomplete Search input */}
          <div className="relative w-full md:w-80 z-20">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search components, wires, brands..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
            {showSuggestions && searchSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-1 bg-slate-950 border border-slate-850 rounded-lg shadow-xl divide-y divide-slate-900 max-h-48 overflow-y-auto z-30">
                {searchSuggestions.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSearch(item);
                      setShowSuggestions(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs text-slate-300 hover:bg-slate-900 transition-colors truncate"
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Maps API settings connector */}
        <div className="flex flex-wrap items-center gap-4 text-xs border-t border-slate-850 pt-3">
          <label className="text-slate-400 font-mono text-[10px] uppercase">Google Maps API Integration:</label>
          <input 
            type="password"
            placeholder="Input API key to override simulation..."
            value={googleMapsApiKey}
            onChange={(e) => setGoogleMapsApiKey(e.target.value)}
            className="bg-slate-950 border border-slate-850 rounded px-2.5 py-1 text-[10px] text-white focus:border-cyan-500 w-48 font-mono"
          />
          <span className="text-[10px] text-slate-500">
            {googleMapsApiKey ? '✓ Real Google Maps Mode Active' : 'ℹ Falling back to Interactive Canvas Simulation'}
          </span>
        </div>
      </div>

      {/* Categories Horizontal Banner */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setSelectedCategory(c)}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap border transition-all ${
              selectedCategory === c 
                ? 'bg-cyan-500 text-grid-dark border-cyan-400 shadow-cyan-glow' 
                : 'bg-slate-900 text-slate-400 border-slate-850 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Sidebar Filter Panel */}
        <div className="glass-card p-5 rounded-xl border border-slate-850 space-y-5 text-left h-fit">
          <div className="flex items-center justify-between border-b border-slate-850 pb-2.5">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
              Arena Filters
            </h3>
            <button 
              onClick={() => {
                setPriceRange(50000);
                setSelectedBrands([]);
                setInStockOnly(false);
                setSelectedSupplier('All');
                setSearch('');
              }}
              className="text-[10px] text-slate-400 hover:text-cyan-400 font-medium"
            >
              Reset All
            </button>
          </div>

          {/* Pricing slider */}
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between items-center text-slate-400 font-medium">
              <span>Max Price limit:</span>
              <span className="font-mono text-white font-bold">₹{priceRange.toLocaleString()}</span>
            </div>
            <input 
              type="range" 
              min={0} 
              max={50000} 
              step={100}
              value={priceRange} 
              onChange={(e) => setPriceRange(parseInt(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-900 h-1.5 rounded-lg cursor-pointer"
            />
          </div>

          {/* Sort selection */}
          <div className="space-y-1.5 text-xs">
            <label className="block text-slate-400 font-medium">Sort Catalog</label>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white text-xs focus:outline-none"
            >
              <option value="popular">Popularity / Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Average Customer Rating</option>
            </select>
          </div>

          {/* Brand Checklist */}
          <div className="space-y-2 text-xs">
            <label className="block text-slate-400 font-medium">Brand Filter</label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1 scrollbar-thin">
              {allBrands.map(brand => (
                <label key={brand} className="flex items-center gap-2 text-slate-300 hover:text-white cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={selectedBrands.includes(brand)}
                    onChange={() => handleBrandToggle(brand)}
                    className="accent-cyan-500 w-3.5 h-3.5 bg-slate-900 border-slate-800 rounded"
                  />
                  <span>{brand}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Supplier Dropdown */}
          <div className="space-y-1.5 text-xs">
            <label className="block text-slate-400 font-medium">Supplier Store</label>
            <select
              value={selectedSupplier}
              onChange={(e) => setSelectedSupplier(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white text-xs focus:outline-none"
            >
              <option value="All">All Suppliers</option>
              {allSuppliers.map(sup => (
                <option key={sup} value={sup}>{sup}</option>
              ))}
            </select>
          </div>

          {/* Availability Toggle */}
          <label className="flex items-center gap-2 text-xs text-slate-350 cursor-pointer select-none">
            <input 
              type="checkbox" 
              checked={inStockOnly} 
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-cyan-500 w-3.5 h-3.5 bg-slate-900 border-slate-800 rounded"
            />
            <span>Exclude Out-of-Stock items</span>
          </label>
        </div>

        {/* Product Catalog Display & Shopping Cart Desk */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Tab selections (Marketplace Catalog, Bulk Quotation, Wishlist) */}
          <div className="flex gap-2 border-b border-slate-850 pb-1.5">
            <button
              onClick={() => setShowBulkOrderTab(false)}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all ${
                !showBulkOrderTab 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Components Catalog ({sortedProducts.length})
            </button>
            <button
              onClick={() => setShowBulkOrderTab(true)}
              className={`pb-2.5 px-4 text-xs font-bold border-b-2 transition-all ${
                showBulkOrderTab 
                  ? 'border-cyan-400 text-cyan-400' 
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              Electrician Bulk Quote Requests ({bulkQuotationRequests.length})
            </button>
          </div>

          {!showBulkOrderTab ? (
            /* Catalog layout */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Product Cards Grid */}
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sortedProducts.length === 0 ? (
                  <p className="text-xs text-slate-500 col-span-2 py-12 text-center">No products matching the active filters.</p>
                ) : (
                  sortedProducts.map((p) => {
                    const isBookmarked = wishlist.includes(p.id);
                    const discountRate = p.price > 1000 ? 15 : 5;
                    const originalPrice = p.price * (1 + discountRate / 100);

                    return (
                      <div 
                        key={p.id} 
                        className="glass-card p-4 rounded-xl border border-slate-850 hover:border-slate-800 hover:scale-[1.02] hover:shadow-cyan-glow transition-all flex flex-col justify-between group relative"
                      >
                        {/* Discount Badge */}
                        <span className="absolute top-3 left-3 text-[8.5px] bg-rose-500/10 text-rose-400 border border-rose-500/25 px-2 py-0.5 rounded font-mono font-bold">
                          -{discountRate}% OFF
                        </span>

                        {/* Wishlist Button */}
                        <button
                          onClick={() => toggleWishlist(p.id)}
                          className="absolute top-3 right-3 p-1.5 bg-slate-900 border border-slate-800 rounded-full text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-all z-10"
                        >
                          <Heart className={`w-3.5 h-3.5 ${isBookmarked ? 'text-rose-500 fill-rose-500' : ''}`} />
                        </button>

                        <div className="space-y-3">
                          {/* Image box with Zoom Effect */}
                          <div className="w-full h-32 bg-slate-950/60 rounded-lg border border-slate-900 flex items-center justify-center p-3 overflow-hidden relative">
                            <img 
                              src={p.imageUrl} 
                              alt={p.name} 
                              className="h-full object-contain max-w-[120px] transition-transform duration-300 group-hover:scale-110" 
                            />
                            {p.stock <= 5 && (
                              <span className="absolute bottom-1.5 right-1.5 text-[8px] bg-rose-950/80 border border-rose-800 text-rose-300 font-bold px-1.5 rounded font-mono">
                                {p.stock === 0 ? 'Out of Stock' : `Only ${p.stock} left!`}
                              </span>
                            )}
                          </div>

                          <div className="text-left space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="text-[8.5px] uppercase font-bold text-slate-500 font-mono tracking-wider">{p.brand} • {p.category}</span>
                              <span className="text-[9px] font-mono text-cyan-400">{p.vendorDistanceMiles} mi away</span>
                            </div>
                            
                            <h3 className="font-bold text-white text-sm leading-snug truncate" title={p.name}>{p.name}</h3>
                            
                            {/* Star ratings */}
                            <div className="flex items-center gap-1 text-[10px] text-amber-400">
                              <div className="flex gap-0.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} className={`w-2.5 h-2.5 ${i < Math.floor(p.rating) ? 'fill-amber-400 stroke-none' : 'text-slate-700'}`} />
                                ))}
                              </div>
                              <span className="font-bold text-white mt-0.5">{p.rating}</span>
                              <span className="text-slate-500">({p.reviews.length})</span>
                            </div>
                            
                            <p className="text-[9px] text-slate-500">Supplier: <span className="font-medium text-slate-400">{p.vendorName}</span></p>
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-900">
                          <div className="text-left">
                            <span className="text-[9px] text-slate-500 block font-mono">Deal Price:</span>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-sm text-white font-mono">₹{p.price.toLocaleString()}</span>
                              <span className="text-[10px] text-slate-500 line-through font-mono">₹{originalPrice.toFixed(0)}</span>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleViewProduct(p)}
                              className="p-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                              title="Product Specs Detail"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => addToCart(p)}
                              className="bg-cyan-500 text-grid-dark font-bold text-[10.5px] px-3 py-2 rounded-lg hover:bg-cyan-400 hover:shadow-cyan-glow transition-all active:scale-[0.96]"
                              disabled={p.stock <= 0}
                            >
                              Add to Cart
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right panel: Checkout Cart & In-Transit dispatches map */}
              <div className="space-y-6">
                
                {/* Checkout Cart Drawer */}
                <div className="glass-card p-5 rounded-xl border border-slate-850 space-y-4 text-left">
                  <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-slate-850 pb-2.5">
                    <span className="flex items-center gap-1.5">
                      <ShoppingCart className="w-4.5 h-4.5 text-cyan-400" />
                      Shopping Cart Desk
                    </span>
                    <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-cyan-400 font-mono">
                      {cart.length} ITEMS
                    </span>
                  </h3>

                  {cart.length === 0 ? (
                    <div className="space-y-4 py-4">
                      <p className="text-xs text-slate-500 text-center">Your shopping cart is empty.</p>
                      
                      {/* Save for later Shelf */}
                      {saveForLater.length > 0 && (
                        <div className="border-t border-slate-900 pt-3 space-y-2">
                          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wide font-mono block">Save for Later ({saveForLater.length})</span>
                          <div className="space-y-2">
                            {saveForLater.map(item => (
                              <div key={item.id} className="flex justify-between items-center text-[10.5px] p-2 bg-slate-900/40 rounded border border-slate-850">
                                <span className="text-white truncate max-w-[120px]">{item.name}</span>
                                <button 
                                  onClick={() => handleMoveToCart(item)}
                                  className="text-cyan-400 font-bold hover:underline"
                                >
                                  Move to Cart
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Cart products list */}
                      <div className="max-h-48 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
                        {cart.map((item) => (
                          <div key={item.product.id} className="flex justify-between items-center text-xs text-slate-300 bg-slate-950/40 p-2.5 rounded border border-slate-850">
                            <div className="text-left min-w-0 flex-1 mr-2">
                              <span className="font-semibold text-white block truncate" title={item.product.name}>{item.product.name}</span>
                              <span className="text-[10px] text-slate-500 font-mono">₹{item.product.price} × {item.quantity}</span>
                              
                              <button 
                                onClick={() => handleSaveForLater(item.product)}
                                className="text-[9.5px] text-cyan-400 font-medium hover:underline block mt-0.5"
                              >
                                Save for Later
                              </button>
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

                      {/* Math Summary */}
                      <div className="border-t border-slate-850 pt-2.5 space-y-1.5 text-xs text-slate-400">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span className="font-mono text-white">₹{cartSubtotal.toFixed(2)}</span>
                        </div>
                        {isElectrician && (
                          <div className="flex justify-between text-emerald-400 font-medium">
                            <span>Electrician discount (10%):</span>
                            <span className="font-mono">-₹{roleDiscount.toFixed(2)}</span>
                          </div>
                        )}
                        {appliedCoupon && (
                          <div className="flex justify-between text-emerald-400 font-medium">
                            <span>Coupon Discount ({appliedCoupon}):</span>
                            <span className="font-mono">-₹{couponDiscount.toFixed(2)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>GST (18%):</span>
                          <span className="font-mono text-white">₹{gstTax.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Hyperlocal Carrier Delivery:</span>
                          <span className="font-mono text-white">{deliveryCharges === 0 ? 'FREE' : `₹${deliveryCharges.toFixed(2)}`}</span>
                        </div>
                        
                        <div className="flex justify-between font-bold text-sm text-white pt-2 border-t border-slate-900">
                          <span>Total to Pay:</span>
                          <span className="font-mono text-cyan-400">₹{grandTotal.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Coupon Entry */}
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Coupon Code"
                          value={couponCode}
                          onChange={(e) => setCouponCode(e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-white focus:outline-none w-full"
                        />
                        <button 
                          onClick={handleApplyCoupon}
                          className="bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/30 text-cyan-400 px-3 py-1 rounded text-xs transition-colors shrink-0"
                        >
                          Apply
                        </button>
                      </div>

                      <button 
                        onClick={() => setShowCheckoutModal(true)}
                        className="w-full bg-cyan-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs hover:bg-cyan-400 hover:shadow-cyan-glow transition-all active:scale-[0.97] flex items-center justify-center gap-1.5"
                      >
                        <Truck className="w-4 h-4" />
                        Procure (10-Min Delivery)
                      </button>
                    </div>
                  )}
                </div>

                {/* Active Dispatches map & live router coordinates */}
                {orders.length > 0 && (
                  <div className="glass-card p-5 rounded-xl border border-slate-850 space-y-4 text-left">
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">Live Delivery Trackers</h3>
                    
                    <div className="space-y-4">
                      {orders.map((o) => (
                        <div 
                          key={o.id} 
                          onClick={() => setActiveTrackingOrder(o)}
                          className="p-3 bg-slate-950/60 rounded-xl border border-slate-850 hover:border-cyan-500/20 transition-all cursor-pointer space-y-2 relative"
                        >
                          <div className="flex justify-between items-center text-xs border-b border-slate-900 pb-2">
                            <div>
                              <span className="font-bold text-white block truncate max-w-[120px]">{o.productName}</span>
                              <span className="text-[9.5px] text-slate-500 font-mono">ID: {o.id}</span>
                            </div>
                            <span className={`text-[9.5px] px-2 py-0.5 rounded font-bold uppercase ${
                              o.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-400' :
                              o.status === 'Near Area' ? 'bg-orange-500/10 text-orange-400 animate-pulse' :
                              'bg-cyan-500/10 text-cyan-400'
                            }`}>
                              {o.status}
                            </span>
                          </div>

                          <div className="flex justify-between text-[10px] font-mono text-slate-400">
                            <span>ETA:</span>
                            <span className="text-cyan-400 font-bold">{o.status === 'Delivered' ? 'Arrived ✓' : `~${o.etaMinutes} mins`}</span>
                          </div>

                          <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden border border-slate-850">
                            <div 
                              className="h-full bg-cyan-400 transition-all duration-1000"
                              style={{ width: `${o.deliveryCoordinates.progress}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            /* Bulk Order Quotations Module */
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              
              {/* Submission Quotation Form */}
              <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4 h-fit">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Percent className="w-4.5 h-4.5 text-cyan-400" />
                  Request Bulk Quotation
                </h3>
                
                <form onSubmit={handleBulkQuoteSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Select Product</label>
                    <select
                      value={bulkProductSelect}
                      onChange={(e) => setBulkProductSelect(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white text-xs focus:outline-none"
                    >
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (₹{p.price}/unit)</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Target Quantity (Min 20)</label>
                    <input 
                      type="number" 
                      min={20}
                      value={bulkQty}
                      onChange={(e) => setBulkQty(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Electrician Target Price (₹ / unit)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. ₹1600"
                      value={bulkTargetPrice}
                      onChange={(e) => setBulkTargetPrice(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-cyan-500 hover:bg-cyan-400 text-grid-dark font-bold py-2.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4" />
                    Submit Quote Negotiation
                  </button>
                </form>
              </div>

              {/* Quotations status directory */}
              <div className="md:col-span-2 glass-card p-6 rounded-xl border border-slate-850 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Wholesale Quotation Requests History</h3>
                
                {bulkQuotationRequests.length === 0 ? (
                  <p className="text-xs text-slate-500 py-12 text-center">No quotation negotiations requested yet.</p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1 scrollbar-thin">
                    {bulkQuotationRequests.map((r) => (
                      <div key={r.id} className="p-4 bg-slate-950/60 border border-slate-850 rounded-xl space-y-3 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-bold text-white text-sm block">{r.productName}</span>
                            <span className="text-[10px] text-slate-500 font-mono">Request: {r.id} • Qty: {r.quantity} units</span>
                          </div>
                          <span className={`text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                            r.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                            r.status === 'countered' ? 'bg-amber-500/10 text-amber-400 animate-pulse' :
                            r.status === 'rejected' ? 'bg-rose-500/10 text-rose-400' :
                            'bg-slate-900 text-slate-400 border border-slate-800'
                          }`}>
                            {r.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 bg-slate-900/40 p-2.5 border border-slate-850 rounded font-mono text-[10px]">
                          <div>
                            <span className="text-slate-500">Target Price:</span>
                            <span className="text-white block font-bold">₹{r.targetPrice}/unit</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Supplier:</span>
                            <span className="text-white block font-medium truncate">{r.supplierName}</span>
                          </div>
                          {r.counterPrice && (
                            <div className="col-span-2 border-t border-slate-900 pt-1 text-amber-400">
                              <span>Supplier Counter Price Offer:</span>
                              <span className="font-bold ml-1 font-mono">₹{r.counterPrice}/unit</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Product Specification Detail Modal */}
      {activeDetailProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card max-w-xl w-full p-6 rounded-2xl glow-border-cyan relative space-y-4 max-h-[90vh] overflow-y-auto text-left">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
              <h3 className="font-bold text-white text-base">Product Specification Sheet</h3>
              <button onClick={() => setActiveDetailProduct(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Zoom image layout */}
              <div className="w-full bg-slate-950/60 rounded-xl border border-slate-900 p-4 flex items-center justify-center h-48 overflow-hidden group/zoom cursor-zoom-in relative">
                <img 
                  src={activeDetailProduct.imageUrl} 
                  alt={activeDetailProduct.name} 
                  className="h-full object-contain transition-transform duration-300 group-hover/zoom:scale-150" 
                />
                <span className="absolute bottom-2 left-2 text-[8px] text-slate-500 font-mono uppercase">Hover to Zoom image</span>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block font-mono">{activeDetailProduct.brand} • {activeDetailProduct.category}</span>
                  <h4 className="font-bold text-white text-lg leading-snug">{activeDetailProduct.name}</h4>
                </div>
                
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 stroke-none" />
                  <span className="font-bold text-white">{activeDetailProduct.rating} / 5.0</span>
                  <span className="text-slate-500">({activeDetailProduct.reviews.length} reviews)</span>
                </div>

                <div className="text-xl font-bold text-cyan-400 font-mono">
                  ₹{activeDetailProduct.price.toLocaleString()}
                </div>

                {/* Nearest Supplier recommendations (Task 5) */}
                <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg space-y-1">
                  <span className="text-[9.5px] font-bold text-emerald-400 block font-mono uppercase">Smart Supplier Recommendation:</span>
                  <p className="text-[10.5px] text-slate-350">
                    Buy from <strong className="text-white">{activeDetailProduct.vendorName}</strong>. Only <span className="font-mono text-cyan-400 font-bold">{activeDetailProduct.vendorDistanceMiles} miles</span> away. Delivers inside 10 minutes.
                  </p>
                </div>
              </div>

            </div>

            {/* Specifications table */}
            <div className="border-t border-slate-850 pt-4 space-y-2">
              <h4 className="text-xs font-bold text-white uppercase font-mono">Product Specifications</h4>
              <div className="border border-slate-850 rounded-lg overflow-hidden divide-y divide-slate-850 font-mono text-[10.5px]">
                {activeDetailProduct.specifications && Object.entries(activeDetailProduct.specifications).map(([key, val]) => (
                  <div key={key} className="grid grid-cols-2 p-2.5 bg-slate-900/20">
                    <span className="text-slate-500 font-semibold">{key}</span>
                    <span className="text-slate-200">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Frequently bought together (Task 2) */}
            <div className="border-t border-slate-850 pt-4 space-y-2">
              <h4 className="text-xs font-bold text-white uppercase font-mono">Frequently Bought Together</h4>
              <div className="flex items-center gap-3 overflow-x-auto pb-1.5 scrollbar-thin">
                {products
                  .filter(p => p.id !== activeDetailProduct.id && p.category === activeDetailProduct.category)
                  .slice(0, 2)
                  .map(rec => (
                    <button
                      key={rec.id}
                      onClick={() => handleViewProduct(rec)}
                      className="p-2.5 bg-slate-900 hover:bg-slate-850 rounded-lg border border-slate-800 text-left space-y-1 shrink-0 w-48 text-[11px] transition-colors"
                    >
                      <span className="font-bold text-white truncate block">{rec.name}</span>
                      <span className="font-mono text-cyan-400">₹{rec.price}</span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Detailed reviews */}
            <div className="border-t border-slate-850 pt-4 space-y-2.5">
              <h4 className="text-xs font-bold text-white uppercase font-mono">Verified Reviews</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto scrollbar-thin">
                {activeDetailProduct.reviewsDetail?.map((rev, i) => (
                  <div key={i} className="p-3 bg-slate-900/50 rounded-xl border border-slate-850 text-[11px] space-y-1">
                    <div className="flex justify-between items-center font-semibold text-[10px] text-slate-400">
                      <span className="text-slate-200">{rev.author}</span>
                      <span>{rev.date}</span>
                    </div>
                    <p className="text-slate-350 italic">"{rev.content}"</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 text-xs font-semibold pt-2">
              <button
                onClick={() => {
                  addToCart(activeDetailProduct);
                  setActiveDetailProduct(null);
                }}
                className="w-full bg-cyan-500 text-grid-dark py-2.5 rounded-lg hover:bg-cyan-400 hover:shadow-cyan-glow transition-all"
              >
                Add product to Checkout Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Drawer / Address modal */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card max-w-md w-full p-6 rounded-2xl glow-border-cyan relative space-y-5 text-left max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="flex justify-between items-center border-b border-slate-850 pb-2">
              <h3 className="font-bold text-white text-base">Select Delivery Coordinates</h3>
              <button onClick={() => setShowCheckoutModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              
              {/* Emergency mode trigger */}
              <div className="p-3.5 bg-rose-500/5 border border-rose-500/15 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-rose-400 font-bold block flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 animate-bounce" />
                    EMERGENCY ORDER MODE
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">5-Minute ultra priority courier dispatch dispatch (+₹150 fee).</p>
                </div>
                <input 
                  type="checkbox" 
                  checked={emergencyMode}
                  onChange={(e) => setEmergencyMode(e.target.checked)}
                  className="w-4.5 h-4.5 accent-rose-500 bg-slate-900 border-slate-800 rounded cursor-pointer"
                />
              </div>

              {/* Addresses checklist */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-slate-400 font-semibold uppercase font-mono text-[10px]">Saved Locations Address Book</label>
                  <button 
                    onClick={() => setShowAddAddressForm(!showAddAddressForm)}
                    className="text-[10px] text-cyan-400 hover:underline font-bold"
                  >
                    + Add New Address Pin
                  </button>
                </div>

                {showAddAddressForm ? (
                  /* Form to pin customized address */
                  <form onSubmit={handleAddAddressSubmit} className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl space-y-3">
                    <div>
                      <label className="block text-slate-500 mb-0.5">Location Label (e.g. Worksite, Home)</label>
                      <input 
                        type="text" 
                        placeholder="Home, Substation Alpha, Ind..."
                        value={newAddrLabel}
                        onChange={(e) => setNewAddrLabel(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-0.5">Address Details</label>
                      <input 
                        type="text" 
                        placeholder="Flat no, building, road landmark..."
                        value={newAddrLine}
                        onChange={(e) => setNewAddrLine(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-0.5">ZIP Code</label>
                      <input 
                        type="text" 
                        placeholder="452010"
                        value={newAddrZip}
                        onChange={(e) => setNewAddrZip(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white font-mono"
                        required
                      />
                    </div>

                    {/* Draggable Coordinates Selector Map */}
                    <div className="space-y-1">
                      <label className="block text-slate-500 mb-1">Pick Location Coordinates on Map</label>
                      <GoogleMap 
                        interactiveSelect={true}
                        onLocationSelect={(loc) => {
                          setNewAddrCoords({ lat: loc.lat, lng: loc.lng });
                          setNewAddrLine(loc.address);
                        }}
                        height="140px"
                      />
                    </div>

                    <div className="flex gap-2 pt-1 text-[10.5px]">
                      <button 
                        type="button" 
                        onClick={() => setShowAddAddressForm(false)}
                        className="w-1/2 bg-slate-950 border border-slate-800 text-slate-400 py-1.5 rounded"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="w-1/2 bg-cyan-500 text-grid-dark font-bold py-1.5 rounded"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-2">
                    {savedAddresses.map(addr => (
                      <label 
                        key={addr.id}
                        className={`p-3.5 bg-slate-950/60 border rounded-xl flex items-start gap-3 cursor-pointer transition-colors ${
                          checkoutAddressId === addr.id ? 'border-cyan-500 glow-border-cyan' : 'border-slate-850 hover:border-slate-800'
                        }`}
                      >
                        <input 
                          type="radio" 
                          name="checkout-addr"
                          checked={checkoutAddressId === addr.id}
                          onChange={() => setCheckoutAddressId(addr.id)}
                          className="accent-cyan-500 mt-1 cursor-pointer"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-white block">{addr.label}</span>
                          <span className="text-slate-400 mt-1 block truncate max-w-[280px]">{addr.addressLine}, {addr.city}</span>
                          <span className="text-[9.5px] text-slate-500 font-mono block mt-0.5">ZIP: {addr.zip} • Coords: {addr.lat.toFixed(4)}, {addr.lng.toFixed(4)}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>

            </div>

            <div className="flex gap-2 pt-2 text-xs font-semibold">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="w-1/3 bg-slate-900 border border-slate-800 text-slate-400 py-2.5 rounded-lg text-center"
              >
                Cancel
              </button>
              <button
                onClick={handleCheckoutSubmit}
                className="w-2/3 bg-emerald-500 hover:bg-emerald-400 text-grid-dark py-2.5 rounded-lg text-center font-bold"
              >
                Confirm & Place Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Order Tracking Modal Overlay */}
      {activeTrackingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card max-w-xl w-full p-6 rounded-2xl glow-border-cyan relative space-y-4 text-left">
            
            <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
              <h3 className="font-bold text-white text-base">Live Hyperlocal Carrier dispatch tracking</h3>
              <button onClick={() => setActiveTrackingOrder(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex justify-between items-start bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                <div>
                  <span className="font-bold text-white text-sm block">{activeTrackingOrder.productName}</span>
                  <span className="text-[10px] text-slate-500 font-mono">Order ID: {activeTrackingOrder.id}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 block">Status:</span>
                  <span className="font-bold text-cyan-400 uppercase">{activeTrackingOrder.status}</span>
                </div>
              </div>

              {/* Courier route simulation map wrapper */}
              {(() => {
                const productOfOrder = products.find(p => p.id === activeTrackingOrder.productId);
                const startLoc = productOfOrder?.supplierInfo || { lat: 22.6328 - 0.005, lng: 75.7792 - 0.005 };
                return (
                  <div className="rounded-xl overflow-hidden border border-slate-850 bg-slate-950">
                    <GoogleMap 
                      center={startLoc}
                      zoom={15}
                      markers={[
                        { id: 'supplier', position: startLoc, label: 'STORE', iconType: 'supplier' },
                        { id: 'delivery', position: {
                          lat: startLoc.lat + (22.6328 - startLoc.lat) * (activeTrackingOrder.deliveryCoordinates.progress / 100),
                          lng: startLoc.lng + (75.7792 - startLoc.lng) * (activeTrackingOrder.deliveryCoordinates.progress / 100),
                        }, label: 'RIDER', iconType: 'technician' }
                      ]}
                      routes={[
                        {
                          start: startLoc,
                          end: { lat: 22.6328, lng: 75.7792 }
                        }
                      ]}
                      height="220px"
                    />
                  </div>
                );
              })()}

              <div className="p-3 bg-slate-900 border border-slate-850 rounded-lg font-mono text-[10.5px] leading-relaxed text-slate-350 space-y-1">
                <p><strong>Assigned Courier Agent:</strong> {activeTrackingOrder.deliveryAgentName}</p>
                <p><strong>Rider coordinate progress:</strong> {activeTrackingOrder.deliveryCoordinates.progress}%</p>
                <p><strong>ETA remaining:</strong> {activeTrackingOrder.status === 'Delivered' ? 'Arrived ✓' : `${activeTrackingOrder.etaMinutes} minutes`}</p>
                <p><strong>Delivery Coordinates:</strong> {activeTrackingOrder.deliveryAddress}</p>
              </div>
            </div>

            <button 
              onClick={() => setActiveTrackingOrder(null)}
              className="w-full bg-slate-900 border border-slate-800 text-slate-300 py-2.5 rounded-lg font-semibold"
            >
              Close Live HUD Map
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
export default Marketplace;
