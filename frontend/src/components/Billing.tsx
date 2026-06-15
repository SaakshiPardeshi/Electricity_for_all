import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { Bill } from '../context/AppContext';
import { FileText, Download, CheckCircle, CreditCard, ChevronRight, Zap, QrCode, X, Printer } from 'lucide-react';
import confetti from 'canvas-confetti';

export const Billing: React.FC = () => {
  const { bills, payBill, user, addLog } = useApp();
  const [payingBill, setPayingBill] = useState<Bill | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Receipt Preview state (6)
  const [previewBill, setPreviewBill] = useState<Bill | null>(null);
  
  // Tariff Calculator state
  const [units, setUnits] = useState('150');
  
  const handleOpenPayment = (bill: Bill) => {
    setPayingBill(bill);
  };

  const handlePayConfirm = () => {
    if (!payingBill) return;
    setIsProcessing(true);
    addLog(`Initiated UPI/Card payment for Bill ID ${payingBill.id}. Awaiting API response...`);
    
    setTimeout(() => {
      payBill(payingBill.id);
      setIsProcessing(false);
      
      // Trigger canvas-confetti celebration
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#10b981', '#ffffff']
      });

      setPayingBill(null);
    }, 1500); // 1.5s simulated transaction loop
  };

  // Dynamic invoice receipt generator
  const downloadReceipt = (bill: Bill) => {
    const text = `
=============================================
     ELECTRICITY FOR ALL - DIGITAL RECEIPT
=============================================
Invoice ID     : ${bill.id}
Month          : ${bill.billingMonth}
Account Name   : ${user?.name}
Account No     : ${user?.accountNo}
Meter No       : ${user?.meterNo}
Locality       : ${user?.locality}
---------------------------------------------
Payment Status : PAID
Amount Paid    : Rs. ${bill.amount.toFixed(2)}
Transaction ID : ${bill.transactionId}
Date Paid      : ${bill.paymentTimestamp}
---------------------------------------------
Thank you for using Electricity for All.
Helpdesk support: support@electricityforall.gov
=============================================
    `;

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt_${bill.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog(`Downloaded receipt file for bill: ${bill.id}`);
  };

  // Tariff calculator helper
  const calculateTariff = (unitStr: string) => {
    const u = parseFloat(unitStr) || 0;
    let cost = 0;
    if (u <= 100) {
      cost = u * 3.5;
    } else if (u <= 300) {
      cost = (100 * 3.5) + ((u - 100) * 5.5);
    } else {
      cost = (100 * 3.5) + (200 * 5.5) + ((u - 300) * 7.5);
    }
    // Fixed meter charge: Rs 150
    return cost + 150;
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-xl"></div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Zap className="w-5 h-5 text-cyan-400" />
          Bills & Payments Portal
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Pay invoices instantly, preview receipts, and calculate slab structures.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Invoice List */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">Billing History</h2>
          
          <div className="space-y-3">
            {bills.map((bill) => (
              <div 
                key={bill.id} 
                className="glass-card p-5 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className={`p-2.5 rounded-lg shrink-0 ${bill.status === 'Paid' ? 'bg-emerald-950/30 text-emerald-400 border border-emerald-800/20' : 'bg-amber-950/30 text-amber-400 border border-amber-800/20'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-base">{bill.billingMonth}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        bill.status === 'Paid' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {bill.status === 'Paid' ? 'PAID' : 'PENDING'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">Invoice ID: {bill.id} • Due: {bill.dueDate}</p>
                    {bill.transactionId && (
                      <p className="text-[10px] text-slate-500 mt-1 font-mono">Txn: {bill.transactionId}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-slate-850 pt-3 md:pt-0">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-slate-400 block font-mono">Total Amount</span>
                    <span className="font-bold text-white font-mono text-lg">₹{bill.amount.toFixed(2)}</span>
                  </div>

                  {bill.status === 'Pending' ? (
                    <button 
                      onClick={() => handleOpenPayment(bill)}
                      className="bg-cyan-500 text-grid-dark font-semibold text-xs px-4 py-2.5 rounded-lg hover:bg-cyan-400 transition-all active:scale-[0.97]"
                    >
                      Pay Now
                    </button>
                  ) : (
                    <button 
                      onClick={() => setPreviewBill(bill)}
                      className="bg-slate-900 border border-slate-800 hover:bg-slate-800 text-cyan-400 text-xs px-3.5 py-2.5 rounded-lg transition-all flex items-center gap-1.5"
                    >
                      Receipt
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side widgets: Tariff Calc + PM Surya Ghar Subsidies */}
        <div className="space-y-6">
          
          {/* Slabs Calculator */}
          <div className="glass-card p-5 rounded-xl border border-slate-850 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-cyan-400" />
              Tariff Slab Estimator
            </h3>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Monthly Units (kWh)</label>
                <input 
                  type="number"
                  value={units}
                  onChange={(e) => setUnits(e.target.value)}
                  placeholder="e.g. 150"
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850">
                <div className="flex justify-between items-center text-slate-400 text-[11px] mb-1">
                  <span>Standard Slabs Cost:</span>
                  <span className="font-mono text-white">₹{(calculateTariff(units) - 150).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-400 text-[11px] border-b border-slate-900 pb-1.5 mb-1.5">
                  <span>Fixed Meter Rent:</span>
                  <span className="font-mono text-white">₹150.00</span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold">
                  <span className="text-white">Estimated Bill:</span>
                  <span className="font-mono text-cyan-400">₹{calculateTariff(units).toFixed(2)}</span>
                </div>
              </div>

              <div className="text-[10px] text-slate-500 leading-normal space-y-1">
                <p>• 0-100 Units: ₹3.50/unit</p>
                <p>• 101-300 Units: ₹5.50/unit</p>
                <p>• 301+ Units: ₹7.50/unit</p>
              </div>
            </div>
          </div>

          {/* PM Surya Ghar (Solar rooftop scheme) */}
          <div className="glass-card p-5 rounded-xl border border-slate-850 bg-gradient-to-br from-emerald-950/10 to-slate-950/20 space-y-3.5">
            <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" />
              PM Surya Ghar Solar Scheme
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Install a solar rooftop panel and receive up to 300 units of free power monthly. Subsidies reach up to **₹78,000** for systems up to 3kW capacity.
            </p>
            <div className="border border-emerald-900/35 bg-emerald-950/10 p-2.5 rounded text-[10px] text-emerald-300 flex items-center justify-between">
              <span>Apply Online (Digitized paperwork)</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>
      </div>

      {/* UPI Payment Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-sm p-6 rounded-2xl glow-border-cyan space-y-5 relative">
            <h3 className="text-lg font-bold text-white">Secure Grid Checkout</h3>
            
            <div className="bg-slate-950/60 p-4 rounded-xl text-center space-y-1">
              <span className="text-xs text-slate-400 font-mono">INVOICE: {payingBill.id}</span>
              <h4 className="text-2xl font-bold font-mono text-cyan-400">₹{payingBill.amount.toFixed(2)}</h4>
            </div>

            <div className="flex gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-850">
              <button 
                onClick={() => setPaymentMethod('upi')}
                className={`w-1/2 py-2 text-xs font-semibold rounded transition-all flex items-center justify-center gap-1 ${paymentMethod === 'upi' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
              >
                <QrCode className="w-3.5 h-3.5" />
                UPI / QR Pay
              </button>
              <button 
                onClick={() => setPaymentMethod('card')}
                className={`w-1/2 py-2 text-xs font-semibold rounded transition-all flex items-center justify-center gap-1 ${paymentMethod === 'card' ? 'bg-cyan-500 text-grid-dark' : 'text-slate-400 hover:text-white'}`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Debit/Credit Card
              </button>
            </div>

            {paymentMethod === 'upi' ? (
              <div className="flex flex-col items-center py-2 space-y-3">
                <div className="w-32 h-32 bg-white p-2 rounded-lg border border-slate-800 flex items-center justify-center">
                  <div className="w-full h-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center relative">
                    <span className="text-[10px] text-slate-500 font-bold tracking-widest font-mono">UPI QR</span>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-cyan-500 rounded-full animate-ping opacity-60"></div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 text-center">
                  Scan this QR code with any UPI app (GPay, PhonePe, BHIM) to approve the debit.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-400 mb-1">Card Number</label>
                  <input type="text" placeholder="XXXX XXXX XXXX 4029" className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white" disabled />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1">Expiry</label>
                    <input type="text" placeholder="MM/YY" className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white" disabled />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">CVV</label>
                    <input type="password" placeholder="***" className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-white" disabled />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button 
                type="button" 
                onClick={() => setPayingBill(null)}
                className="w-1/3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold py-2.5 rounded-lg text-xs"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handlePayConfirm}
                className="w-2/3 bg-emerald-500 text-grid-dark font-bold py-2.5 rounded-lg text-xs transition-all hover:bg-emerald-400 flex items-center justify-center gap-1.5"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-grid-dark border-t-transparent rounded-full animate-spin"></span>
                    Encrypting...
                  </>
                ) : (
                  'Confirm Payment (Instantly Update)'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dual Panel Receipt Preview Modal (6) */}
      {previewBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-lg p-6 rounded-2xl glow-border-cyan relative space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-850 pb-2.5">
              <h3 className="font-bold text-white text-base">Receipt Preview Desk</h3>
              <button 
                onClick={() => setPreviewBill(null)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt layout container */}
            <div className="bg-slate-950/70 border border-slate-850 rounded-xl p-5 font-mono text-[11px] leading-relaxed text-slate-300 space-y-4 max-h-[360px] overflow-y-auto">
              <div className="text-center border-b border-dashed border-slate-800 pb-3">
                <h4 className="font-bold text-white text-sm">ELECTRICITY FOR ALL</h4>
                <p className="text-[10px] text-slate-500">Government Smart Grid Portal</p>
                <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider mt-1">Payment Status: PAID</p>
              </div>

              <div className="grid grid-cols-2 gap-y-1.5 text-xs">
                <span className="text-slate-500">Invoice ID:</span>
                <span className="text-white font-bold">{previewBill.id}</span>

                <span className="text-slate-500">Billing Period:</span>
                <span className="text-white">{previewBill.billingMonth}</span>

                <span className="text-slate-500">Customer Name:</span>
                <span className="text-white">{user?.name}</span>

                <span className="text-slate-500">Account No:</span>
                <span className="text-white">{user?.accountNo}</span>

                <span className="text-slate-500">Meter Serial:</span>
                <span className="text-white">{user?.meterNo}</span>

                <span className="text-slate-500">Area Sector:</span>
                <span className="text-white">{user?.address}</span>
              </div>

              <div className="border-t border-dashed border-slate-800 pt-3 space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Consumptions Cost:</span>
                  <span className="text-white">₹{(previewBill.amount - 150).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Fixed Grid Meter Charge:</span>
                  <span className="text-white">₹150.00</span>
                </div>
                <div className="flex justify-between text-xs font-bold text-white border-t border-slate-900 pt-2">
                  <span>Grand Total Paid:</span>
                  <span className="text-cyan-400">₹{previewBill.amount.toFixed(2)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-slate-800 pt-3 text-[10px] text-slate-500 space-y-1 font-mono">
                <p>Transaction ID: {previewBill.transactionId || 'N/A'}</p>
                <p>Processed On: {previewBill.paymentTimestamp || 'N/A'}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 font-semibold">
              <button
                onClick={() => window.print()}
                className="w-1/2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                Print Layout
              </button>
              <button
                onClick={() => downloadReceipt(previewBill)}
                className="w-1/2 bg-cyan-500 hover:bg-cyan-400 text-grid-dark py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                Download Document
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
