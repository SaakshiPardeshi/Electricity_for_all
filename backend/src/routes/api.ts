import { Router, Request, Response } from 'express';
import { InMemoryDB, Outage, Complaint, Order, ServiceBooking, BulkQuotationRequest, Product } from '../models/store';
import twilio from 'twilio';
import nodemailer from 'nodemailer';

const router = Router();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_PHONE_NUMBER;

let twilioClient: any = null;
if (accountSid && authToken) {
  twilioClient = twilio(accountSid, authToken);
}

async function sendSMS(to: string, message: string) {
  let formattedTo = to.trim().replace(/\s+/g, '').replace(/[-()]/g, '');
  if (!formattedTo.startsWith('+')) {
    if (formattedTo.startsWith('91') && formattedTo.length === 12) {
      formattedTo = '+' + formattedTo;
    } else {
      formattedTo = '+91' + formattedTo;
    }
  }

  if (twilioClient && twilioNumber) {
    try {
      await twilioClient.messages.create({
        body: message,
        from: twilioNumber,
        to: formattedTo
      });
      InMemoryDB.addLog(`[SMS] OTP message successfully dispatched to ${formattedTo} via Twilio.`);
    } catch (error: any) {
      InMemoryDB.addLog(`[SMS ERROR] Failed to dispatch SMS to ${formattedTo}: ${error.message}`);
      console.error('Twilio SMS error:', error);
    }
  } else {
    InMemoryDB.addLog(`[SMS SIMULATED] To: ${formattedTo} | Message: ${message}`);
  }
}

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

let emailTransporter: any = null;
if (emailUser && emailPass) {
  emailTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPass
    }
  });
}

async function sendEmail(to: string, subject: string, message: string) {
  if (emailTransporter && emailUser) {
    try {
      await emailTransporter.sendMail({
        from: `"Smart Grid Portal" <${emailUser}>`,
        to: to,
        subject: subject,
        text: message
      });
      InMemoryDB.addLog(`[EMAIL] OTP message successfully dispatched to ${to} via Gmail/SMTP.`);
    } catch (error: any) {
      InMemoryDB.addLog(`[EMAIL ERROR] Failed to dispatch email to ${to}: ${error.message}`);
      console.error('Nodemailer email error:', error);
    }
  } else {
    InMemoryDB.addLog(`[EMAIL SIMULATED] To: ${to} | Subject: ${subject} | Message: ${message}`);
  }
}

// ==========================================
// 1. AUTHENTICATION & OTP
// ==========================================
router.post('/auth/register-send-otp', (req: Request, res: Response) => {
  const { email, mobile } = req.body;
  if (!email || !mobile) {
    return res.status(400).json({ error: 'Email and mobile are required' });
  }

  // Generate mock OTP codes
  const emailOtp = Math.floor(100000 + Math.random() * 900000).toString();
  const mobileOtp = Math.floor(100000 + Math.random() * 900000).toString();

  // Save to OTP map (expires in 60s)
  const expiresAt = Date.now() + 60 * 1000;
  InMemoryDB.otps.set(email, { code: emailOtp, expiresAt });
  InMemoryDB.otps.set(mobile, { code: mobileOtp, expiresAt });

  InMemoryDB.addLog(`OTP requested for email: ${email} and mobile: ${mobile}.`);
  InMemoryDB.addLog(`[TELEMETRY] Simulated Email OTP: ${emailOtp} | Mobile OTP: ${mobileOtp}`);

  // Dispatched via Twilio if configured
  sendSMS(mobile, `Your Smart Grid Registration Mobile OTP is: ${mobileOtp}. Valid for 60 seconds.`);

  // Dispatched via Gmail if configured
  sendEmail(email, 'Your Smart Grid Registration Email OTP', `Your Smart Grid Registration Email OTP is: ${emailOtp}. Valid for 60 seconds.`);

  const sendRealSMS = !!(twilioClient && twilioNumber);
  const sendRealEmail = !!(emailTransporter && emailUser);
  const isReal = sendRealSMS || sendRealEmail;

  const responseJson: any = {
    success: true,
    message: isReal ? 'Verification codes sent.' : 'Simulated OTP codes sent successfully.'
  };

  if (!sendRealEmail) {
    responseJson.emailOtp = emailOtp;
  }
  if (!sendRealSMS) {
    responseJson.mobileOtp = mobileOtp;
  }

  return res.json(responseJson);
});

