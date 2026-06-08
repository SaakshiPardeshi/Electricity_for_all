import React, { useState, useRef, useEffect } from 'react';
import { useApp, type ChatMessage } from '../context/AppContext';
import { Sparkles, Send, Trash2 } from 'lucide-react';

export const AIAgent: React.FC = () => {
  const { outages, complaints, user, addLog, triggerEmergency, aiChatHistory, addAiMessage, clearAiMessages, location } = useApp();
  const [input, setInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const presetChips = [
    "Why is my electricity gone?",
    "Where is the technician?",
    "Do we have maintenance today?",
    "How to apply for Solar rooftop?",
    "Report a fallen wire!"
  ];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiChatHistory]);

  const processResponse = (query: string, history: ChatMessage[]): ChatMessage => {
    const q = query.toLowerCase();
    
    // Emergency Trigger keywords (Critical Priority - D8)
    if (q.includes('fallen wire') || q.includes('wire down') || q.includes('fire') || q.includes('spark') || q.includes('accident') || q.includes('hazard')) {
      triggerEmergency('Fallen Wire / Fire reported via AI Chat', 'Critical hazard reported via customer AI agent chat interface.');
      return {
        sender: 'agent',
        text: "🚨 CRITICAL EMERGENCY REPORT REGISTERED! I have triggered an emergency squad dispatch. Please STAY AT LEAST 10 METERS AWAY from any wire/sparks. Relay breakers are tripping the sector lines. We will resolve this immediately.",
        isEmergency: true
      };
    }

    // Context check: look at previous messages to understand "where is he?" or "when?"
    const lastUserMsg = history.filter(h => h.sender === 'user').pop();
    const lastUserText = lastUserMsg ? lastUserMsg.text.toLowerCase() : '';

    // Follow-up context checking
    if (q.includes('where is') || q.includes('is he') || q.includes('track')) {
      const activeC = complaints.find(c => c.status !== 'Resolved');
      if (activeC) {
        return {
          sender: 'agent',
          text: `Your technician ${activeC.technicianName} is currently on-site or dispatched. His arrival SLA time is ~${activeC.slaArrivalMinutesRemaining} minutes. You can track his location coordinates in the SLA Complaints tab.`
        };
      }
      if (lastUserText.includes('delivery') || lastUserText.includes('order') || q.includes('delivery')) {
        return {
          sender: 'agent',
          text: "Your hyperlocal order is currently dispatched. Fast delivery will arrive in approximately 10 minutes. Check the Supply Arena order tracking list."
        };
      }
    }

    // Active Outages
    if (q.includes('why') && (q.includes('outage') || q.includes('no power') || q.includes('gone') || q.includes('blackout') || q.includes('cut'))) {
      const activeOutage = outages.find(o => o.status === 'Active');
      if (activeOutage) {
        return {
          sender: 'agent',
          text: `We detect an active power outage in ${activeOutage.sectorName} (${location.city}). Reason: "${activeOutage.reason}". Estimated restoration time is ${activeOutage.estRestorationTime}. Warning: ${activeOutage.safetyNotice}`
        };
      }
      return {
        sender: 'agent',
        text: `Grid health telemetries for your area ${location.colony} are completely stable. If you are experiencing a blackout, it could be a local circuit breaker issue. Would you like me to guide you to file a standard ticket?`
      };
    }

    // Complaints SLA
    if (q.includes('complaint') || q.includes('status') || q.includes('ticket')) {
      const activeC = complaints.find(c => c.status !== 'Resolved');
      if (activeC) {
        return {
          sender: 'agent',
          text: `I found an active ticket: ${activeC.id} (${activeC.category}). Status: "${activeC.status}". Assigned engineer: ${activeC.technicianName}. Callback SLA target: under 10 minutes.`
        };
      }
      return {
        sender: 'agent',
        text: "You do not have any open complaints. If you need assistance with voltages or meter displays, you can log a complaint in the SLA Complaints tab."
      };
    }

    // Maintenance
    if (q.includes('maintenance') || q.includes('scheduled') || q.includes('work')) {
      const scheduled = outages.find(o => o.status === 'Scheduled');
      if (scheduled) {
        return {
          sender: 'agent',
          text: `Yes, there is a scheduled maintenance outage registered in ${scheduled.sectorName}. Time: ${scheduled.estRestorationTime}. Reason: "${scheduled.reason}".`
        };
      }
      return {
        sender: 'agent',
        text: "No grid maintenance outages are scheduled for your locality today."
      };
    }

    // Subsidies / Govt schemes
    if (q.includes('solar') || q.includes('subsidy') || q.includes('pm surya') || q.includes('rooftop')) {
      return {
        sender: 'agent',
        text: "Under the PM Surya Ghar Muft Bijli Yojana, residential installations receive subsidies up to ₹78,000 for 3kW solar plants. This provides up to 300 free units monthly. You can apply directly through our Connection/Subsidies portal."
      };
    }

    // Billing
    if (q.includes('bill') || q.includes('payment') || q.includes('balance')) {
      const pendingBill = user ? user.currentBalance : 1420;
      return {
        sender: 'agent',
        text: `Your current outstanding balance is ₹${pendingBill.toFixed(2)}. You can clear this instantly via UPI or card checkout in the Bills tab, which will update your account records instantly.`
      };
    }

    // Connections
    if (q.includes('connection') || q.includes('load upgrade') || q.includes('apply')) {
      return {
        sender: 'agent',
        text: "To apply for a new grid drop or request a load limit upgrade, please visit the New Connections tab. You will need to upload your Aadhaar card and Property deed for instant AI scanner verification."
      };
    }

    // General electricity guidelines
    return {
      sender: 'agent',
      text: "I am trained as an expert in the electricity domain. Ask me about bill slabs, active outages, technician tracking, or safety protocols. How can I assist you?"
    };
  };

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    addLog(`User queried AI Agent: "${textToSend.slice(0, 30)}..."`);
    
    // Add user message
    const userMsg: ChatMessage = { sender: 'user', text: textToSend };
    addAiMessage(userMsg);
    
    // Process response using current history + new message
    setTimeout(() => {
      const response = processResponse(textToSend, [...aiChatHistory, userMsg]);
      addAiMessage(response);
    }, 600);

    setInput('');
  };

  return (
    <div className="glass-card p-4 rounded-xl border border-slate-850 h-[460px] flex flex-col justify-between overflow-hidden relative">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-850 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-cyan-500/10 border border-cyan-500/30 rounded-lg flex items-center justify-center text-cyan-400">
            <Sparkles className="w-4 h-4 animate-float" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white">AI Utility Agent</h3>
            <p className="text-[9px] text-emerald-400 font-semibold flex items-center gap-0.5">
              <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
              Domain Expert
            </p>
          </div>
        </div>
        <button 
          onClick={clearAiMessages}
          className="text-slate-500 hover:text-rose-400 transition-colors p-1"
          title="Clear Session Memory"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto my-3 pr-1 space-y-2.5 scrollbar-thin text-[11px] leading-relaxed">
        {aiChatHistory.map((msg, index) => (
          <div 
            key={index} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-xl px-3 py-2 shadow-sm ${
              msg.sender === 'user' 
                ? 'bg-cyan-500 text-grid-dark font-semibold' 
                : msg.isEmergency 
                  ? 'bg-rose-950/40 border border-rose-500/30 text-rose-200' 
                  : 'bg-slate-900 border border-slate-850 text-slate-200'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatBottomRef}></div>
      </div>

      {/* Input controls */}
      <div className="space-y-2">
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
          {presetChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(chip)}
              className="bg-slate-900 hover:bg-slate-850 border border-slate-850 hover:border-slate-750 px-2.5 py-1 rounded-full text-[9px] font-medium text-slate-400 hover:text-white transition-all shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex gap-1.5"
        >
          <input 
            type="text" 
            placeholder="Ask AI agent..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-850 rounded-lg px-3 py-2 text-[11px] text-white focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button 
            type="submit"
            className="bg-cyan-500 text-grid-dark p-2 rounded-lg hover:bg-cyan-400 transition-colors shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};
