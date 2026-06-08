# Data Context & State Schemas - "Electricity_for_all"

This document records the exact state structures and transition lifecycles for our simulated utilities portal.

---

## 1. Data Interfaces

### A. Customer Session
```typescript
interface AccountInfo {
  id: string;
  name: string;
  accountNo: string;
  meterNo: string;
  address: string;
  locality: string;
  loadLimitKw: number; // e.g., 5 kW
  currentBalance: number;
}
```

### B. Billing
```typescript
interface Bill {
  id: string;
  billingMonth: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending';
  transactionId?: string;
  paymentTimestamp?: string;
}
```

### C. Outages
```typescript
interface Outage {
  id: string;
  sectorName: string;
  status: 'Active' | 'Scheduled' | 'Resolved';
  reason: string;
  affectedCustomers: number;
  estRestorationTime: string; // e.g. "45 minutes" or "14:30 PM"
  safetyNotice?: string;
}
```

### D. Smart Complaints (SLA Driven)
```typescript
interface Complaint {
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
```

### E. Marketplace (10-Minute Hyperlocal E-Commerce)
```typescript
interface Product {
  id: string;
  name: string;
  category: 'Wires' | 'Switches' | 'MCBs' | 'Tools' | 'Safety Gear' | 'Meters';
  price: number;
  stock: number;
  vendorName: string;
  vendorDistanceMiles: number;
  rating: number;
}

interface Order {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPaid: number;
  status: 'Processing' | 'Dispatched' | 'Near Area' | 'Delivered';
  etaMinutes: number; // Starts at 10 and counts down
  deliveryAgentName: string;
  deliveryCoordinates: { progress: number }; // 0 to 100% path
}
```

---

## 2. Business Flow Diagrams

### Complaint Ticket Lifecycle (SLA Tracking)
```mermaid
graph TD
    A[Log Complaint] --> B{Is Emergency?}
    B -- Yes --> C[Set Priority CRITICAL]
    B -- No --> D[Set Priority Medium/High]
    C --> E[Trigger Emergency Response Panel]
    D --> F[Acknowledgement & SLA Start]
    E --> F
    F --> G[Automated Callback - SLA 10min]
    G --> H[Technician Dispatch - SLA Immediate]
    H --> I[Technician Arrival - SLA 60min]
    I --> J[Work in Progress]
    J --> K[Resolution & Status Update]
```

### Hyperlocal 10-Minute Delivery Lifecycle
```mermaid
graph TD
    A[Order Confirmed] --> B[Simulate stock deduction from local vendor]
    B --> C[Assign nearby delivery rider - 2min]
    C --> D[Rider Out for Delivery - ETA 8min]
    D --> E[Progress mapping simulation 0% to 100%]
    E --> F[Arrived & Invoice Generated]
```