router.post('/auth/register', (req: Request, res: Response) => {
  const { name, email, mobile, password, state, district, city, colony, pincode, role, emailOtp, mobileOtp } = req.body;

  if (!name || !email || !mobile || !role) {
    return res.status(400).json({ error: 'Name, email, mobile, and role are required' });
  }

  // OTP Validation (with hardcoded dev bypass 1234/123456)
  const isBypass = (emailOtp === '123456' && mobileOtp === '123456') || (emailOtp === '1234' && mobileOtp === '1234');
  
  if (!isBypass) {
    const savedEmailOtp = InMemoryDB.otps.get(email);
    const savedMobileOtp = InMemoryDB.otps.get(mobile);

    if (!savedEmailOtp || savedEmailOtp.code !== emailOtp || savedEmailOtp.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired Email OTP code' });
    }
    if (!savedMobileOtp || savedMobileOtp.code !== mobileOtp || savedMobileOtp.expiresAt < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired Mobile OTP code' });
    }
  }

  // Clean OTP keys
  InMemoryDB.otps.delete(email);
  InMemoryDB.otps.delete(mobile);

  // Register user
  const accountNo = Math.floor(30000000000 + Math.random() * 9000000000).toString();
  const meterNo = 'MTR-' + Math.floor(1000000 + Math.random() * 9000000);
  
  const newUser = {
    id: 'ACC-' + Math.floor(100000 + Math.random() * 900000),
    name,
    accountNo,
    meterNo,
    address: `Colony: ${colony || 'Vijay Nagar'}, ${city}, ${state}`,
    locality: colony || 'Vijay Nagar',
    loadLimitKw: 5.0,
    currentBalance: 0.0,
    role
  };

  InMemoryDB.users.push(newUser);
  InMemoryDB.addLog(`New user registered: ${name} as ${role}. Locality: ${newUser.locality}`);

  return res.json({ success: true, user: newUser });
});

