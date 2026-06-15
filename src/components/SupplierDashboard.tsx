import React, { useState } from 'react';
import { useApp, type Product } from '../context/AppContext';
import { GoogleMap } from './GoogleMap';
import { Building2, PlusCircle, Tag, ShoppingBag, Edit3, DollarSign, Percent } from 'lucide-react';

export const SupplierDashboard: React.FC = () => {
  const {
    user,
    products,
    orders,
    bulkQuotationRequests,
    updateBulkQuoteStatus,
    supplierCoverageRadius,
    setSupplierCoverageRadius,
    supplierLocation,
    setSupplierLocation,
    addSupplierProduct,
    updateSupplierProductStock,
    updateOrderStatus,
    addLog
  } = useApp();

  // Product Upload Form
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<Product['category']>('Switches');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  const [newProdSpecs, setNewProdSpecs] = useState('');

  // Stock editor
  const [editingProdId, setEditingProdId] = useState<string | null>(null);
  const [editingStockVal, setEditingStockVal] = useState('');

  // Bulk counter price state
  const [counterPriceState, setCounterPriceState] = useState<{ [reqId: string]: string }>({});

  const supplierProducts = products.filter(p => p.vendorName === user?.name || p.vendorName === 'Apex Electricals');
  const supplierOrders = orders.filter(o => o.supplierName === user?.name || o.supplierName === 'Apex Electricals');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdPrice || !newProdStock) {
      alert('Please fill out product upload details.');
      return;
    }

    const price = parseFloat(newProdPrice);
    const stock = parseInt(newProdStock);

    const specsMap: { [key: string]: string } = {};
    if (newProdSpecs.trim()) {
      newProdSpecs.split(',').forEach(pair => {
        const parts = pair.split(':');
        if (parts[0] && parts[1]) {
          specsMap[parts[0].trim()] = parts[1].trim();
        }
      });
    }

    const mockImg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="60" x="20" y="20" rx="4" fill="%2306b6d4" stroke="%23cbd5e1" stroke-width="2"/%3E%3Ccircle cx="50" cy="50" r="10" fill="%23ffffff"/%3E%3C/svg%3E';

    addSupplierProduct({
      id: 'SUP-P' + Math.floor(1000 + Math.random() * 9000),
      name: newProdName,
      category: newProdCategory,
      price,
      stock,
      vendorName: user?.name || 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.8,
      reviews: ['Self-uploaded item.'],
      imageUrl: mockImg,
      brand: newProdBrand || 'Generic Brand',
      availability: stock > 0,
      specifications: {
        'Warranty': '1 Year',
        ...specsMap
      },
      supplierInfo: {
        name: user?.name || 'Apex Electricals',
        rating: 4.8,
        distance: 0.3,
        lat: supplierLocation.lat,
        lng: supplierLocation.lng
      }
    });

    setNewProdName('');
    setNewProdBrand('');
    setNewProdPrice('');
    setNewProdStock('');
    setNewProdSpecs('');
    addLog(`Uploaded new product catalog entry: ${newProdName}`);
  };

  const handleUpdateStockSubmit = (prodId: string) => {
    const stock = parseInt(editingStockVal);
    if (isNaN(stock)) return;
    updateSupplierProductStock(prodId, stock);
    setEditingProdId(null);
    setEditingStockVal('');
  };

  const handleDispatchOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'Dispatched');
    addLog(`Order ID: ${orderId} status toggled: Dispatched. Delivery agent in transit.`);
  };

  const handleDeliverOrder = (orderId: string) => {
    updateOrderStatus(orderId, 'Delivered');
    addLog(`Order ID: ${orderId} marked as Delivered.`);
  };

  // Quotes management handlers
  const handleQuoteCounter = (reqId: string) => {
    const counterPrice = parseFloat(counterPriceState[reqId] || '0');
    if (!counterPrice || isNaN(counterPrice)) {
      alert('Please enter a valid counter offer price.');
      return;
    }
    updateBulkQuoteStatus(reqId, 'countered', counterPrice);
  };

  const totalEarnings = supplierOrders
    .filter(o => o.status === 'Delivered')
    .reduce((sum, o) => sum + o.totalPaid, 0);

  // Generate markers list for Active Delivery dispatches
  const mapMarkers = [
    { id: 'supplier', position: supplierLocation, label: 'STORE', iconType: 'supplier' as const },
    ...supplierOrders
      .filter(o => o.status === 'Dispatched' || o.status === 'Near Area')
      .map((o) => ({
        id: o.id,
        // Mock a route location coordinates offset based on delivery progress
        position: {
          lat: supplierLocation.lat + (22.6328 - supplierLocation.lat) * (o.deliveryCoordinates.progress / 100),
          lng: supplierLocation.lng + (75.7792 - supplierLocation.lng) * (o.deliveryCoordinates.progress / 100),
        },
        label: `Rider: ${o.id.slice(0, 5)}`,
        iconType: 'technician' as const
      }))
  ];

  return (
    <div className="space-y-6">
      
      {/* Banner HUD */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/20">Supplier Operations Panel</span>
          <h1 className="text-xl font-bold mt-2 text-white">Console: {user?.name}</h1>
          <p className="text-xs text-slate-400">Locality: {user?.locality} • Territory coordinates: {supplierLocation.lat.toFixed(4)}, {supplierLocation.lng.toFixed(4)}</p>
        </div>
        
        {/* KPI blocks */}
        <div className="flex gap-3 text-xs">
          <div className="px-4 py-2.5 bg-slate-900 border border-slate-850 rounded-xl text-center">
            <span className="text-[9px] text-slate-500 block uppercase font-mono">Revenue Earned</span>
            <span className="text-sm font-bold text-white font-mono flex items-center gap-0.5 mt-0.5">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              ₹{totalEarnings.toLocaleString()}
            </span>
          </div>
          <div className="px-4 py-2.5 bg-slate-900 border border-slate-850 rounded-xl text-center">
            <span className="text-[9px] text-slate-500 block uppercase font-mono">Dispatched orders</span>
            <span className="text-sm font-bold text-cyan-400 font-mono mt-0.5 block">
              {supplierOrders.filter(o => o.status !== 'Delivered').length} Active
            </span>
          </div>
        </div>
      </div>

      {/* Coverage Circles & Dispatch Route Coordinates Mapping */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map Circle coverage settings */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Building2 className="w-4.5 h-4.5 text-cyan-400" />
            Coverage Radius Map
          </h3>
          <p className="text-[10px] text-slate-400 leading-normal">
            Drag the slider to adjust your hyperlocal 10-minute delivery coverage area radius. Drag the map center or click map to reposition your warehouse GPS coordinates.
          </p>

          <div className="rounded-lg overflow-hidden border border-slate-850 bg-slate-950">
            <GoogleMap 
              center={supplierLocation}
              zoom={13}
              interactiveSelect={true}
              onLocationSelect={(loc) => {
                setSupplierLocation({ lat: loc.lat, lng: loc.lng });
              }}
              coverageCenter={supplierLocation}
              coverageRadius={supplierCoverageRadius}
              markers={mapMarkers}
              height="200px"
            />
          </div>

          <div className="space-y-1.5 text-xs text-left">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Coverage Radius:</span>
              <span className="font-mono text-cyan-400 font-bold">{supplierCoverageRadius} Miles</span>
            </div>
            <input 
              type="range" 
              min={1} 
              max={15} 
              step={0.5}
              value={supplierCoverageRadius} 
              onChange={(e) => setSupplierCoverageRadius(parseFloat(e.target.value))}
              className="w-full accent-cyan-500 bg-slate-900 h-1.5 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Order Dispatch Dashboard */}
        <div className="lg:col-span-2 glass-card p-6 rounded-xl border border-slate-850 space-y-4 text-left">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <ShoppingBag className="w-4.5 h-4.5 text-cyan-400" />
            Incoming & Active In-Transit Orders
          </h3>

          {supplierOrders.length === 0 ? (
            <p className="text-xs text-slate-500 py-12 text-center">No client orders assigned to your company yet.</p>
          ) : (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
              {supplierOrders.map((o) => (
                <div key={o.id} className="p-3.5 bg-slate-950/40 border border-slate-850 rounded-xl space-y-3 text-xs">
                  <div className="flex justify-between items-start border-b border-slate-900 pb-2">
                    <div>
                      <span className="font-bold text-white text-sm block">{o.productName}</span>
                      <span className="text-[10px] text-slate-500 font-mono">ID: {o.id} • Qty: {o.quantity} units</span>
                    </div>
                    
                    <span className={`text-[9.5px] px-2 py-0.5 rounded font-bold uppercase ${
                      o.status === 'Delivered' ? 'bg-emerald-500/10 text-emerald-400' :
                      o.status === 'Dispatched' ? 'bg-cyan-500/10 text-cyan-400 animate-pulse' :
                      'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}>
                      {o.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                    <div>
                      <span className="text-slate-500 font-mono block">Delivery Address:</span>
                      <span className="text-white truncate block max-w-[200px]" title={o.deliveryAddress}>{o.deliveryAddress}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-mono block">Grand Total Paid:</span>
                      <span className="text-white font-bold font-mono">₹{o.totalPaid.toLocaleString()}</span>
                    </div>
                  </div>

                  {o.status !== 'Delivered' && (
                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-900">
                      {o.status === 'Processing' && (
                        <button
                          onClick={() => handleDispatchOrder(o.id)}
                          className="bg-cyan-500 hover:bg-cyan-400 text-grid-dark font-bold px-3 py-1 rounded text-[10px] transition-all"
                        >
                          Dispatch Rider (GPS Track)
                        </button>
                      )}
                      {o.status === 'Dispatched' && (
                        <button
                          onClick={() => handleDeliverOrder(o.id)}
                          className="bg-emerald-500 hover:bg-emerald-400 text-grid-dark font-bold px-3 py-1 rounded text-[10px] transition-all"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Catalog Manager & Quotations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload Form */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4 text-left">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <PlusCircle className="w-4.5 h-4.5 text-cyan-400" />
            Upload New Product
          </h3>
          
          <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Product Name</label>
              <input 
                type="text" 
                placeholder="e.g. Havells 3-Core Flexible Cable 100m"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Category</label>
                <select 
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value as Product['category'])}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none"
                >
                  <option value="Switches">Switches</option>
                  <option value="Wires & Cables">Wires & Cables</option>
                  <option value="MCBs">MCBs</option>
                  <option value="Distribution Boards">Distribution Boards</option>
                  <option value="Bulbs & LED Lights">Bulbs & LED Lights</option>
                  <option value="Fans">Fans</option>
                  <option value="Sockets & Plugs">Sockets & Plugs</option>
                  <option value="Electrical Tools">Electrical Tools</option>
                  <option value="Safety Equipment">Safety Equipment</option>
                  <option value="Testers & Multimeters">Testers & Multimeters</option>
                  <option value="PVC Pipes & Fittings">Conduits & PVC</option>
                  <option value="Circuit Components">Circuit Parts</option>
                  <option value="Smart Home Devices">Smart Home</option>
                  <option value="Inverters & Batteries">Inverters</option>
                  <option value="Solar Equipment">Solar Gear</option>
                  <option value="Transformers">Transformers</option>
                  <option value="Connectors">Connectors</option>
                  <option value="Fuses">Fuses</option>
                  <option value="Industrial Components">Industrial</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Brand</label>
                <input 
                  type="text" 
                  placeholder="e.g. Havells"
                  value={newProdBrand}
                  onChange={(e) => setNewProdBrand(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-400 mb-1">Price (₹)</label>
                <input 
                  type="number" 
                  placeholder="₹850"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Initial Stock</label>
                <input 
                  type="number" 
                  placeholder="40"
                  value={newProdStock}
                  onChange={(e) => setNewProdStock(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Specs (Comma separated: Key:Value)</label>
              <input 
                type="text" 
                placeholder="Voltage:230V, Current:16A, Length:90m"
                value={newProdSpecs}
                onChange={(e) => setNewProdSpecs(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-grid-dark font-bold py-2 rounded transition-all flex items-center justify-center gap-1"
            >
              <PlusCircle className="w-4 h-4" />
              Upload Product Catalog
            </button>
          </form>
        </div>

        {/* Supplier Inventory lists */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4 text-left">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Tag className="w-4.5 h-4.5 text-cyan-400" />
            Uploaded Products Inventory
          </h3>
          
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 scrollbar-thin text-xs">
            {supplierProducts.map((p) => (
              <div key={p.id} className="p-2.5 bg-slate-950/40 border border-slate-850 rounded-lg flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <span className="font-bold text-white block truncate" title={p.name}>{p.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">Price: ₹{p.price.toLocaleString()} • Brand: {p.brand || 'N/A'}</span>
                </div>

                <div className="shrink-0 text-right">
                  {editingProdId === p.id ? (
                    <div className="flex items-center gap-1">
                      <input 
                        type="number" 
                        value={editingStockVal}
                        onChange={(e) => setEditingStockVal(e.target.value)}
                        className="w-12 bg-slate-900 border border-cyan-500 text-white text-[10px] p-0.5 rounded text-center"
                        placeholder="Stock"
                      />
                      <button 
                        onClick={() => handleUpdateStockSubmit(p.id)}
                        className="px-1.5 py-0.5 bg-cyan-500 text-grid-dark rounded text-[9px] font-bold"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold font-mono ${p.stock <= 5 ? 'text-rose-400' : 'text-slate-300'}`}>
                        {p.stock} units
                      </span>
                      <button 
                        onClick={() => {
                          setEditingProdId(p.id);
                          setEditingStockVal(p.stock.toString());
                        }}
                        className="text-slate-500 hover:text-cyan-400 p-0.5"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quotation request desk (Bulk quoting & negotiations) */}
        <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4 text-left">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Percent className="w-4.5 h-4.5 text-cyan-400" />
            Bulk Quotation Negotiation Desk
          </h3>
          <p className="text-[10px] text-slate-400 leading-normal">
            Verify quantity requirements, quote discounted prices, and manage electrician wholesale deals.
          </p>

          <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1 scrollbar-thin text-xs">
            {bulkQuotationRequests.map((r) => (
              <div key={r.id} className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-white block truncate max-w-[150px]">{r.productName}</span>
                    <span className="text-[9px] text-slate-500 font-mono">Req ID: {r.id} • Qty: {r.quantity} units</span>
                  </div>
                  <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-mono font-bold ${
                    r.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                    r.status === 'countered' ? 'bg-amber-500/10 text-amber-400' :
                    r.status === 'rejected' ? 'bg-rose-500/10 text-rose-400' :
                    'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}>
                    {r.status.toUpperCase()}
                  </span>
                </div>

                <div className="bg-slate-900/40 p-2 border border-slate-850 rounded text-[10px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Requested Target Price:</span>
                    <span className="font-bold text-white font-mono">₹{r.targetPrice}/unit</span>
                  </div>
                  {r.counterPrice && (
                    <div className="flex justify-between text-amber-400">
                      <span>Supplier Counter Price:</span>
                      <span className="font-bold font-mono">₹{r.counterPrice}/unit</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">Contractor Name:</span>
                    <span className="text-slate-300 font-medium">{r.customerName}</span>
                  </div>
                </div>

                {r.status === 'pending' && (
                  <div className="flex flex-col gap-2 pt-1.5 border-t border-slate-900">
                    <div className="flex gap-1.5 items-center">
                      <input 
                        type="number"
                        placeholder="Counter Price"
                        value={counterPriceState[r.id] || ''}
                        onChange={(e) => setCounterPriceState({ ...counterPriceState, [r.id]: e.target.value })}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded p-1 text-[10px] text-white font-mono text-center"
                      />
                      <button 
                        onClick={() => handleQuoteCounter(r.id)}
                        className="bg-amber-500 text-grid-dark font-bold px-2 py-1 rounded text-[9.5px] hover:bg-amber-400"
                      >
                        Counter Offer
                      </button>
                    </div>
                    <div className="flex gap-1">
                      <button 
                        onClick={() => updateBulkQuoteStatus(r.id, 'approved')}
                        className="w-1/2 bg-emerald-500 hover:bg-emerald-400 text-grid-dark font-bold py-1 rounded text-[9.5px] transition-all"
                      >
                        Approve Target
                      </button>
                      <button 
                        onClick={() => updateBulkQuoteStatus(r.id, 'rejected')}
                        className="w-1/2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 font-semibold py-1 rounded text-[9.5px] transition-all"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
export default SupplierDashboard;
