import React, { createContext, useContext, useState, useEffect } from 'react';

// Define Interfaces matching CONTEXT7.md
export interface AccountInfo {
  id: string;
  name: string;
  accountNo: string;
  meterNo: string;
  address: string;
  locality: string;
  loadLimitKw: number;
  currentBalance: number;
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
}

export interface Complaint {
  id: string;
  category: 'Outage' | 'Voltage' | 'Meter' | 'Billing' | 'Emergency';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  description: string;
  status: 'Acknowledged' | 'Callback' | 'Dispatched' | 'Arrived' | 'Resolved';
  createdAt: string;
  slaCallbackMinutesRemaining: number;
  slaArrivalMinutesRemaining: number;
  technicianName?: string;
  technicianPhone?: string;
  technicianLocation?: { lat: number; lng: number };
}

export interface Product {
  id: string;
  name: string;
  category: 'Wires' | 'Switches' | 'MCBs' | 'Tools' | 'Safety Gear' | 'Meters';
  price: number;
  stock: number;
  vendorName: string;
  vendorDistanceMiles: number;
  rating: number;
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
}

interface AppContextType {
  user: AccountInfo | null;
  activeTab: string;
  bills: Bill[];
  outages: Outage[];
  complaints: Complaint[];
  products: Product[];
  cart: { product: Product; quantity: number }[];
  orders: Order[];
  logs: string[];
  login: (name: string, locality: string) => void;
  logout: () => void;
  setActiveTab: (tab: string) => void;
  payBill: (billId: string) => void;
  addComplaint: (category: Complaint['category'], description: string) => Complaint;
  triggerEmergency: (hazardType: string, description: string) => Complaint;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (isBulk: boolean) => void;
  addLog: (text: string) => void;
  triggerMockOutage: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialProducts: Product[] = [
  { id: 'P1', name: 'Polycab 2.5sqmm Copper Wire (90m)', category: 'Wires', price: 1850, stock: 14, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.4, rating: 4.8 },
  { id: 'P2', name: 'Havells 16A MCB Single Pole', category: 'MCBs', price: 220, stock: 45, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.9, rating: 4.6 },
  { id: 'P3', name: 'Anchor Roma 6-Module Switch Plate', category: 'Switches', price: 180, stock: 8, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.4, rating: 4.4 },
  { id: 'P4', name: 'Fluke 115 Digital Multimeter', category: 'Tools', price: 9500, stock: 3, vendorName: 'Industrial Tools Corp', vendorDistanceMiles: 1.2, rating: 4.9 },
  { id: 'P5', name: 'Electrician Insulated Safety Gloves 11KV', category: 'Safety Gear', price: 450, stock: 25, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.9, rating: 4.7 },
  { id: 'P6', name: 'Secure Single Phase Smart Meter', category: 'Meters', price: 3200, stock: 12, vendorName: 'Grid Systems Ltd', vendorDistanceMiles: 2.5, rating: 4.5 },
  { id: 'P7', name: 'Finolex 1.5sqmm FR Wire (90m)', category: 'Wires', price: 1450, stock: 19, vendorName: 'Metro Wires & Lights', vendorDistanceMiles: 0.9, rating: 4.7 },
  { id: 'P8', name: 'Wipro 12W Smart LED Bulb', category: 'Switches', price: 299, stock: 60, vendorName: 'Apex Electricals', vendorDistanceMiles: 0.4, rating: 4.5 },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AccountInfo | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [logs, setLogs] = useState<string[]>(['System Initialized. Awaiting customer connection...']);
  
  const [bills, setBills] = useState<Bill[]>([
    { id: 'BILL-0626', billingMonth: 'June 2026', amount: 1420.00, dueDate: '2026-06-20', status: 'Pending' },
    { id: 'BILL-0526', billingMonth: 'May 2026', amount: 1850.00, dueDate: '2026-05-20', status: 'Paid', transactionId: 'TXN-9847120489', paymentTimestamp: '2026-05-18 10:14 AM' },
    { id: 'BILL-0426', billingMonth: 'April 2026', amount: 2100.00, dueDate: '2026-04-20', status: 'Paid', transactionId: 'TXN-1039847192', paymentTimestamp: '2026-04-15 04:32 PM' }
  ]);

  const [outages, setOutages] = useState<Outage[]>([
    { id: 'OUT-1', sectorName: 'Sector 4 (Vijay Nagar East)', status: 'Active', reason: 'Transformer Breakdown (Grid Overload)', affectedCustomers: 450, estRestorationTime: '45 mins remaining', safetyNotice: 'Avoid touching any metallic fences near sub-station 4B.' },
    { id: 'OUT-2', sectorName: 'Sector 7 (Scheme 54)', status: 'Scheduled', reason: 'Preventative Maintenance & Line Stringing', affectedCustomers: 1200, estRestorationTime: 'Tomorrow 10:00 AM - 01:00 PM', safetyNotice: 'Keep heavy appliances turned off during maintenance hours to prevent voltage surges.' },
    { id: 'OUT-3', sectorName: 'Sector 2 (Palasia Grid)', status: 'Resolved', reason: 'Substation Circuit Breaker Replacement', affectedCustomers: 850, estRestorationTime: 'Restored 30 mins ago' }
  ]);

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const addLog = (text: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${text}`, ...prev.slice(0, 49)]);
  };

  const login = (name: string, locality: string) => {
    const mockUser: AccountInfo = {
      id: 'ACC-' + Math.floor(100000 + Math.random() * 900000),
      name: name || 'Saakshi Pardeshi',
      accountNo: '30294871920',
      meterNo: 'MTR-8849302',
      address: `Flat 304, Energy Heights, ${locality || 'Vijay Nagar'}`,
      locality: locality || 'Vijay Nagar',
      loadLimitKw: 5.0,
      currentBalance: 1420.00
    };
    setUser(mockUser);
    addLog(`User ${name} logged in successfully with Phone OTP authentication. Local Area: ${locality}`);
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    setComplaints([]);
    setOrders([]);
    setActiveTab('dashboard');
    addLog('User logged out.');
  };

  const payBill = (billId: string) => {
    setBills(prev => prev.map(bill => {
      if (bill.id === billId) {
        const txnId = 'TXN-' + Math.floor(1000000000 + Math.random() * 9000000000);
        const timestamp = new Date().toLocaleString();
        addLog(`Real-Time Payment API triggered. Paid ₹${bill.amount} for Bill ID ${bill.id}. Transaction: ${txnId}`);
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

  const addComplaint = (category: Complaint['category'], description: string) => {
    const complaintId = 'CMP-' + Math.floor(100000 + Math.random() * 900000);
    const technicians = ['Ramesh Kumar', 'Sunil Yadav', 'Alok Sharma', 'Vikram Singh'];
    const selectedTech = technicians[Math.floor(Math.random() * technicians.length)];
    const techPhone = '+91 98' + Math.floor(10000000 + Math.random() * 90000000);

    const newComplaint: Complaint = {
      id: complaintId,
      category,
      priority: category === 'Outage' ? 'High' : 'Medium',
      description,
      status: 'Acknowledged',
      createdAt: new Date().toLocaleTimeString(),
      slaCallbackMinutesRemaining: 10,
      slaArrivalMinutesRemaining: 60,
      technicianName: selectedTech,
      technicianPhone: techPhone,
      technicianLocation: { lat: 22.7523 + (Math.random() - 0.5) * 0.01, lng: 75.8953 + (Math.random() - 0.5) * 0.01 }
    };

    setComplaints(prev => [newComplaint, ...prev]);
    addLog(`New Complaint logged: ${complaintId} (${category}). Assigned to: ${selectedTech}. Priority: ${newComplaint.priority}`);
    return newComplaint;
  };

  const triggerEmergency = (hazardType: string, description: string) => {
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
      technicianLocation: { lat: 22.7501, lng: 75.8912 }
    };

    setComplaints(prev => [newEmergency, ...prev]);
    addLog(`EMERGENCY TRIGGERED: ${complaintId} - Type: ${hazardType}. Safety alerts broadcasted to nearby grid units.`);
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

  const placeOrder = (isBulk: boolean) => {
    if (cart.length === 0) return;
    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
    const orderItemsLogs = cart.map(item => `${item.product.name} (x${item.quantity})`).join(', ');

    const newOrders = cart.map((item, idx) => {
      const subtotal = item.product.price * item.quantity;
      const totalPaid = isBulk ? subtotal * 0.90 : subtotal; // 10% Contractor discount
      return {
        id: `${orderId}-${idx}`,
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
        totalPaid,
        status: 'Processing' as const,
        etaMinutes: 10,
        deliveryAgentName: ['Raju Express', 'Somesh FastDelivery', 'Vijay Hyperlocal'][Math.floor(Math.random() * 3)],
        deliveryCoordinates: { progress: 0 }
      };
    });

    setOrders(prev => [...newOrders, ...prev]);
    
    // Deduct stock
    setProducts(prevProds => prevProds.map(prod => {
      const cartItem = cart.find(item => item.product.id === prod.id);
      if (cartItem) {
        return { ...prod, stock: Math.max(0, prod.stock - cartItem.quantity) };
      }
      return prod;
    }));

    addLog(`E-Commerce Order ${orderId} placed. Items: ${orderItemsLogs}. SLA Delivery Target: 10 minutes.`);
    setCart([]);
  };

  const triggerMockOutage = () => {
    const newOutage: Outage = {
      id: 'OUT-' + Math.floor(100 + Math.random() * 900),
      sectorName: user ? `Sector near ${user.locality}` : 'Sector 5 (Vijay Nagar West)',
      status: 'Active',
      reason: 'Transformer Overheating (Summer Load Management)',
      affectedCustomers: Math.floor(200 + Math.random() * 600),
      estRestorationTime: '90 mins remaining',
      safetyNotice: 'Limit generator usage inside closed structures to avoid carbon monoxide hazard.'
    };
    setOutages(prev => [newOutage, ...prev]);
    addLog(`Outage Telemetry Alert: New outage reported in ${newOutage.sectorName} due to ${newOutage.reason}.`);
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

        // Progress statuses over time to simulate real resolution workflows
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

        // Simulating GPS coordinates movement closer to center
        let techLoc = complaint.technicianLocation;
        if (techLoc && nextStatus === 'Dispatched') {
          // move slightly
          techLoc = {
            lat: techLoc.lat + (22.7533 - techLoc.lat) * 0.1,
            lng: techLoc.lng + (75.8973 - techLoc.lng) * 0.1,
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

    }, 6000); // Trigger simulation tick every 6 seconds (represents 1 minute in real-time)

    return () => clearInterval(timer);
  }, []);

  return (
    <AppContext.Provider value={{
      user,
      activeTab,
      bills,
      outages,
      complaints,
      products,
      cart,
      orders,
      logs,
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