router.post('/auth/login-send-otp', (req: Request, res: Response) => {
  const { identifier } = req.body; // mobile or email
  if (!identifier) {
    return res.status(400).json({ error: 'Mobile or Email identifier is required' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 60 * 1000;
  InMemoryDB.otps.set(identifier, { code: otp, expiresAt });

  InMemoryDB.addLog(`Login OTP requested for: ${identifier}.`);
  InMemoryDB.addLog(`[TELEMETRY] Simulated Login OTP: ${otp}`);

  // Dispatched via Twilio if configured and identifier is a phone number
  if (!identifier.includes('@')) {
    sendSMS(identifier, `Your Smart Grid Login OTP is: ${otp}. Valid for 60 seconds.`);
  } else {
    // Dispatched via Gmail if configured and identifier is an email address
    sendEmail(identifier, 'Your Smart Grid Login Email OTP', `Your Smart Grid Login OTP is: ${otp}. Valid for 60 seconds.`);
  }

  const isEmail = identifier.includes('@');
  const sendRealSMS = !isEmail && !!(twilioClient && twilioNumber);
  const sendRealEmail = isEmail && !!(emailTransporter && emailUser);
  const isReal = sendRealSMS || sendRealEmail;

  const responseJson: any = {
    success: true,
    message: isReal ? 'Verification code sent.' : 'Simulated OTP code sent.'
  };

  if (!isReal) {
    responseJson.otp = otp;
  }

  return res.json(responseJson);
});

router.post('/auth/login', (req: Request, res: Response) => {
  const { identifier, password, otp, isOtpLogin } = req.body;

  if (!identifier) {
    return res.status(400).json({ error: 'Mobile or email identifier is required' });
  }

  if (isOtpLogin) {
    const isBypass = otp === '123456' || otp === '1234';
    if (!isBypass) {
      const savedOtp = InMemoryDB.otps.get(identifier);
      if (!savedOtp || savedOtp.code !== otp || savedOtp.expiresAt < Date.now()) {
        return res.status(400).json({ error: 'Invalid or expired OTP code' });
      }
    }
    InMemoryDB.otps.delete(identifier);
  }

  // Return or generate account details
  let user = InMemoryDB.users.find(u => u.name.toLowerCase().includes(identifier.split('@')[0].toLowerCase()));
  if (!user) {
    // Generate default user session on the fly for login convenience
    const name = identifier.includes('@') ? identifier.split('@')[0] : 'Citizen User';
    user = {
      id: 'ACC-887410',
      name: name.charAt(0).toUpperCase() + name.slice(1),
      accountNo: '30294871920',
      meterNo: 'MTR-8849302',
      address: 'Vijay Nagar, Indore, Madhya Pradesh',
      locality: 'Vijay Nagar',
      loadLimitKw: 5.0,
      currentBalance: 1420.00,
      role: 'Customer'
    };
    InMemoryDB.users.push(user);
  }

  InMemoryDB.addLog(`User ${user.name} logged in successfully.`);
  return res.json({ success: true, user });
});

// ==========================================
// 2. OUTAGES
// ==========================================
router.get('/outages', (req: Request, res: Response) => {
  const { lat, lng, city, district, state, pincode } = req.query;

  if (InMemoryDB.outages.length === 0 && lat && lng) {
    const coords = { lat: parseFloat(lat as string), lng: parseFloat(lng as string) };
    const simulated = InMemoryDB.generateMockOutages(
      (city as string) || 'Indore',
      (district as string) || 'Indore',
      (state as string) || 'Madhya Pradesh',
      (pincode as string) || '452010',
      coords
    );
    InMemoryDB.outages = simulated;
  }

  return res.json(InMemoryDB.outages);
});

router.post('/outages/simulate', (req: Request, res: Response) => {
  const { colony, city, district, state, pincode, lat, lng } = req.body;

  const baseLat = parseFloat(lat as string) || 22.6328;
  const baseLng = parseFloat(lng as string) || 75.7792;

  const newOutage: Outage = {
    id: 'OUT-' + Math.floor(100 + Math.random() * 900),
    sectorName: `Sector near ${colony || 'Vijay Nagar'}`,
    status: 'Active',
    reason: 'Transformer Overheating (Summer Load management)',
    affectedCustomers: Math.floor(200 + Math.random() * 600),
    estRestorationTime: '90 mins remaining',
    safetyNotice: 'Limit generator usage inside closed structures to avoid carbon monoxide hazard.',
    lat: baseLat + (Math.random() - 0.5) * 0.008,
    lng: baseLng + (Math.random() - 0.5) * 0.008,
    city: city || 'Indore',
    district: district || 'Indore',
    state: state || 'Madhya Pradesh',
    pincode: pincode || '452010'
  };

  InMemoryDB.outages.unshift(newOutage);
  InMemoryDB.addLog(`Substation Telemetry: Outage simulated in ${newOutage.sectorName}.`);
  return res.json(newOutage);
});

// ==========================================
// 3. COMPLAINTS & EMERGENCY
// ==========================================
router.get('/complaints', (req: Request, res: Response) => {
  return res.json(InMemoryDB.complaints);
});

router.post('/complaints', (req: Request, res: Response) => {
  const { category, description, customDetails, lat, lng } = req.body;

  const complaintId = 'CMP-' + Math.floor(100000 + Math.random() * 900000);
  const technicians = ['Ramesh Kumar', 'Sunil Yadav', 'Alok Sharma', 'Vikram Singh'];
  const selectedTech = technicians[Math.floor(Math.random() * technicians.length)];
  const techPhone = '+91 98' + Math.floor(10000000 + Math.random() * 90000000);

  const baseLat = parseFloat(lat as string) || 22.6328;
  const baseLng = parseFloat(lng as string) || 75.7792;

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
    technicianLocation: { 
      lat: baseLat + (Math.random() - 0.5) * 0.02, 
      lng: baseLng + (Math.random() - 0.5) * 0.02 
    },
    customDetails
  };

  InMemoryDB.complaints.unshift(newComplaint);
  InMemoryDB.addLog(`Logged complaint: ${complaintId} (${category}). Assigned to: ${selectedTech}.`);
  return res.json(newComplaint);
});

router.post('/complaints/emergency', (req: Request, res: Response) => {
  const { hazardType, description, customDetails, lat, lng } = req.body;

  const complaintId = 'EMG-' + Math.floor(100000 + Math.random() * 900000);
  const baseLat = parseFloat(lat as string) || 22.6328;
  const baseLng = parseFloat(lng as string) || 75.7792;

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
    technicianLocation: { lat: baseLat, lng: baseLng },
    customDetails
  };

  InMemoryDB.complaints.unshift(newEmergency);
  InMemoryDB.addLog(`EMERGENCY: ${complaintId} - Type: ${hazardType}. Crews routed.`);
  return res.json(newEmergency);
});

// ==========================================
// 4. BILLS
// ==========================================
router.get('/bills', (req: Request, res: Response) => {
  return res.json(InMemoryDB.bills);
});

router.post('/bills/:id/pay', (req: Request, res: Response) => {
  const { id } = req.params;
  const bill = InMemoryDB.bills.find(b => b.id === id);

  if (!bill) {
    return res.status(404).json({ error: 'Bill not found' });
  }

  const txnId = 'TXN-' + Math.floor(1000000000 + Math.random() * 9000000000);
  const timestamp = new Date().toLocaleString();

  bill.status = 'Paid';
  bill.transactionId = txnId;
  bill.paymentTimestamp = timestamp;

  InMemoryDB.addLog(`Real-Time Payment API. Paid ₹${bill.amount} for Bill ID ${bill.id}. Transaction: ${txnId}`);
  return res.json(bill);
});

// ==========================================
// 5. PRODUCTS
// ==========================================
router.get('/products', (req: Request, res: Response) => {
  return res.json(InMemoryDB.products);
});

router.post('/products', (req: Request, res: Response) => {
  const prod: Product = req.body;
  if (!prod.id || !prod.name || !prod.category || !prod.price) {
    return res.status(400).json({ error: 'Product metadata missing' });
  }
  InMemoryDB.products.unshift(prod);
  InMemoryDB.addLog(`Supplier uploaded new product: ${prod.name}`);
  return res.json(prod);
});

router.put('/products/:id/stock', (req: Request, res: Response) => {
  const { id } = req.params;
  const { stock } = req.body;

  const product = InMemoryDB.products.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  product.stock = stock;
  product.availability = stock > 0;

  InMemoryDB.addLog(`Updated stock level for product ID ${id} to ${stock}`);
  return res.json(product);
});

// ==========================================
// 6. ORDERS
// ==========================================
router.get('/orders', (req: Request, res: Response) => {
  return res.json(InMemoryDB.orders);
});

router.post('/orders', (req: Request, res: Response) => {
  const { cart, isBulk, address, emergencyMode, couponApplied, taxes, deliveryCharges, userAddress } = req.body;

  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);
  const orderItemsLogs = cart.map((item: any) => `${item.product.name} (x${item.quantity})`).join(', ');

  const newOrders: Order[] = cart.map((item: any, idx: number) => {
    const subtotal = item.product.price * item.quantity;
    let totalPaid = isBulk ? subtotal * 0.90 : subtotal;

    if (couponApplied === 'WELCOME10') {
      totalPaid *= 0.90;
    } else if (couponApplied === 'BULKSUPER') {
      totalPaid *= 0.85;
    }

    // Deduct stock levels in-memory
    const originalProd = InMemoryDB.products.find(p => p.id === item.product.id);
    if (originalProd) {
      originalProd.stock = Math.max(0, originalProd.stock - item.quantity);
      originalProd.availability = originalProd.stock > 0;
    }

    return {
      id: `${orderId}-${idx}`,
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      totalPaid: totalPaid + (taxes || 0) + (deliveryCharges || 0),
      status: 'Processing' as const,
      etaMinutes: emergencyMode ? 5 : 10,
      deliveryAgentName: ['Raju Express', 'Somesh FastDelivery', 'Vijay Hyperlocal'][Math.floor(Math.random() * 3)],
      deliveryCoordinates: { progress: 0 },
      deliveryAddress: address || userAddress || 'Indore',
      supplierId: item.product.vendorName,
      supplierName: item.product.vendorName,
      emergencyMode: emergencyMode || false,
      couponApplied: couponApplied || '',
      taxes: taxes || 0,
      deliveryCharges: deliveryCharges || 0,
      isBulk
    };
  });

  InMemoryDB.orders.unshift(...newOrders);
  InMemoryDB.addLog(`Hyperlocal Order ${orderId} placed (Items: ${orderItemsLogs}). Deliver in ${emergencyMode ? '5' : '10'} minutes.`);
  return res.json(newOrders);
});

