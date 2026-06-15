import React, { createContext, useContext, useState, useEffect } from 'react';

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

// Populate products catalog spanning all 20 required categories (F)
const initialProducts: Product[] = [
  { id: 'P1', name: 'Anchor Roma Modular Switch 6A', category: 'Switches', price: 45, stock: 120, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.6, reviews: ['Smooth click mechanism.', 'Long lasting and reliable.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%231e293b"%3E%3Crect width="60" height="80" x="20" y="10" rx="5" fill="%23475569" stroke="%23334155" stroke-width="2"/%3E%3Ccircle cx="50" cy="50" r="15" fill="%2394a3b8"/%3E%3Cline x1="50" y1="40" x2="50" y2="60" stroke="%23f8fafc" stroke-width="3"/%3E%3C/svg%3E' },
  { id: 'P2', name: 'Polycab FR Cooper Wire 2.5sqmm (90m)', category: 'Wires & Cables', price: 1850, stock: 15, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.8, reviews: ['High quality fire retardant wire.', 'Very flexible copper core.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Ccircle cx="50" cy="50" r="40" stroke="%23ef4444" stroke-width="8"/%3E%3Ccircle cx="50" cy="50" r="32" stroke="%23fbbf24" stroke-width="6"/%3E%3Ccircle cx="50" cy="50" r="24" stroke="%2310b981" stroke-width="4"/%3E%3C/svg%3E' },
  { id: 'P3', name: 'Havells 16A Single Pole C-Curve MCB', category: 'MCBs', price: 220, stock: 45, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.8, rating: 4.7, reviews: ['Trips instantly on fault.', 'Standard DIN rail fitting.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="40" height="80" x="30" y="10" rx="3" fill="%23334155" stroke="%23475569" stroke-width="2"/%3E%3Crect width="16" height="30" x="42" y="25" fill="%23ef4444"/%3E%3C/svg%3E' },
  { id: 'P4', name: 'Legrand 8-Way Double Door Distribution Board', category: 'Distribution Boards', price: 1450, stock: 8, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.5, reviews: ['Excellent build metal box.', 'Spacious wiring chambers.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="80" height="70" x="10" y="15" fill="%23475569" stroke="%2364748b" stroke-width="3"/%3E%3Crect width="70" height="50" x="15" y="25" fill="%230f172a"/%3E%3Ccircle cx="25" cy="35" r="5" fill="%23ef4444"/%3E%3Ccircle cx="45" cy="35" r="5" fill="%23fbbf24"/%3E%3C/svg%3E' },
  { id: 'P5', name: 'Wipro 9W Smart LED Bulb RGB', category: 'Bulbs & LED Lights', price: 299, stock: 60, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.8, rating: 4.6, reviews: ['Vibrant color output.', 'Connects easily with Alexa.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Cpath d="M50,15 C35,15 25,25 25,40 C25,55 35,65 40,75 L60,75 C65,65 75,55 75,40 C75,25 65,15 50,15 Z" fill="%23e2e8f0" stroke="%23cbd5e1" stroke-width="2"/%3E%3Crect width="20" height="10" x="40" y="75" fill="%2394a3b8"/%3E%3C/svg%3E' },
  { id: 'P6', name: 'Orient Apex Ceiling Fan 1200mm', category: 'Fans', price: 1950, stock: 12, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.4, reviews: ['High speed air delivery.', 'Silent motor operation.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Ccircle cx="50" cy="50" r="15" fill="%2364748b" stroke="%23475569" stroke-width="2"/%3E%3Cline x1="50" y1="35" x2="50" y2="5" stroke="%2394a3b8" stroke-width="6"/%3E%3Cline x1="65" y1="50" x2="95" y2="50" stroke="%2394a3b8" stroke-width="6"/%3E%3Cline x1="35" y1="50" x2="5" y2="50" stroke="%2394a3b8" stroke-width="6"/%3E%3C/svg%3E' },
  { id: 'P7', name: 'Anchor Roma 3-Pin Socket 6A', category: 'Sockets & Plugs', price: 85, stock: 80, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.8, rating: 4.5, reviews: ['Sturdy pins connection.', 'Shutter protection works.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="60" x="20" y="20" rx="4" fill="%23cbd5e1" stroke="%2394a3b8" stroke-width="2"/%3E%3Ccircle cx="50" cy="35" r="5" fill="%231e293b"/%3E%3Ccircle cx="40" cy="55" r="4" fill="%231e293b"/%3E%3Ccircle cx="60" cy="55" r="4" fill="%231e293b"/%3E%3C/svg%3E' },
  { id: 'P8', name: 'Taparia Combination Pliers 8-Inch', category: 'Electrical Tools', price: 320, stock: 18, vendorName: 'Industrial Tools Corp', vendorDistanceMiles: 1.1, rating: 4.8, reviews: ['Excellent heavy insulation.', 'Tough metal jaws.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Cpath d="M30,30 L45,45 L50,45 L70,30" stroke="%23ef4444" stroke-width="8" stroke-linecap="round"/%3E%3Cpath d="M45,45 L35,85" stroke="%23334155" stroke-width="6"/%3E%3Cpath d="M50,45 L60,85" stroke="%23334155" stroke-width="6"/%3E%3C/svg%3E' },
  { id: 'P9', name: 'Electrician Insulated Gloves 11kV', category: 'Safety Gear' as any, price: 450, stock: 25, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.8, rating: 4.9, reviews: ['Highly protective rubber gloves.', 'Mandatory safety for high volt work.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Cpath d="M30,80 C30,40 40,30 50,30 C60,30 70,40 70,80 Z" fill="%23fbbf24" stroke="%23f59e0b" stroke-width="2"/%3E%3C/svg%3E' },
  { id: 'P10', name: 'Fluke 101 Pocket Digital Multimeter', category: 'Testers & Multimeters', price: 3800, stock: 4, vendorName: 'Industrial Tools Corp', vendorDistanceMiles: 1.1, rating: 4.9, reviews: ['Extremely accurate auto-ranging.', 'Compact pocket size.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="50" height="80" x="25" y="10" rx="5" fill="%23fbbf24" stroke="%23d97706" stroke-width="2"/%3E%3Crect width="36" height="25" x="32" y="20" fill="%230f172a"/%3E%3C/svg%3E' },
  { id: 'P11', name: 'Supreme PVC Conduit Pipe 25mm (3m)', category: 'PVC Pipes & Fittings', price: 65, stock: 150, vendorName: 'Bhawarkua Plumbing & Elec', vendorDistanceMiles: 1.5, rating: 4.3, reviews: ['Heavy grade PVC.', 'Bends easily with heat spring.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="15" height="90" x="42" y="5" rx="2" fill="%23cbd5e1" stroke="%2394a3b8" stroke-width="2"/%3E%3C/svg%3E' },
  { id: 'P12', name: 'Fan Capacitor 2.5uF 440V AC', category: 'Circuit Components', price: 45, stock: 200, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.8, rating: 4.4, reviews: ['Resolved slow fan speeds immediately.', 'Standard wire leads.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="30" height="50" x="35" y="25" rx="3" fill="%23ffffff" stroke="%23cbd5e1" stroke-width="2"/%3E%3Cpath d="M45,25 L45,10" stroke="%23ef4444" stroke-width="3"/%3E%3Cpath d="M55,25 L55,10" stroke="%23000000" stroke-width="3"/%3E%3C/svg%3E' },
  { id: 'P13', name: 'TP-Link Tapo Smart Wi-Fi Plug 16A', category: 'Smart Home Devices', price: 999, stock: 15, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.6, reviews: ['Great for scheduling water geysers.', 'Real time power monitoring in app.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="50" height="60" x="25" y="20" rx="6" fill="%23f8fafc" stroke="%23cbd5e1" stroke-width="2"/%3E%3Ccircle cx="50" cy="45" r="8" fill="%2306b6d4"/%3E%3C/svg%3E' },
  { id: 'P14', name: 'Luminous Red Charge 150Ah Tubular Battery', category: 'Inverters & Batteries', price: 12500, stock: 6, vendorName: 'Grid Systems Ltd', vendorDistanceMiles: 2.1, rating: 4.7, reviews: ['Excellent power backup capacity.', 'Minimal water maintenance.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="70" height="50" x="15" y="30" fill="%23ef4444" stroke="%23b91c1c" stroke-width="3"/%3E%3Ccircle cx="30" cy="25" r="5" fill="%23475569"/%3E%3Ccircle cx="70" cy="25" r="5" fill="%23475569"/%3E%3C/svg%3E' },
  { id: 'P15', name: 'Loom Solar panel 50W / 12V Mono', category: 'Solar Equipment', price: 2400, stock: 10, vendorName: 'Grid Systems Ltd', vendorDistanceMiles: 2.1, rating: 4.8, reviews: ['Generates power even in cloudy weather.', 'Highly efficient monocrystalline.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="70" height="80" x="15" y="10" fill="%231e3a8a" stroke="%233b82f6" stroke-width="3"/%3E%3Cline x1="15" y1="30" x2="85" y2="30" stroke="%2360a5fa" stroke-width="2"/%3E%3Cline x1="15" y1="50" x2="85" y2="50" stroke="%2360a5fa" stroke-width="2"/%3E%3Cline x1="15" y1="70" x2="85" y2="70" stroke="%2360a5fa" stroke-width="2"/%3E%3Cline x1="50" y1="10" x2="50" y2="90" stroke="%2360a5fa" stroke-width="2"/%3E%3C/svg%3E' },
  { id: 'P16', name: '10kVA Pole Mounted Step-Down Transformer', category: 'Transformers', price: 45000, stock: 2, vendorName: 'Grid Systems Ltd', vendorDistanceMiles: 2.1, rating: 4.9, reviews: ['Utility standard copper wound.', 'Corrosion resistant tank.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="70" x="20" y="15" fill="%23475569" stroke="%23334155" stroke-width="3"/%3E%3Cpath d="M30,15 L30,5" stroke="%23cbd5e1" stroke-width="4"/%3E%3Cpath d="M50,15 L50,5" stroke="%23cbd5e1" stroke-width="4"/%3E%3Cpath d="M70,15 L70,5" stroke="%23cbd5e1" stroke-width="4"/%3E%3C/svg%3E' },
  { id: 'P17', name: 'Wago wire connectors 3-Port (Pack of 50)', category: 'Connectors', price: 450, stock: 40, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.8, rating: 4.6, reviews: ['Replaced messy electrical tape.', 'Solid wire connections.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="50" height="30" x="25" y="35" rx="3" fill="%23f97316" stroke="%23ea580c" stroke-width="2"/%3E%3Crect width="10" height="20" x="32" y="40" fill="%2394a3b8"/%3E%3Crect width="10" height="20" x="45" y="40" fill="%2394a3b8"/%3E%3Crect width="10" height="20" x="58" y="40" fill="%2394a3b8"/%3E%3C/svg%3E' },
  { id: 'P18', name: 'L&T C-Line HRC Fuse link 63A', category: 'Fuses', price: 180, stock: 75, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.5, reviews: ['Fits standard fuse holders.', 'Good backup circuit safety.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Ccircle cx="50" cy="50" r="10" fill="%2394a3b8"/%3E%3Crect width="15" height="60" x="42" y="20" fill="%23f8fafc" stroke="%23cbd5e1" stroke-width="2"/%3E%3C/svg%3E' },
  { id: 'P19', name: 'Siemens 3-Pole 32A AC Contactor', category: 'Industrial Components', price: 3200, stock: 5, vendorName: 'Grid Systems Ltd', vendorDistanceMiles: 2.1, rating: 4.8, reviews: ['Heavy duty contractor for industrial pumps.', 'Reliable coil operation.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="60" x="20" y="20" rx="3" fill="%231e293b" stroke="%23334155" stroke-width="3"/%3E%3Crect width="40" height="20" x="30" y="30" fill="%23475569"/%3E%3C/svg%3E' },
  { id: 'P20', name: 'Modular PVC Surface Gang Box 2-Module', category: 'Others', price: 35, stock: 90, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.3, rating: 4.4, reviews: ['Nice surface finish.', 'Perfect fit for modular sockets.'], imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23cbd5e1"%3E%3Crect width="50" height="50" x="25" y="25" rx="3" fill="%23f1f5f9" stroke="%23cbd5e1" stroke-width="2"/%3E%3C/svg%3E' },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme logic (4)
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
  const [logs, setLogs] = useState<string[]>(['System Initialized. Awaiting customer connection...']);
  
  // Pan-India GPS (5)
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

  const generateMockOutages = (loc: PanIndiaLocation, coords: { lat: number; lng: number }): Outage[] => {
    const baseLat = coords?.lat || 22.6328;
    const baseLng = coords?.lng || 75.7792;
    return [
      {
        id: `OUT-${loc.city.slice(0, 3).toUpperCase()}-1`,
        sectorName: `${loc.colony || 'Vijay Nagar'} Substation Alpha`,
        status: 'Active',
        reason: 'Transformer Overload Fault',
        affectedCustomers: 340,
        estRestorationTime: '45 mins remaining',
        safetyNotice: `High voltage warning in ${loc.colony || 'Vijay Nagar'} Sector A. Avoid power grids.`,
        lat: baseLat + 0.003,
        lng: baseLng - 0.004,
        city: loc.city,
        district: loc.district,
        state: loc.state,
        pincode: loc.pincode
      },
      {
        id: `OUT-${loc.city.slice(0, 3).toUpperCase()}-2`,
        sectorName: `${loc.town || 'Indore City'} Substation Beta`,
        status: 'Scheduled',
        reason: 'Preventative Grid Stringing & Upgrade',
        affectedCustomers: 780,
        estRestorationTime: 'Tomorrow 09:00 AM - 12:00 PM',
        safetyNotice: 'Expect brief voltage fluctuations. Keep computing equipment unplugged.',
        lat: baseLat - 0.005,
        lng: baseLng + 0.006,
        city: loc.city,
        district: loc.district,
        state: loc.state,
        pincode: loc.pincode
      },
      {
        id: `OUT-${loc.city.slice(0, 3).toUpperCase()}-3`,
        sectorName: `${loc.district} Grid Center`,
        status: 'Resolved',
        reason: 'Faulty Insulator Replacements',
        affectedCustomers: 1200,
        estRestorationTime: 'Restored 15 mins ago',
        lat: baseLat + 0.008,
        lng: baseLng + 0.002,
        city: loc.city,
        district: loc.district,
        state: loc.state,
        pincode: loc.pincode
      }
    ];
  };

  // Chat Memory (3)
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

  const [bills, setBills] = useState<Bill[]>([
    { id: 'BILL-0626', billingMonth: 'June 2026', amount: 1420.00, dueDate: '2026-06-20', status: 'Pending' },
    { id: 'BILL-0526', billingMonth: 'May 2026', amount: 1850.00, dueDate: '2026-05-20', status: 'Paid', transactionId: 'TXN-9847120489', paymentTimestamp: '2026-05-18 10:14 AM' },
    { id: 'BILL-0426', billingMonth: 'April 2026', amount: 2100.00, dueDate: '2026-04-20', status: 'Paid', transactionId: 'TXN-1039847192', paymentTimestamp: '2026-04-15 04:32 PM' }
  ]);

  const [outages, setOutages] = useState<Outage[]>([]);

  useEffect(() => {
    const coords = gpsCoordinates || { lat: 22.6328549, lng: 75.7792879 };
    setOutages(generateMockOutages(location, coords));
    addLog(`Grid outages synced for ${location.city || 'Indore'}, ${location.district || 'Indore'}, ${location.state}.`);
  }, [location, gpsCoordinates]);

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [products, setProducts] = useState<Product[]>(() => {
    return initialProducts.map((p, idx) => ({
      ...p,
      brand: ['Anchor', 'Polycab', 'Havells', 'Legrand', 'Wipro', 'Orient', 'Taparia', 'Fluke', 'Supreme', 'Luminous', 'Loom Solar', 'Siemens'][idx % 12],
      availability: p.stock > 0,
      specifications: {
        'Model': `${p.id}-Series`,
        'Compliance': 'ISI Certified, IEC Standard',
        'Warranty': idx % 3 === 0 ? '1 Year' : idx % 3 === 1 ? '2 Years' : '5 Years',
        'Material': idx % 2 === 0 ? 'High-grade PVC / Polycarbonate' : 'Copper / Steel Alloy'
      },
      reviewsDetail: [
        { rating: p.rating, author: 'Suresh M.', content: p.reviews[0] || 'Very good product, works as advertised.', date: '2026-06-10' },
        { rating: Math.min(5, p.rating - 0.2), author: 'Rajesh K.', content: p.reviews[1] || 'Satisfied with the fast delivery.', date: '2026-06-08' }
      ],
      supplierInfo: {
        name: p.vendorName,
        rating: 4.5 + (idx % 5) * 0.1,
        distance: p.vendorDistanceMiles,
        lat: 22.6328 + (idx % 3 - 1) * 0.005,
        lng: 75.7792 + (idx % 3 - 1) * 0.005
      }
    }));
  });
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Wishlist state
  const [wishlist, setWishlist] = useState<string[]>([]);
  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
    addLog(`Wishlist updated for product ID ${productId}`);
  };

  // Saved Addresses state
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([
    { id: 'ADDR-1', label: 'Home', addressLine: 'Plot 45, Vijay Nagar Sector 4', city: 'Indore', state: 'Madhya Pradesh', zip: '452010', lat: 22.6328, lng: 75.7792 },
    { id: 'ADDR-2', label: 'Office/Shop', addressLine: 'Bhawarkua Square Main Road', city: 'Indore', state: 'Madhya Pradesh', zip: '452001', lat: 22.6928, lng: 75.7892 }
  ]);
  const addAddress = (addr: Omit<Address, 'id'>) => {
    const newAddr = { ...addr, id: 'ADDR-' + Math.floor(1000 + Math.random() * 9000) };
    setSavedAddresses(prev => [...prev, newAddr]);
    addLog(`New address saved: ${newAddr.label}`);
  };
  const deleteAddress = (id: string) => {
    setSavedAddresses(prev => prev.filter(a => a.id !== id));
    addLog(`Deleted saved address.`);
  };

  // Service Bookings state
  const [serviceBookings, setServiceBookings] = useState<ServiceBooking[]>([
    { id: 'SB-1', type: 'installation', title: 'Solar Panel Setup', description: 'Install a 3kW solar system under PM Surya Ghar Yojana.', customerName: 'Saakshi Pardeshi', customerPhone: '+91 9876543210', scheduledDate: '2026-06-18', status: 'pending', location: { address: 'Vijay Nagar, Indore', lat: 22.6328, lng: 75.7792 } },
    { id: 'SB-2', type: 'hiring', title: 'Switchboard Fixing', description: 'Need an electrician to replace 4 broken modular switchboards.', customerName: 'Amit Shah', customerPhone: '+91 9123456780', scheduledDate: '2026-06-16', status: 'pending', location: { address: 'Palasia Substation Grid area', lat: 22.6288, lng: 75.7852 } }
  ]);
  const createServiceBooking = (booking: Omit<ServiceBooking, 'id' | 'status'>) => {
    const newBooking: ServiceBooking = { ...booking, id: 'SB-' + Math.floor(10000 + Math.random() * 90000), status: 'pending' };
    setServiceBookings(prev => [newBooking, ...prev]);
    addLog(`Created service booking: ${newBooking.title}`);
  };
  const updateServiceBookingStatus = (id: string, status: ServiceBooking['status'], electricianId?: string, electricianName?: string) => {
    setServiceBookings(prev => prev.map(sb => sb.id === id ? { ...sb, status, electricianId, electricianName } : sb));
    addLog(`Updated service booking ${id} status to ${status}`);
  };

  // Bulk Quotes state
  const [bulkQuotationRequests, setBulkQuotationRequests] = useState<BulkQuotationRequest[]>([
    { id: 'BQR-1', productId: 'P2', productName: 'Polycab FR Cooper Wire 2.5sqmm (90m)', quantity: 50, targetPrice: 1600, supplierId: 'Apex Electricals', supplierName: 'Apex Electricals', customerName: 'Saakshi (Electrician)', status: 'pending' }
  ]);
  const createBulkQuoteRequest = (req: Omit<BulkQuotationRequest, 'id' | 'status'>) => {
    const newReq: BulkQuotationRequest = { ...req, id: 'BQR-' + Math.floor(10000 + Math.random() * 90000), status: 'pending' };
    setBulkQuotationRequests(prev => [newReq, ...prev]);
    addLog(`Submitted bulk quote negotiation request for ${newReq.productName}`);
  };
  const updateBulkQuoteStatus = (id: string, status: BulkQuotationRequest['status'], counterPrice?: number) => {
    setBulkQuotationRequests(prev => prev.map(r => r.id === id ? { ...r, status, counterPrice } : r));
    addLog(`Updated bulk quote ${id} status to ${status}`);
  };

  // Supplier Settings state
  const [supplierCoverageRadius, setSupplierCoverageRadius] = useState<number>(8.0);
  const [supplierLocation, setSupplierLocation] = useState<{ lat: number; lng: number }>({ lat: 22.6328, lng: 75.7792 });
  const addSupplierProduct = (prod: Product) => {
    setProducts(prev => [prod, ...prev]);
    addLog(`Supplier uploaded new product: ${prod.name}`);
  };
  const updateSupplierProductStock = (id: string, stock: number) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock, availability: stock > 0 } : p));
    addLog(`Updated stock level for product ID ${id}`);
  };
  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    addLog(`Order status updated to ${status} for order ID ${id}`);
  };

  // Google Maps Key state
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState<string>(() => localStorage.getItem('google_maps_api_key') || '');
  const setGoogleMapsApiKeyHandler = (key: string) => {
    setGoogleMapsApiKey(key);
    localStorage.setItem('google_maps_api_key', key);
    addLog('Google Maps API key saved.');
  };

  const addLog = (text: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${text}`, ...prev.slice(0, 49)]);
  };

  const login = (name: string, locality: string, role?: 'Customer' | 'Electrician' | 'Supplier') => {
    const mockUser: AccountInfo = {
      id: 'ACC-' + Math.floor(100000 + Math.random() * 900000),
      name: name || 'Saakshi Pardeshi',
      accountNo: '30294871920',
      meterNo: 'MTR-8849302',
      address: `Colony: ${locality || location.colony}, ${location.city}, ${location.state}`,
      locality: locality || location.colony,
      loadLimitKw: 5.0,
      currentBalance: 1420.00,
      role: role || 'Customer'
    };
    setUser(mockUser);
    setLocation(prev => ({ ...prev, colony: locality || prev.colony }));
    addLog(`User ${name} logged in successfully as ${role || 'Customer'}. Locality: ${locality || location.colony}`);
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setComplaints([]);
    setOrders([]);
    setActiveTab('dashboard');
    clearAiMessages();
    addLog('User logged out.');
  };

  const payBill = (billId: string) => {
    setBills(prev => prev.map(bill => {
      if (bill.id === billId) {
        const txnId = 'TXN-' + Math.floor(1000000000 + Math.random() * 9000000000);
        const timestamp = new Date().toLocaleString();
        addLog(`Real-Time Payment API. Paid ₹${bill.amount} for Bill ID ${bill.id}. Transaction: ${txnId}`);
        return {
          ...bill,
          status: 'Paid',
          transactionId: txnId,
          paymentTimestamp: timestamp
        };
      }
      return bill;
    }));
  };

  const addComplaint = (category: Complaint['category'], description: string, customDetails?: string) => {
    const complaintId = 'CMP-' + Math.floor(100000 + Math.random() * 900000);
    const technicians = ['Ramesh Kumar', 'Sunil Yadav', 'Alok Sharma', 'Vikram Singh'];
    const selectedTech = technicians[Math.floor(Math.random() * technicians.length)];
    const techPhone = '+91 98' + Math.floor(10000000 + Math.random() * 90000000);

    const newComplaint: Complaint = {
      id: complaintId,
      category,
      priority: category === 'Emergency' ? 'Critical' : category === 'Outage' ? 'High' : 'Medium',
      description: category === 'Others' ? `[Others] ${description}` : description,
      status: 'Acknowledged',
      createdAt: new Date().toLocaleTimeString(),
      slaCallbackMinutesRemaining: 10,
      slaArrivalMinutesRemaining: 60,
      technicianName: selectedTech,
      technicianPhone: techPhone,
      technicianLocation: { lat: 22.63 + (Math.random() - 0.5) * 0.02, lng: 75.78 + (Math.random() - 0.5) * 0.02 },
      customDetails
    };

    setComplaints(prev => [newComplaint, ...prev]);
    addLog(`Logged complaint: ${complaintId} (${category}). Assigned to: ${selectedTech}.`);
    return newComplaint;
  };

  const triggerEmergency = (hazardType: string, description: string, customDetails?: string) => {
    const complaintId = 'EMG-' + Math.floor(100000 + Math.random() * 900000);
    const newEmergency: Complaint = {
      id: complaintId,
      category: 'Emergency',
      priority: 'Critical',
      description: `[CRITICAL HAZARD: ${hazardType}] ${description}`,
      status: 'Acknowledged',
      createdAt: new Date().toLocaleTimeString(),
      slaCallbackMinutesRemaining: 10,
      slaArrivalMinutesRemaining: 60,
      technicianName: 'Emergency Response Squad Alpha',
      technicianPhone: '+91 999 112 0911',
      technicianLocation: { lat: 22.6328, lng: 75.7792 },
      customDetails
    };

    setComplaints(prev => [newEmergency, ...prev]);
    addLog(`EMERGENCY: ${complaintId} - Type: ${hazardType}. Crews routed.`);
    return newEmergency;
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

  const placeOrder = (
    isBulk: boolean, 
    extra?: { address: string; emergencyMode: boolean; couponApplied: string; taxes: number; deliveryCharges: number }
  ) => {
    if (cart.length === 0) return;
    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const orderItemsLogs = cart.map(item => `${item.product.name} (x${item.quantity})`).join(', ');

    const newOrders = cart.map((item, idx) => {
      const subtotal = item.product.price * item.quantity;
      let totalPaid = isBulk ? subtotal * 0.90 : subtotal;

      if (extra?.couponApplied === 'WELCOME10') {
        totalPaid *= 0.90;
      } else if (extra?.couponApplied === 'BULKSUPER') {
        totalPaid *= 0.85;
      }

      return {
        id: `${orderId}-${idx}`,
        productId: item.product.id,
        name: item.product.name, // Keep property mapping robust
        productName: item.product.name,
        quantity: item.quantity,
        totalPaid: totalPaid + (extra?.taxes || 0) + (extra?.deliveryCharges || 0),
        status: 'Processing' as const,
        etaMinutes: extra?.emergencyMode ? 5 : 10,
        deliveryAgentName: ['Raju Express', 'Somesh FastDelivery', 'Vijay Hyperlocal'][Math.floor(Math.random() * 3)],
        deliveryCoordinates: { progress: 0 },
        deliveryAddress: extra?.address || user?.address || 'Indore',
        supplierId: item.product.vendorName,
        supplierName: item.product.vendorName,
        emergencyMode: extra?.emergencyMode || false,
        couponApplied: extra?.couponApplied || '',
        taxes: extra?.taxes || 0,
        deliveryCharges: extra?.deliveryCharges || 0,
        isBulk
      };
    });

    setOrders(prev => [...newOrders, ...prev]);
    
    // Deduct stock
    setProducts(prevProds => prevProds.map(prod => {
      const cartItem = cart.find(item => item.product.id === prod.id);
      if (cartItem) {
        return { ...prod, stock: Math.max(0, prod.stock - cartItem.quantity), availability: Math.max(0, prod.stock - cartItem.quantity) > 0 };
      }
      return prod;
    }));

    addLog(`Hyperlocal Order ${orderId} placed (Items: ${orderItemsLogs}). Deliver in ${extra?.emergencyMode ? '5' : '10'} minutes.`);
    setCart([]);
  };


  const triggerMockOutage = () => {
    const baseLat = gpsCoordinates?.lat || 22.6328;
    const baseLng = gpsCoordinates?.lng || 75.7792;
    const newOutage: Outage = {
      id: 'OUT-' + Math.floor(100 + Math.random() * 900),
      sectorName: `Sector near ${location.colony || 'Vijay Nagar'}`,
      status: 'Active',
      reason: 'Transformer Overheating (Summer Load management)',
      affectedCustomers: Math.floor(200 + Math.random() * 600),
      estRestorationTime: '90 mins remaining',
      safetyNotice: 'Limit generator usage inside closed structures to avoid carbon monoxide hazard.',
      lat: baseLat + (Math.random() - 0.5) * 0.008,
      lng: baseLng + (Math.random() - 0.5) * 0.008,
      city: location.city,
      district: location.district,
      state: location.state,
      pincode: location.pincode
    };
    setOutages(prev => [newOutage, ...prev]);
    addLog(`Substation Telemetry: Outage reported in ${newOutage.sectorName}.`);
  };

  // Simulation loop for SLAs and Delivery counts
  useEffect(() => {
    const timer = setInterval(() => {
      // 1. Advance complaints SLA and status
      setComplaints(prev => prev.map(complaint => {
        if (complaint.status === 'Resolved') return complaint;

        let nextStatus: Complaint['status'] = complaint.status;
        let callbackTime = Math.max(0, complaint.slaCallbackMinutesRemaining - 1);
        let arrivalTime = Math.max(0, complaint.slaArrivalMinutesRemaining - 1);

        if (complaint.status === 'Acknowledged' && callbackTime <= 8) {
          nextStatus = 'Callback';
          addLog(`Automated Callback initiated for Complaint ${complaint.id}`);
        } else if (complaint.status === 'Callback' && callbackTime <= 6) {
          nextStatus = 'Dispatched';
          addLog(`Technician ${complaint.technicianName} dispatched for Complaint ${complaint.id}`);
        } else if (complaint.status === 'Dispatched' && arrivalTime <= 45) {
          nextStatus = 'Arrived';
          addLog(`Technician ${complaint.technicianName} arrived at site for ${complaint.id}`);
        } else if (complaint.status === 'Arrived' && arrivalTime <= 20) {
          nextStatus = 'Resolved';
          addLog(`Complaint ${complaint.id} marked as RESOLVED by technician.`);
        }

        let techLoc = complaint.technicianLocation;
        if (techLoc && nextStatus === 'Dispatched') {
          techLoc = {
            lat: techLoc.lat + (22.6328 - techLoc.lat) * 0.1,
            lng: techLoc.lng + (75.7792 - techLoc.lng) * 0.1,
          };
        }

        return {
          ...complaint,
          status: nextStatus,
          slaCallbackMinutesRemaining: callbackTime,
          slaArrivalMinutesRemaining: arrivalTime,
          technicianLocation: techLoc
        };
      }));

      // 2. Advance marketplace orders
      setOrders(prev => prev.map(order => {
        if (order.status === 'Delivered') return order;

        let nextStatus: Order['status'] = order.status;
        let nextEta = Math.max(0, order.etaMinutes - 1);
        let progress = order.deliveryCoordinates.progress + 10;

        if (progress >= 100) {
          progress = 100;
          nextStatus = 'Delivered';
          addLog(`Order ${order.id} delivered within 10 minutes. Digital invoice ready.`);
        } else if (progress >= 70) {
          nextStatus = 'Near Area';
        } else if (progress >= 30) {
          nextStatus = 'Dispatched';
        }

        return {
          ...order,
          status: nextStatus,
          etaMinutes: nextEta,
          deliveryCoordinates: { progress }
        };
      }));

    }, 6000);

    return () => clearInterval(timer);
  }, []);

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
