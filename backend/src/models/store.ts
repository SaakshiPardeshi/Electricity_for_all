// Interfaces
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
  category: string;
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

// In-Memory Database State Store
export class InMemoryDB {
  public static users: AccountInfo[] = [];
  public static otps: Map<string, { code: string; expiresAt: number }> = new Map();
  
  public static bills: Bill[] = [
    { id: 'BILL-0626', billingMonth: 'June 2026', amount: 1420.00, dueDate: '2026-06-20', status: 'Pending' },
    { id: 'BILL-0526', billingMonth: 'May 2026', amount: 1850.00, dueDate: '2026-05-20', status: 'Paid', transactionId: 'TXN-9847120489', paymentTimestamp: '2026-05-18 10:14 AM' },
    { id: 'BILL-0426', billingMonth: 'April 2026', amount: 2100.00, dueDate: '2026-04-20', status: 'Paid', transactionId: 'TXN-1039847192', paymentTimestamp: '2026-04-15 04:32 PM' }
  ];

  public static outages: Outage[] = [];
  public static complaints: Complaint[] = [];
  public static orders: Order[] = [];
  public static logs: string[] = ['System Initialized on Node Express Backend...'];
  
  public static savedAddresses: Address[] = [
    { id: 'ADDR-1', label: 'Home', addressLine: 'Plot 45, Vijay Nagar Sector 4', city: 'Indore', state: 'Madhya Pradesh', zip: '452010', lat: 22.6328, lng: 75.7792 },
    { id: 'ADDR-2', label: 'Office/Shop', addressLine: 'Bhawarkua Square Main Road', city: 'Indore', state: 'Madhya Pradesh', zip: '452001', lat: 22.6928, lng: 75.7892 }
  ];

  public static serviceBookings: ServiceBooking[] = [
    { id: 'SB-1', type: 'installation', title: 'Solar Panel Setup', description: 'Install a 3kW solar system under PM Surya Ghar Yojana.', customerName: 'Saakshi Pardeshi', customerPhone: '+91 9876543210', scheduledDate: '2026-06-18', status: 'pending', location: { address: 'Vijay Nagar, Indore', lat: 22.6328, lng: 75.7792 } },
    { id: 'SB-2', type: 'hiring', title: 'Switchboard Fixing', description: 'Need an electrician to replace 4 broken modular switchboards.', customerName: 'Amit Shah', customerPhone: '+91 9123456780', scheduledDate: '2026-06-16', status: 'pending', location: { address: 'Palasia Substation Grid area', lat: 22.6288, lng: 75.7852 } }
  ];

  public static bulkQuotationRequests: BulkQuotationRequest[] = [
    { id: 'BQR-1', productId: 'P2', productName: 'Polycab FR Cooper Wire 2.5sqmm (90m)', quantity: 50, targetPrice: 1600, supplierId: 'Apex Electricals', supplierName: 'Apex Electricals', customerName: 'Saakshi (Electrician)', status: 'pending' }
  ];