router.put('/orders/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = InMemoryDB.orders.find(o => o.id === id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  order.status = status;
  InMemoryDB.addLog(`Order status updated to ${status} for order ID ${id}`);
  return res.json(order);
});

// ==========================================
// 7. SERVICE BOOKINGS
// ==========================================
router.get('/bookings', (req: Request, res: Response) => {
  return res.json(InMemoryDB.serviceBookings);
});

router.post('/bookings', (req: Request, res: Response) => {
  const booking: Omit<ServiceBooking, 'id' | 'status'> = req.body;
  
  const newBooking: ServiceBooking = { 
    ...booking, 
    id: 'SB-' + Math.floor(10000 + Math.random() * 90000), 
    status: 'pending' 
  };
  
  InMemoryDB.serviceBookings.unshift(newBooking);
  InMemoryDB.addLog(`Created service booking: ${newBooking.title}`);
  return res.json(newBooking);
});

router.put('/bookings/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, electricianId, electricianName } = req.body;

  const booking = InMemoryDB.serviceBookings.find(sb => sb.id === id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  booking.status = status;
  if (electricianId) booking.electricianId = electricianId;
  if (electricianName) booking.electricianName = electricianName;

  InMemoryDB.addLog(`Updated service booking ${id} status to ${status}`);
  return res.json(booking);
});

