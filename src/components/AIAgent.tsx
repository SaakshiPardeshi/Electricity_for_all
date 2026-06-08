import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Send } from 'lucide-react';

interface ChatMessage {
  sender: 'user' | 'agent';
  text: string;
  isEmergency?: boolean;
}

export const AIAgent: React.FC = () => {
  const { outages, complaints, user, addLog, triggerEmergency } = useApp();
  const [input, setInput] = useState('');
  const [chat, setChat] = useState<ChatMessage[]>([
    { sender: 'agent', text: `Namaste! I am your Electribot Assistant. How can I help you today with your grid account in ${user?.locality || 'Indore'}?` }
  ]);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const presetChips = [
    "Why is my electricity gone?",
    "Where is the technician?",
    "Is there maintenance work today?",
    "How can I apply for solar rooftop subsidies?",
    "Report a fallen wire!"
  ];

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const processResponse = (query: string): ChatMessage => {
    const q = query.toLowerCase();
    
    // Emergency Trigger keywords
    if (q.includes('fallen wire') || q.includes('wire down') || q.includes('fire') || q.includes('spark') || q.includes('accident')) {
      triggerEmergency('Fallen Wire / Fire reported via AI Chat', 'Critical hazard reported via customer AI agent chat interface.');
      return {
        sender: 'agent',
        text: "🚨 CRITICAL EMERGENCY TRIGGERED! I have logged this as a Critical Priority hazard. Emergency dispatch squads are being routed. Please STAY AT LEAST 10 METERS (30 FEET) AWAY from the hazard. Do not touch any fences. Your safety is our highest priority.",
        isEmergency: true
      };
    }

    // Active Outages
    if (q.includes('why') && (q.includes('electricity gone') || q.includes('power cut') || q.includes('no power') || q.includes('outage'))) {
      const activeOutage = outages.find(o => o.status === 'Active');
      if (activeOutage) {
        return {
          sender: 'agent',
          text: `I notice an active outage in ${activeOutage.sectorName}. The cause is: "${activeOutage.reason}". Our teams are on-site and we expect power restoration in approximately ${activeOutage.estRestorationTime}. Safety Warning: ${activeOutage.safetyNotice || 'Stay safe!'}`
        };
      }
      return {
        sender: 'agent',
        text: `Grid telemetries for your sector (${user?.locality || 'Indore'}) appear fully normal. If your individual household has no power, please lodge a quick ticket on our complaints panel so a technician can inspect your service loop.`
      };
    }

    // Technician tracking
    if (q.includes('technician') || q.includes('complaint') || q.includes('where is')) {
      const activeC = complaints.find(c => c.status !== 'Resolved');
      if (activeC) {
        return {
          sender: 'agent',
          text: `Your ticket ${activeC.id} is currently in "${activeC.status}" status. Technician ${activeC.technicianName} (Contact: ${activeC.technicianPhone}) is assigned and moving. Arrival SLA remaining: ~${activeC.slaArrivalMinutesRemaining} minutes.`
        };
      }
      return {
        sender: 'agent',
        text: "You have no active unresolved complaints. If you have an issue with your meter, billing, or power quality, please use the Complaints page to register a ticket."
      };
    }

    // Maintenance
    if (q.includes('maintenance') || q.includes('work') || q.includes('scheduled')) {
      const scheduledOutage = outages.find(o => o.status === 'Scheduled');
      if (scheduledOutage) {
        return {
          sender: 'agent',
          text: `Yes, we have scheduled line maintenance in ${scheduledOutage.sectorName}. Timings: ${scheduledOutage.estRestorationTime}. Reason: "${scheduledOutage.reason}".`
        };
      }
      return {
        sender: 'agent',
        text: "There are no scheduled maintenance outages registered for your locality today."
      };
    }

    // Subsidies
    if (q.includes('solar') || q.includes('subsidy') || q.includes('pm surya')) {
      return {
        sender: 'agent',
        text: "You can apply for the PM Surya Ghar Muft Bijli Yojana rooftop solar subsidy. The government provides up to Rs. 78,000 subsidy for installations up to 3kW capacity, granting up to 300 free units monthly. Go to the Billing tab to apply online."
      };
    }

    // Default
    return {
      sender: 'agent',
      text: "I want to make sure I give you accurate information. I can check power outage reports, track your active complaints, calculate your bill slab costs, or assist with safety instructions. What would you like me to look up?"
    };
  };

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    addLog(`User queried AI Agent: "${textToSend.slice(0, 30)}..."`);
    
    // User message
    const userMsg: ChatMessage = { sender: 'user', text: textToSend };
    setChat(prev => [...prev, userMsg]);
    
    // Simulate AI Agent processing delay
    setTimeout(() => {
      const response = processResponse(textToSend);
      setChat(prev => [...prev, response]);
    }, 600);

    setInput('');
  };

  return (
    <div className="glass-card p-6 rounded-xl border border-slate-850 h-[520px] flex flex-col justify-between overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none"></div>

      {/* Chat header */}
      <div className="flex items-center justify-between border-b border-slate-850 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-cyan-500/10 border border-cyan-500/30 rounded-lg flex items-center justify-center text-cyan-400">
            <Sparkles className="w-4 h-4 animate-float" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">AI Electricity Service Agent</h3>
            <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Online 24/7 Assistance
            </p>
          </div>
        </div>
        <span className="text-[9px] font-mono text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
          HYPERLOCAL
        </span>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto my-4 pr-1 space-y-3 scrollbar-thin text-xs">
        {chat.map((msg, index) => (
          <div 
            key={index} 
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-xl p-3.5 leading-relaxed shadow-sm ${
              msg.sender === 'user' 
                ? 'bg-cyan-500 text-grid-dark font-medium' 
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

      {/* Lower controls: preset chips + input field */}
      <div className="space-y-3.5">
        
        {/* Preset chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {presetChips.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(chip)}
              className="bg-slate-900 hover:bg-slate-850 border border-slate-850 hover:border-slate-750 px-3 py-1.5 rounded-full text-[10px] font-medium text-slate-400 hover:text-white transition-all shrink-0"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input box */}
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex gap-2"
        >
          <input 
            type="text" 
            placeholder="Ask anything or report wires sparks..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-850 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button 
            type="submit"
            className="bg-cyan-500 text-grid-dark p-2.5 rounded-lg hover:bg-cyan-400 transition-colors shrink-0"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
};