  // Seed Products spanning all 20 required categories
  public static products: Product[] = [
    {
      id: 'P1',
      name: 'Anchor Roma Modular Switch 6A',
      category: 'Switches',
      price: 45,
      stock: 120,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.6,
      reviews: ['Smooth click mechanism.', 'Long lasting and reliable.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%231e293b"%3E%3Crect width="60" height="80" x="20" y="10" rx="5" fill="%23475569" stroke="%23334155" stroke-width="2"/%3E%3Ccircle cx="50" cy="50" r="15" fill="%2394a3b8"/%3E%3Cline x1="50" y1="40" x2="50" y2="60" stroke="%23f8fafc" stroke-width="3"/%3E%3C/svg%3E',
      brand: 'Anchor',
      availability: true,
      specifications: { 'Model': 'P1-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '1 Year', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.6, author: 'Suresh M.', content: 'Smooth click mechanism.', date: '2026-06-10' },
        { rating: 4.4, author: 'Rajesh K.', content: 'Long lasting and reliable.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.5, distance: 0.3, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P2',
      name: 'Polycab FR Cooper Wire 2.5sqmm (90m)',
      category: 'Wires & Cables',
      price: 1850,
      stock: 15,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.8,
      reviews: ['High quality fire retardant wire.', 'Very flexible copper core.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Ccircle cx="50" cy="50" r="40" stroke="%23ef4444" stroke-width="8"/%3E%3Ccircle cx="50" cy="50" r="32" stroke="%23fbbf24" stroke-width="6"/%3E%3Ccircle cx="50" cy="50" r="24" stroke="%2310b981" stroke-width="4"/%3E%3C/svg%3E',
      brand: 'Polycab',
      availability: true,
      specifications: { 'Model': 'P2-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.8, author: 'Suresh M.', content: 'High quality fire retardant wire.', date: '2026-06-10' },
        { rating: 4.6, author: 'Rajesh K.', content: 'Very flexible copper core.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.6, distance: 0.3, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P3',
      name: 'Havells 16A Single Pole C-Curve MCB',
      category: 'MCBs',
      price: 220,
      stock: 45,
      vendorName: 'Metro Wires & Lights',
      vendorDistanceMiles: 0.8,
      rating: 4.7,
      reviews: ['Trips instantly on fault.', 'Standard DIN rail fitting.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="40" height="80" x="30" y="10" rx="3" fill="%23334155" stroke="%23475569" stroke-width="2"/%3E%3Crect width="16" height="30" x="42" y="25" fill="%23ef4444"/%3E%3C/svg%3E',
      brand: 'Havells',
      availability: true,
      specifications: { 'Model': 'P3-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.7, author: 'Suresh M.', content: 'Trips instantly on fault.', date: '2026-06-10' },
        { rating: 4.5, author: 'Rajesh K.', content: 'Standard DIN rail fitting.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Metro Wires & Lights', rating: 4.7, distance: 0.8, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P4',
      name: 'Legrand 8-Way Double Door Distribution Board',
      category: 'Distribution Boards',
      price: 1450,
      stock: 8,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.5,
      reviews: ['Excellent build metal box.', 'Spacious wiring chambers.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="80" height="70" x="10" y="15" fill="%23475569" stroke="%2364748b" stroke-width="3"/%3E%3Crect width="70" height="50" x="15" y="25" fill="%230f172a"/%3E%3Ccircle cx="25" cy="35" r="5" fill="%23ef4444"/%3E%3Ccircle cx="45" cy="35" r="5" fill="%23fbbf24"/%3E%3C/svg%3E',
      brand: 'Legrand',
      availability: true,
      specifications: { 'Model': 'P4-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '1 Year', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.5, author: 'Suresh M.', content: 'Excellent build metal box.', date: '2026-06-10' },
        { rating: 4.3, author: 'Rajesh K.', content: 'Spacious wiring chambers.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.8, distance: 0.3, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P5',
      name: 'Wipro 9W Smart LED Bulb RGB',
      category: 'Bulbs & LED Lights',
      price: 299,
      stock: 60,
      vendorName: 'Metro Wires & Lights',
      vendorDistanceMiles: 0.8,
      rating: 4.6,
      reviews: ['Vibrant color output.', 'Connects easily with Alexa.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Cpath d="M50,15 C35,15 25,25 25,40 C25,55 35,65 40,75 L60,75 C65,65 75,55 75,40 C75,25 65,15 50,15 Z" fill="%23e2e8f0" stroke="%23cbd5e1" stroke-width="2"/%3E%3Crect width="20" height="10" x="40" y="75" fill="%2394a3b8"/%3E%3C/svg%3E',
      brand: 'Wipro',
      availability: true,
      specifications: { 'Model': 'P5-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.6, author: 'Suresh M.', content: 'Vibrant color output.', date: '2026-06-10' },
        { rating: 4.4, author: 'Rajesh K.', content: 'Connects easily with Alexa.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Metro Wires & Lights', rating: 4.9, distance: 0.8, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P6',
      name: 'Orient Apex Ceiling Fan 1200mm',
      category: 'Fans',
      price: 1950,
      stock: 12,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.4,
      reviews: ['High speed air delivery.', 'Silent motor operation.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Ccircle cx="50" cy="50" r="15" fill="%2364748b" stroke="%23475569" stroke-width="2"/%3E%3Cline x1="50" y1="35" x2="50" y2="5" stroke="%2394a3b8" stroke-width="6"/%3E%3Cline x1="65" y1="50" x2="95" y2="50" stroke="%2394a3b8" stroke-width="6"/%3E%3Cline x1="35" y1="50" x2="5" y2="50" stroke="%2394a3b8" stroke-width="6"/%3E%3C/svg%3E',
      brand: 'Orient',
      availability: true,
      specifications: { 'Model': 'P6-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.4, author: 'Suresh M.', content: 'High speed air delivery.', date: '2026-06-10' },
        { rating: 4.2, author: 'Rajesh K.', content: 'Silent motor operation.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.5, distance: 0.3, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P7',
      name: 'Anchor Roma 3-Pin Socket 6A',
      category: 'Sockets & Plugs',
      price: 85,
      stock: 80,
      vendorName: 'Metro Wires & Lights',
      vendorDistanceMiles: 0.8,
      rating: 4.5,
      reviews: ['Sturdy pins connection.', 'Shutter protection works.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="60" x="20" y="20" rx="4" fill="%23cbd5e1" stroke="%2394a3b8" stroke-width="2"/%3E%3Ccircle cx="50" cy="35" r="5" fill="%231e293b"/%3E%3Ccircle cx="40" cy="55" r="4" fill="%231e293b"/%3E%3Ccircle cx="60" cy="55" r="4" fill="%231e293b"/%3E%3C/svg%3E',
      brand: 'Anchor',
      availability: true,
      specifications: { 'Model': 'P7-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '1 Year', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.5, author: 'Suresh M.', content: 'Sturdy pins connection.', date: '2026-06-10' },
        { rating: 4.3, author: 'Rajesh K.', content: 'Shutter protection works.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Metro Wires & Lights', rating: 4.6, distance: 0.8, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P8',
      name: 'Taparia Combination Pliers 8-Inch',
      category: 'Electrical Tools',
      price: 320,
      stock: 18,
      vendorName: 'Industrial Tools Corp',
      vendorDistanceMiles: 1.1,
      rating: 4.8,
      reviews: ['Excellent heavy insulation.', 'Tough metal jaws.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Cpath d="M30,30 L45,45 L50,45 L70,30" stroke="%23ef4444" stroke-width="8" stroke-linecap="round"/%3E%3Cpath d="M45,45 L35,85" stroke="%23334155" stroke-width="6"/%3E%3Cpath d="M50,45 L60,85" stroke="%23334155" stroke-width="6"/%3E%3C/svg%3E',
      brand: 'Taparia',
      availability: true,
      specifications: { 'Model': 'P8-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.8, author: 'Suresh M.', content: 'Excellent heavy insulation.', date: '2026-06-10' },
        { rating: 4.6, author: 'Rajesh K.', content: 'Tough metal jaws.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Industrial Tools Corp', rating: 4.7, distance: 1.1, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P9',
      name: 'Electrician Insulated Gloves 11kV',
      category: 'Safety Equipment',
      price: 450,
      stock: 25,
      vendorName: 'Metro Wires & Lights',
      vendorDistanceMiles: 0.8,
      rating: 4.9,
      reviews: ['Highly protective rubber gloves.', 'Mandatory safety for high volt work.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Cpath d="M30,80 C30,40 40,30 50,30 C60,30 70,40 70,80 Z" fill="%23fbbf24" stroke="%23f59e0b" stroke-width="2"/%3E%3C/svg%3E',
      brand: 'Havells',
      availability: true,
      specifications: { 'Model': 'P9-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.9, author: 'Suresh M.', content: 'Highly protective rubber gloves.', date: '2026-06-10' },
        { rating: 4.7, author: 'Rajesh K.', content: 'Mandatory safety for high volt work.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Metro Wires & Lights', rating: 4.8, distance: 0.8, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P10',
      name: 'Fluke 101 Pocket Digital Multimeter',
      category: 'Testers & Multimeters',
      price: 3800,
      stock: 4,
      vendorName: 'Industrial Tools Corp',
      vendorDistanceMiles: 1.1,
      rating: 4.9,
      reviews: ['Extremely accurate auto-ranging.', 'Compact pocket size.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="50" height="80" x="25" y="10" rx="5" fill="%23fbbf24" stroke="%23d97706" stroke-width="2"/%3E%3Crect width="36" height="25" x="32" y="20" fill="%230f172a"/%3E%3C/svg%3E',
      brand: 'Fluke',
      availability: true,
      specifications: { 'Model': 'P10-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '1 Year', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.9, author: 'Suresh M.', content: 'Extremely accurate auto-ranging.', date: '2026-06-10' },
        { rating: 4.7, author: 'Rajesh K.', content: 'Compact pocket size.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Industrial Tools Corp', rating: 4.9, distance: 1.1, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P11',
      name: 'Supreme PVC Conduit Pipe 25mm (3m)',
      category: 'PVC Pipes & Fittings',
      price: 65,
      stock: 150,
      vendorName: 'Bhawarkua Plumbing & Elec',
      vendorDistanceMiles: 1.5,
      rating: 4.3,
      reviews: ['Heavy grade PVC.', 'Bends easily with heat spring.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="15" height="90" x="42" y="5" rx="2" fill="%23cbd5e1" stroke="%2394a3b8" stroke-width="2"/%3E%3C/svg%3E',
      brand: 'Supreme',
      availability: true,
      specifications: { 'Model': 'P11-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.3, author: 'Suresh M.', content: 'Heavy grade PVC.', date: '2026-06-10' },
        { rating: 4.1, author: 'Rajesh K.', content: 'Bends easily with heat spring.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Bhawarkua Plumbing & Elec', rating: 4.5, distance: 1.5, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P12',
      name: 'Fan Capacitor 2.5uF 440V AC',
      category: 'Circuit Components',
      price: 45,
      stock: 200,
      vendorName: 'Metro Wires & Lights',
      vendorDistanceMiles: 0.8,
      rating: 4.4,
      reviews: ['Resolved slow fan speeds immediately.', 'Standard wire leads.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="30" height="50" x="35" y="25" rx="3" fill="%23ffffff" stroke="%23cbd5e1" stroke-width="2"/%3E%3Cpath d="M45,25 L45,10" stroke="%23ef4444" stroke-width="3"/%3E%3Cpath d="M55,25 L55,10" stroke="%23000000" stroke-width="3"/%3E%3C/svg%3E',
      brand: 'Orient',
      availability: true,
      specifications: { 'Model': 'P12-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.4, author: 'Suresh M.', content: 'Resolved slow fan speeds immediately.', date: '2026-06-10' },
        { rating: 4.2, author: 'Rajesh K.', content: 'Standard wire leads.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Metro Wires & Lights', rating: 4.6, distance: 0.8, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P13',
      name: 'TP-Link Tapo Smart Wi-Fi Plug 16A',
      category: 'Smart Home Devices',
      price: 999,
      stock: 15,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.6,
      reviews: ['Great for scheduling water geysers.', 'Real time power monitoring in app.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="50" height="60" x="25" y="20" rx="6" fill="%23f8fafc" stroke="%23cbd5e1" stroke-width="2"/%3E%3Ccircle cx="50" cy="45" r="8" fill="%2306b6d4"/%3E%3C/svg%3E',
      brand: 'Wipro',
      availability: true,
      specifications: { 'Model': 'P13-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '1 Year', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.6, author: 'Suresh M.', content: 'Great for scheduling water geysers.', date: '2026-06-10' },
        { rating: 4.4, author: 'Rajesh K.', content: 'Real time power monitoring in app.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.7, distance: 0.3, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P14',
      name: 'Luminous Red Charge 150Ah Tubular Battery',
      category: 'Inverters & Batteries',
      price: 12500,
      stock: 6,
      vendorName: 'Grid Systems Ltd',
      vendorDistanceMiles: 2.1,
      rating: 4.7,
      reviews: ['Excellent power backup capacity.', 'Minimal water maintenance.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="70" height="50" x="15" y="30" fill="%23ef4444" stroke="%23b91c1c" stroke-width="3"/%3E%3Ccircle cx="30" cy="25" r="5" fill="%23475569"/%3E%3Ccircle cx="70" cy="25" r="5" fill="%23475569"/%3E%3C/svg%3E',
      brand: 'Luminous',
      availability: true,
      specifications: { 'Model': 'P14-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.7, author: 'Suresh M.', content: 'Excellent power backup capacity.', date: '2026-06-10' },
        { rating: 4.5, author: 'Rajesh K.', content: 'Minimal water maintenance.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Grid Systems Ltd', rating: 4.8, distance: 2.1, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P15',
      name: 'Loom Solar panel 50W / 12V Mono',
      category: 'Solar Equipment',
      price: 2400,
      stock: 10,
      vendorName: 'Grid Systems Ltd',
      vendorDistanceMiles: 2.1,
      rating: 4.8,
      reviews: ['Generates power even in cloudy weather.', 'Highly efficient monocrystalline.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="70" height="80" x="15" y="10" fill="%231e3a8a" stroke="%233b82f6" stroke-width="3"/%3E%3Cline x1="15" y1="30" x2="85" y2="30" stroke="%2360a5fa" stroke-width="2"/%3E%3Cline x1="15" y1="50" x2="85" y2="50" stroke="%2360a5fa" stroke-width="2"/%3E%3Cline x1="15" y1="70" x2="85" y2="70" stroke="%2360a5fa" stroke-width="2"/%3E%3Cline x1="50" y1="10" x2="50" y2="90" stroke="%2360a5fa" stroke-width="2"/%3E%3C/svg%3E',
      brand: 'Loom Solar',
      availability: true,
      specifications: { 'Model': 'P15-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.8, author: 'Suresh M.', content: 'Generates power even in cloudy weather.', date: '2026-06-10' },
        { rating: 4.6, author: 'Rajesh K.', content: 'Highly efficient monocrystalline.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Grid Systems Ltd', rating: 4.9, distance: 2.1, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P16',
      name: '10kVA Pole Mounted Step-Down Transformer',
      category: 'Transformers',
      price: 45000,
      stock: 2,
      vendorName: 'Grid Systems Ltd',
      vendorDistanceMiles: 2.1,
      rating: 4.9,
      reviews: ['Utility standard copper wound.', 'Corrosion resistant tank.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="70" x="20" y="15" fill="%23475569" stroke="%23334155" stroke-width="3"/%3E%3Cpath d="M30,15 L30,5" stroke="%23cbd5e1" stroke-width="4"/%3E%3Cpath d="M50,15 L50,5" stroke="%23cbd5e1" stroke-width="4"/%3E%3Cpath d="M70,15 L70,5" stroke="%23cbd5e1" stroke-width="4"/%3E%3C/svg%3E',
      brand: 'Siemens',
      availability: true,
      specifications: { 'Model': 'P16-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '1 Year', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.9, author: 'Suresh M.', content: 'Utility standard copper wound.', date: '2026-06-10' },
        { rating: 4.7, author: 'Rajesh K.', content: 'Corrosion resistant tank.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Grid Systems Ltd', rating: 4.5, distance: 2.1, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P17',
      name: 'Wago wire connectors 3-Port (Pack of 50)',
      category: 'Connectors',
      price: 450,
      stock: 40,
      vendorName: 'Metro Wires & Lights',
      vendorDistanceMiles: 0.8,
      rating: 4.6,
      reviews: ['Replaced messy electrical tape.', 'Solid wire connections.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="50" height="30" x="25" y="35" rx="3" fill="%23f97316" stroke="%23ea580c" stroke-width="2"/%3E%3Crect width="10" height="20" x="32" y="40" fill="%2394a3b8"/%3E%3Crect width="10" height="20" x="45" y="40" fill="%2394a3b8"/%3E%3Crect width="10" height="20" x="58" y="40" fill="%2394a3b8"/%3E%3C/svg%3E',
      brand: 'Anchor',
      availability: true,
      specifications: { 'Model': 'P17-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.6, author: 'Suresh M.', content: 'Replaced messy electrical tape.', date: '2026-06-10' },
        { rating: 4.4, author: 'Rajesh K.', content: 'Solid wire connections.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Metro Wires & Lights', rating: 4.6, distance: 0.8, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P18',
      name: 'L&T C-Line HRC Fuse link 63A',
      category: 'Fuses',
      price: 180,
      stock: 75,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.5,
      reviews: ['Fits standard fuse holders.', 'Good backup circuit safety.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Ccircle cx="50" cy="50" r="10" fill="%2394a3b8"/%3E%3Crect width="15" height="60" x="42" y="20" fill="%23f8fafc" stroke="%23cbd5e1" stroke-width="2"/%3E%3C/svg%3E',
      brand: 'Polycab',
      availability: true,
      specifications: { 'Model': 'P18-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.5, author: 'Suresh M.', content: 'Fits standard fuse holders.', date: '2026-06-10' },
        { rating: 4.3, author: 'Rajesh K.', content: 'Good backup circuit safety.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.7, distance: 0.3, lat: 22.6328, lng: 75.7792 }
    },
    {
      id: 'P19',
      name: 'Siemens 3-Pole 32A AC Contactor',
      category: 'Industrial Components',
      price: 3200,
      stock: 5,
      vendorName: 'Grid Systems Ltd',
      vendorDistanceMiles: 2.1,
      rating: 4.8,
      reviews: ['Heavy duty contractor for industrial pumps.', 'Reliable coil operation.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none"%3E%3Crect width="60" height="60" x="20" y="20" rx="3" fill="%231e293b" stroke="%23334155" stroke-width="3"/%3E%3Crect width="40" height="20" x="30" y="30" fill="%23475569"/%3E%3C/svg%3E',
      brand: 'Siemens',
      availability: true,
      specifications: { 'Model': 'P19-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '2 Years', 'Material': 'Copper / Steel Alloy' },
      reviewsDetail: [
        { rating: 4.8, author: 'Suresh M.', content: 'Heavy duty contractor for industrial pumps.', date: '2026-06-10' },
        { rating: 4.6, author: 'Rajesh K.', content: 'Reliable coil operation.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Grid Systems Ltd', rating: 4.8, distance: 2.1, lat: 22.6378, lng: 75.7842 }
    },
    {
      id: 'P20',
      name: 'Modular PVC Surface Gang Box 2-Module',
      category: 'Others',
      price: 35,
      stock: 90,
      vendorName: 'Apex Electricals',
      vendorDistanceMiles: 0.3,
      rating: 4.4,
      reviews: ['Nice surface finish.', 'Perfect fit for modular sockets.'],
      imageUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="%23cbd5e1"%3E%3Crect width="50" height="50" x="25" y="25" rx="3" fill="%23f1f5f9" stroke="%23cbd5e1" stroke-width="2"/%3E%3C/svg%3E',
      brand: 'Legrand',
      availability: true,
      specifications: { 'Model': 'P20-Series', 'Compliance': 'ISI Certified, IEC Standard', 'Warranty': '5 Years', 'Material': 'High-grade PVC / Polycarbonate' },
      reviewsDetail: [
        { rating: 4.4, author: 'Suresh M.', content: 'Nice surface finish.', date: '2026-06-10' },
        { rating: 4.2, author: 'Rajesh K.', content: 'Perfect fit for modular sockets.', date: '2026-06-08' }
      ],
      supplierInfo: { name: 'Apex Electricals', rating: 4.9, distance: 0.3, lat: 22.6328, lng: 75.7792 }
    }
  ];

  public static addLog(text: string): void {
    const timestamp = new Date().toLocaleTimeString();
    InMemoryDB.logs.unshift(`[${timestamp}] ${text}`);
    if (InMemoryDB.logs.length > 50) {
      InMemoryDB.logs.pop();
    }
  }

  public static generateMockOutages(city: string, district: string, state: string, pincode: string, coords: { lat: number; lng: number }): Outage[] {
    const baseLat = coords.lat;
    const baseLng = coords.lng;
    return [
      {
        id: `OUT-${city.slice(0, 3).toUpperCase()}-1`,
        sectorName: `Vijay Nagar Substation Alpha`,
        status: 'Active',
        reason: 'Transformer Overload Fault',
        affectedCustomers: 340,
        estRestorationTime: '45 mins remaining',
        safetyNotice: `High voltage warning in Vijay Nagar Sector A. Avoid power grids.`,
        lat: baseLat + 0.003,
        lng: baseLng - 0.004,
        city,
        district,
        state,
        pincode
      },
      {
        id: `OUT-${city.slice(0, 3).toUpperCase()}-2`,
        sectorName: `Indore City Substation Beta`,
        status: 'Scheduled',
        reason: 'Preventative Grid Stringing & Upgrade',
        affectedCustomers: 780,
        estRestorationTime: 'Tomorrow 09:00 AM - 12:00 PM',
        safetyNotice: 'Expect brief voltage fluctuations. Keep computing equipment unplugged.',
        lat: baseLat - 0.005,
        lng: baseLng + 0.006,
        city,
        district,
        state,
        pincode
      },
      {
        id: `OUT-${city.slice(0, 3).toUpperCase()}-3`,
        sectorName: `${district} Grid Center`,
        status: 'Resolved',
        reason: 'Faulty Insulator Replacements',
        affectedCustomers: 1200,
        estRestorationTime: 'Restored 15 mins ago',
        lat: baseLat + 0.008,
        lng: baseLng + 0.002,
        city,
        district,
        state,
        pincode
      }
    ];
  }
}