// ==========================================
// 8. BULK QUOTES
// ==========================================
router.get('/quotes', (req: Request, res: Response) => {
  return res.json(InMemoryDB.bulkQuotationRequests);
});

router.post('/quotes', (req: Request, res: Response) => {
  const reqData: Omit<BulkQuotationRequest, 'id' | 'status'> = req.body;
  const newReq: BulkQuotationRequest = { 
    ...reqData, 
    id: 'BQR-' + Math.floor(10000 + Math.random() * 90000), 
    status: 'pending' 
  };
  InMemoryDB.bulkQuotationRequests.unshift(newReq);
  InMemoryDB.addLog(`Submitted bulk quote negotiation request for ${newReq.productName}`);
  return res.json(newReq);
});

router.put('/quotes/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, counterPrice } = req.body;

  const request = InMemoryDB.bulkQuotationRequests.find(r => r.id === id);
  if (!request) {
    return res.status(404).json({ error: 'Quote request not found' });
  }

  request.status = status;
  if (counterPrice !== undefined) request.counterPrice = counterPrice;

  InMemoryDB.addLog(`Updated bulk quote ${id} status to ${status}`);
  return res.json(request);
});

// ==========================================
// 9. LOGS
// ==========================================
router.get('/logs', (req: Request, res: Response) => {
  return res.json(InMemoryDB.logs);
});

router.post('/logs', (req: Request, res: Response) => {
  const { text } = req.body;
  if (text) {
    InMemoryDB.addLog(text);
  }
  return res.json(InMemoryDB.logs);
});

export default router;
