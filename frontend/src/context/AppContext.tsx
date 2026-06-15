import React, { createContext, useContext, useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Interfaces matching CONTEXT7.md
export interface AccountInfo {
  id: string;
  name: string;
  accountNo: string;
  meterNo: string;
  address: string;
  locality: string;
  loadLimitKw: number;
  currentBalance: number;
  role?: 'Customer' | 'Electrician' | 'Supplier';
}

export interface Bill {
  id: string;
  billingMonth: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending';
  transactionId?: string;
  paymentTimestamp?: string;
}

export interface Outage {
  id: string;
  sectorName: string;
  status: 'Active' | 'Scheduled' | 'Resolved';
  reason: string;
  affectedCustomers: number;
  estRestorationTime: string;
  safetyNotice?: string;
  lat?: number;
  lng?: number;
  city?: string;
  district?: string;
  state?: string;
  pincode?: string;
}

export interface Complaint {
  id: string;
  category: 'Outage' | 'Voltage' | 'Meter' | 'Billing' | 'Emergency' | 'Others';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  status: 'Acknowledged' | 'Callback' | 'Dispatched' | 'Arrived' | 'Resolved';
  createdAt: string;
  slaCallbackMinutesRemaining: number;
  slaArrivalMinutesRemaining: number;
  technicianName?: string;
  technicianPhone?: string;
  technicianLocation?: { lat: number; lng: number };
  customDetails?: string;
}

export interface ProductReview {
  rating: number;
  author: string;
  content: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  category: 
    | 'Switches'
    | 'Wires & Cables'
    | 'MCBs'
    | 'Distribution Boards'
    | 'Bulbs & LED Lights'
    | 'Fans'
    | 'Sockets & Plugs'
    | 'Electrical Tools'
    | 'Safety Equipment'
    | 'Testers & Multimeters'
    | 'PVC Pipes & Fittings'
    | 'Circuit Components'
    | 'Smart Home Devices'
    | 'Inverters & Batteries'
    | 'Solar Equipment'
    | 'Transformers'
    | 'Connectors'
    | 'Fuses'
    | 'Industrial Components'
    | 'Others';
  price: number;
  stock: number;
  vendorName: string;
  vendorDistanceMiles: number;
  rating: number;
  reviews: string[];
  imageUrl: string;
  brand?: string;
  specifications?: { [key: string]: string };
  images?: string[];
  availability?: boolean;
  reviewsDetail?: ProductReview[];
  supplierInfo?: {
    name: string;
    rating: number;
    distance: number;
    lat: number;
    lng: number;
  };
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPaid: number;
  status: 'Processing' | 'Dispatched' | 'Near Area' | 'Delivered';
  etaMinutes: number;
  deliveryAgentName: string;
  deliveryCoordinates: { progress: number };
  deliveryAddress?: string;
  supplierId?: string;
  supplierName?: string;
  emergencyMode?: boolean;
  couponApplied?: string;
  taxes?: number;
  deliveryCharges?: number;
  isBulk?: boolean;
}

export interface Address {
  id: string;
  label: string;
  addressLine: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
}

export interface ServiceBooking {
  id: string;
  type: 'hiring' | 'installation' | 'maintenance' | 'emergency';
  title: string;
  description: string;
  customerName: string;
  customerPhone: string;
  scheduledDate: string;
  status: 'pending' | 'accepted' | 'completed';
  location: {
    address: string;
    lat: number;
    lng: number;
  };
  electricianId?: string;
  electricianName?: string;
}

export interface BulkQuotationRequest {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  targetPrice: number;
  supplierId: string;
  supplierName: string;
  customerName: string;
  status: 'pending' | 'countered' | 'approved' | 'rejected';
  counterPrice?: number;
  message?: string;
}

export interface PanIndiaLocation {
  state: string;
  district: string;
  city: string;
  town: string;
  village: string;
  colony: string;
  pincode?: string;
}

export interface ChatMessage {
  sender: 'user' | 'agent';
  text: string;
  isEmergency?: boolean;
}

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: AccountInfo | null;
  activeTab: string;
  bills: Bill[];
  outages: Outage[];
  complaints: Complaint[];
  products: Product[];
  cart: { product: Product; quantity: number }[];
  orders: Order[];
  logs: string[];
  
  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;

  // Addresses
  savedAddresses: Address[];
  addAddress: (address: Omit<Address, 'id'>) => void;
  deleteAddress: (id: string) => void;

  // Service Bookings
  serviceBookings: ServiceBooking[];
  createServiceBooking: (booking: Omit<ServiceBooking, 'id' | 'status'>) => void;
  updateServiceBookingStatus: (id: string, status: ServiceBooking['status'], electricianId?: string, electricianName?: string) => void;

  // Bulk Quotes
  bulkQuotationRequests: BulkQuotationRequest[];
  createBulkQuoteRequest: (req: Omit<BulkQuotationRequest, 'id' | 'status'>) => void;
  updateBulkQuoteStatus: (id: string, status: BulkQuotationRequest['status'], counterPrice?: number) => void;

  // Supplier Settings
  supplierCoverageRadius: number;
  setSupplierCoverageRadius: (radius: number) => void;
  supplierLocation: { lat: number; lng: number };
  setSupplierLocation: (loc: { lat: number; lng: number }) => void;
  addSupplierProduct: (prod: Product) => void;
  updateSupplierProductStock: (id: string, stock: number) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;

  // Google Maps API Settings
  googleMapsApiKey: string;
  setGoogleMapsApiKey: (key: string) => void;
  
  // Pan-India GPS States
  location: PanIndiaLocation;
  gpsAccess: boolean;
  gpsPermission: 'default' | 'granted' | 'denied';
  gpsCoordinates: { lat: number; lng: number } | null;
  updateLocation: (loc: Partial<PanIndiaLocation>) => void;
  setGpsAccess: (access: boolean) => void;
  setGpsPermission: (perm: 'default' | 'granted' | 'denied') => void;
  setGpsCoordinates: (coords: { lat: number; lng: number } | null) => void;
  
  // AI Agent Session Memory
  aiChatHistory: ChatMessage[];
  addAiMessage: (msg: ChatMessage) => void;
  clearAiMessages: () => void;
  
  login: (name: string, locality: string, role?: 'Customer' | 'Electrician' | 'Supplier') => void;
  logout: () => void;
  setActiveTab: (tab: string) => void;
  payBill: (billId: string) => void;
  addComplaint: (category: Complaint['category'], description: string, customDetails?: string) => Complaint;
  triggerEmergency: (hazardType: string, description: string, customDetails?: string) => Complaint;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (isBulk: boolean, extra?: { address: string; emergencyMode: boolean; couponApplied: string; taxes: number; deliveryCharges: number }) => void;
  addLog: (text: string) => void;
  triggerMockOutage: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme logic
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'dark';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setThemeState(nextTheme);
    localStorage.setItem('theme', nextTheme);
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [theme]);

  // Account details
  const [user, setUser] = useState<AccountInfo | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [logs, setLogs] = useState<string[]>(['System Initializing...']);
  
  // Pan-India GPS
  const [location, setLocation] = useState<PanIndiaLocation>({
    state: 'Madhya Pradesh',
    district: 'Indore',
    city: 'Indore',
    town: 'Indore City',
    village: 'N/A (Urban Grid)',
    colony: 'Vijay Nagar',
    pincode: '452010'
  });
  const [gpsAccess, setGpsAccess] = useState<boolean>(true);
  const [gpsPermission, setGpsPermission] = useState<'default' | 'granted' | 'denied'>('granted');
  const [gpsCoordinates, setGpsCoordinates] = useState<{ lat: number; lng: number } | null>({ lat: 22.6328549, lng: 75.7792879 });

  const updateLocation = (locData: Partial<PanIndiaLocation>) => {
    setLocation(prev => {
      const next = { ...prev, ...locData };
      addLog(`User updated location profile: ${next.colony || ''}, ${next.city}, ${next.state}.`);
      return next;
    });
  };

  // Chat Memory
  const [aiChatHistory, setAiChatHistory] = useState<ChatMessage[]>([
    { sender: 'agent', text: 'Namaste! I am your advanced AI Electricity Service Agent. Ask me anything about billing, outage status, government solar policies, connection permits, or grid safety.' }
  ]);

  const addAiMessage = (msg: ChatMessage) => {
    setAiChatHistory(prev => [...prev, msg]);
  };

  const clearAiMessages = () => {
    setAiChatHistory([
      { sender: 'agent', text: 'Conversation session memory cleared. How can I help you today?' }
    ]);
  };

  // State caches
  const [bills, setBills] = useState<Bill[]>([]);
  const [outages, setOutages] = useState<Outage[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([
    { id: 'ADDR-1', label: 'Home', addressLine: 'Plot 45, Vijay Nagar Sector 4', city: 'Indore', state: 'Madhya Pradesh', zip: '452010', lat: 22.6328, lng: 75.7792 },
    { id: 'ADDR-2', label: 'Office/Shop', addressLine: 'Bhawarkua Square Main Road', city: 'Indore', state: 'Madhya Pradesh', zip: '452001', lat: 22.6928, lng: 75.7892 }
  ]);

  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>([]);
  const [bulkQuotationRequests, setBulkQuotationRequests] = useState<BulkQuotationRequest[]>([]);

  // Supplier settings
  const [supplierCoverageRadius, setSupplierCoverageRadius] = useState<number>(8.0);
  const [supplierLocation, setSupplierLocation] = useState<{ lat: number; lng: number }>({ lat: 22.6328, lng: 75.7792 });

  // Google Maps API settings
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState<string>(() => localStorage.getItem('google_maps_api_key') || '');
  
  const setGoogleMapsApiKeyHandler = (key: string) => {
    setGoogleMapsApiKey(key);
    localStorage.setItem('google_maps_api_key', key);
    addLog('Google Maps API key saved.');
  };

  // Synchronize state with backend API
  const syncWithBackend = async () => {
    try {
      const coords = gpsCoordinates || { lat: 22.6328549, lng: 75.7792879 };
      
      // 1. Fetch Outages
      const outagesRes = await fetch(`${API_URL}/api/outages?lat=${coords.lat}&lng=${coords.lng}&city=${encodeURIComponent(location.city)}&district=${encodeURIComponent(location.district)}&state=${encodeURIComponent(location.state)}&pincode=${location.pincode || ''}`);
      if (outagesRes.ok) {
        setOutages(await outagesRes.json());
      }

      // 2. Fetch Complaints
      const complaintsRes = await fetch(`${API_URL}/api/complaints`);
      if (complaintsRes.ok) {
        setComplaints(await complaintsRes.json());
      }

      // 3. Fetch Orders
      const ordersRes = await fetch(`${API_URL}/api/orders`);
      if (ordersRes.ok) {
        setOrders(await ordersRes.json());
      }

      // 4. Fetch Bookings
      const bookingsRes = await fetch(`${API_URL}/api/bookings`);
      if (bookingsRes.ok) {
        setServiceBookings(await bookingsRes.json());
      }

      // 5. Fetch Bulk Quotes
      const quotesRes = await fetch(`${API_URL}/api/quotes`);
      if (quotesRes.ok) {
        setBulkQuotationRequests(await quotesRes.json());
      }

      // 6. Fetch Bills
      const billsRes = await fetch(`${API_URL}/api/bills`);
      if (billsRes.ok) {
        setBills(await billsRes.json());
      }

      // 7. Fetch Logs
      const logsRes = await fetch(`${API_URL}/api/logs`);
      if (logsRes.ok) {
        setLogs(await logsRes.json());
      }

      // 8. Fetch Products
      const productsRes = await fetch(`${API_URL}/api/products`);
      if (productsRes.ok) {
        setProducts(await productsRes.json());
      }
    } catch (err) {
      console.error('Error synchronizing with backend API:', err);
    }
  };

  // Sync on mount and location/coords adjustments
  useEffect(() => {
    syncWithBackend();
  }, [location, gpsCoordinates]);

  // Regular sync interval to capture background telemetry advancements
  useEffect(() => {
    const timer = setInterval(() => {
      syncWithBackend();
    }, 6000);
    return () => clearInterval(timer);
  }, [location, gpsCoordinates]);

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
    addLog(`Wishlist updated for product ID ${productId}`);
  };

  const addAddress = (addr: Omit<Address, 'id'>) => {
    const newAddr = { ...addr, id: 'ADDR-' + Math.floor(1000 + Math.random() * 9000) };
    setSavedAddresses(prev => [...prev, newAddr]);
    addLog(`New address saved: ${newAddr.label}`);
  };

  const deleteAddress = (id: string) => {
    setSavedAddresses(prev => prev.filter(a => a.id !== id));
    addLog(`Deleted saved address.`);
  };

  const createServiceBooking = async (booking: Omit<ServiceBooking, 'id' | 'status'>) => {
    try {
      const res = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking)
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateServiceBookingStatus = async (id: string, status: ServiceBooking['status'], electricianId?: string, electricianName?: string) => {
    try {
      const res = await fetch(`${API_URL}/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, electricianId, electricianName })
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const createBulkQuoteRequest = async (reqData: Omit<BulkQuotationRequest, 'id' | 'status'>) => {
    try {
      const res = await fetch(`${API_URL}/api/quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqData)
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateBulkQuoteStatus = async (id: string, status: BulkQuotationRequest['status'], counterPrice?: number) => {
    try {
      const res = await fetch(`${API_URL}/api/quotes/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, counterPrice })
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addSupplierProduct = async (prod: Product) => {
    try {
      const res = await fetch(`${API_URL}/api/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prod)
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateSupplierProductStock = async (id: string, stock: number) => {
    try {
      const res = await fetch(`${API_URL}/api/products/${id}/stock`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock })
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateOrderStatus = async (id: string, status: Order['status']) => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addLog = async (text: string) => {
    try {
      const res = await fetch(`${API_URL}/api/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
      if (res.ok) {
        setLogs(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const login = async (name: string, locality: string, role?: 'Customer' | 'Electrician' | 'Supplier') => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: name || 'Saakshi Pardeshi', isOtpLogin: false, role })
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setLocation(prev => ({ ...prev, colony: locality || prev.colony }));
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setActiveTab('dashboard');
    clearAiMessages();
    addLog('User logged out.');
  };

  const payBill = async (billId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/bills/${billId}/pay`, { method: 'POST' });
      if (res.ok) {
        const paidBill = await res.json();
        setBills(prev => prev.map(b => b.id === billId ? paidBill : b));
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addComplaint = (category: Complaint['category'], description: string, customDetails?: string) => {
    const coords = gpsCoordinates || { lat: 22.6328549, lng: 75.7792879 };
    const tempId = 'CMP-' + Math.floor(100000 + Math.random() * 900000);
    const tempComplaint: Complaint = {
      id: tempId,
      category,
      priority: category === 'Emergency' ? 'Critical' : category === 'Outage' ? 'High' : 'Medium',
      description,
      status: 'Acknowledged',
      createdAt: new Date().toLocaleTimeString(),
      slaCallbackMinutesRemaining: 10,
      slaArrivalMinutesRemaining: 60,
      technicianName: 'Allocating...',
      technicianPhone: '',
      technicianLocation: coords,
      customDetails
    };
    
    setComplaints(prev => [tempComplaint, ...prev]);

    fetch(`${API_URL}/api/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, description, customDetails, lat: coords.lat, lng: coords.lng })
    }).then(() => syncWithBackend()).catch(err => console.error(err));

    return tempComplaint;
  };

  const triggerEmergency = (hazardType: string, description: string, customDetails?: string) => {
    const coords = gpsCoordinates || { lat: 22.6328549, lng: 75.7792879 };
    const tempId = 'EMG-' + Math.floor(100000 + Math.random() * 900000);
    const tempEmergency: Complaint = {
      id: tempId,
      category: 'Emergency',
      priority: 'Critical',
      description: `[CRITICAL HAZARD: ${hazardType}] ${description}`,
      status: 'Acknowledged',
      createdAt: new Date().toLocaleTimeString(),
      slaCallbackMinutesRemaining: 10,
      slaArrivalMinutesRemaining: 60,
      technicianName: 'Emergency Response Squad',
      technicianPhone: '+91 999 112 0911',
      technicianLocation: coords,
      customDetails
    };

    setComplaints(prev => [tempEmergency, ...prev]);

    fetch(`${API_URL}/api/complaints/emergency`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hazardType, description, customDetails, lat: coords.lat, lng: coords.lng })
    }).then(() => syncWithBackend()).catch(err => console.error(err));

    return tempEmergency;
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
    addLog(`Added to cart: ${product.name}`);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    addLog(`Removed product ID ${productId} from cart`);
  };

  const clearCart = () => {
    setCart([]);
  };

  const placeOrder = async (
    isBulk: boolean, 
    extra?: { address: string; emergencyMode: boolean; couponApplied: string; taxes: number; deliveryCharges: number }
  ) => {
    if (cart.length === 0) return;
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cart,
          isBulk,
          address: extra?.address,
          emergencyMode: extra?.emergencyMode,
          couponApplied: extra?.couponApplied,
          taxes: extra?.taxes,
          deliveryCharges: extra?.deliveryCharges,
          userAddress: user?.address
        })
      });
      if (res.ok) {
        setCart([]);
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerMockOutage = async () => {
    const coords = gpsCoordinates || { lat: 22.6328549, lng: 75.7792879 };
    try {
      const res = await fetch(`${API_URL}/api/outages/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          colony: location.colony,
          city: location.city,
          district: location.district,
          state: location.state,
          pincode: location.pincode,
          lat: coords.lat,
          lng: coords.lng
        })
      });
      if (res.ok) {
        syncWithBackend();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      user,
      activeTab,
      bills,
      outages,
      complaints,
      products,
      cart,
      orders,
      logs,
      wishlist,
      toggleWishlist,
      savedAddresses,
      addAddress,
      deleteAddress,
      serviceBookings,
      createServiceBooking,
      updateServiceBookingStatus,
      bulkQuotationRequests,
      createBulkQuoteRequest,
      updateBulkQuoteStatus,
      supplierCoverageRadius,
      setSupplierCoverageRadius,
      supplierLocation,
      setSupplierLocation,
      addSupplierProduct,
      updateSupplierProductStock,
      updateOrderStatus,
      googleMapsApiKey,
      setGoogleMapsApiKey: setGoogleMapsApiKeyHandler,
      location,
      gpsAccess,
      gpsPermission,
      gpsCoordinates,
      updateLocation,
      setGpsAccess,
      setGpsPermission,
      setGpsCoordinates,
      aiChatHistory,
      addAiMessage,
      clearAiMessages,
      login,
      logout,
      setActiveTab,
      payBill,
      addComplaint,
      triggerEmergency,
      addToCart,
      removeFromCart,
      clearCart,
      placeOrder,
      addLog,
      triggerMockOutage
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
