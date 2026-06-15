import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRouter from './routes/api';
import { errorHandler } from './middleware/errorMiddleware';
import { InMemoryDB, Complaint, Order } from './models/store';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend default ports and Vercel/Surge cloud origins
app.use(cors({
  origin: '*', // In production, replace with specific trusted origins
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// API Mounting
app.use('/api', apiRouter);

// Base health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', environment: process.env.NODE_ENV || 'development' });
});

// Error handling
app.use(errorHandler);

// =====================================================================
// TELEMETRY SIMULATION LOOP
// =====================================================================
// Automatically advance complaints SLAs and order delivery progress
// every 6 seconds inside the backend process, serving as the source of truth.
setInterval(() => {
  let stateChanged = false;

  // 1. Advance complaints SLA and status
  if (InMemoryDB.complaints.length > 0) {
    InMemoryDB.complaints = InMemoryDB.complaints.map(complaint => {
      if (complaint.status === 'Resolved') return complaint;

      let nextStatus: Complaint['status'] = complaint.status;
      let callbackTime = Math.max(0, complaint.slaCallbackMinutesRemaining - 1);
      let arrivalTime = Math.max(0, complaint.slaArrivalMinutesRemaining - 1);

      if (complaint.status === 'Acknowledged' && callbackTime <= 8) {
        nextStatus = 'Callback';
        InMemoryDB.addLog(`Automated Callback initiated for Complaint ${complaint.id}`);
        stateChanged = true;
      } else if (complaint.status === 'Callback' && callbackTime <= 6) {
        nextStatus = 'Dispatched';
        InMemoryDB.addLog(`Technician ${complaint.technicianName} dispatched for Complaint ${complaint.id}`);
        stateChanged = true;
      } else if (complaint.status === 'Dispatched' && arrivalTime <= 45) {
        nextStatus = 'Arrived';
        InMemoryDB.addLog(`Technician ${complaint.technicianName} arrived at site for ${complaint.id}`);
        stateChanged = true;
      } else if (complaint.status === 'Arrived' && arrivalTime <= 20) {
        nextStatus = 'Resolved';
        InMemoryDB.addLog(`Complaint ${complaint.id} marked as RESOLVED by technician.`);
        stateChanged = true;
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
    });
  }

  // 2. Advance marketplace orders
  if (InMemoryDB.orders.length > 0) {
    InMemoryDB.orders = InMemoryDB.orders.map(order => {
      if (order.status === 'Delivered') return order;

      let nextStatus: Order['status'] = order.status;
      let nextEta = Math.max(0, order.etaMinutes - 1);
      let progress = order.deliveryCoordinates.progress + 10;

      if (progress >= 100) {
        progress = 100;
        nextStatus = 'Delivered';
        InMemoryDB.addLog(`Order ${order.id} delivered within SLA. Digital invoice ready.`);
        stateChanged = true;
      } else if (progress >= 70) {
        nextStatus = 'Near Area';
        stateChanged = true;
      } else if (progress >= 30) {
        nextStatus = 'Dispatched';
        stateChanged = true;
      }

      return {
        ...order,
        status: nextStatus,
        etaMinutes: nextEta,
        deliveryCoordinates: { progress }
      };
    });
  }

  if (stateChanged) {
    // Console tick when backend database shifts state
    console.log('[TELEMETRY] Advanced SLAs and package dispatch steps.');
  }
}, 6000);

app.listen(PORT, () => {
  console.log(`[SERVER ACTIVE] Server running on port ${PORT}`);
});
