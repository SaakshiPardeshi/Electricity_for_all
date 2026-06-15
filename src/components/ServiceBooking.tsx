import React, { useState } from 'react';
import { useApp, type ServiceBooking } from '../context/AppContext';
import { GoogleMap } from './GoogleMap';
import { Hammer, Calendar, Clipboard, Phone, MapPin, CheckCircle, Navigation } from 'lucide-react';

export const ServiceBookingComponent: React.FC = () => {
  const { 
    user, 
    serviceBookings, 
    createServiceBooking, 
    updateServiceBookingStatus, 
    savedAddresses, 
    addLog 
  } = useApp();

  const isElectrician = user?.role === 'Electrician';

  // Customer Form states
  const [bookingType, setBookingType] = useState<ServiceBooking['type']>('hiring');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState(savedAddresses[0]?.id || '');
  const [customAddress, setCustomAddress] = useState('');
  const [customCoords, setCustomCoords] = useState({ lat: 22.6328, lng: 75.7792 });
  const [scheduledDate, setScheduledDate] = useState('');
  const [bookingLocationLabel, setBookingLocationLabel] = useState('');

  // Electrician States
  const [filterType, setFilterType] = useState<string>('All');

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !scheduledDate) {
      alert('Please fill out all booking fields.');
      return;
    }

    let addressLine = '';
    let lat = 22.6328;
    let lng = 75.7792;

    if (selectedAddressId === 'custom') {
      addressLine = customAddress || 'Custom Map Coordinates Pin';
      lat = customCoords.lat;
      lng = customCoords.lng;
    } else {
      const foundAddr = savedAddresses.find(a => a.id === selectedAddressId);
      if (foundAddr) {
        addressLine = `${foundAddr.label}: ${foundAddr.addressLine}, ${foundAddr.city}`;
        lat = foundAddr.lat;
        lng = foundAddr.lng;
      }
    }

    createServiceBooking({
      type: bookingType,
      title,
      description,
      customerName: user?.name || 'Saakshi Pardeshi',
      customerPhone: '+91 9876543210',
      scheduledDate,
      location: {
        address: addressLine,
        lat,
        lng
      }
    });

    setTitle('');
    setDescription('');
    setScheduledDate('');
    addLog(`Logged service booking request: "${title}"`);
  };

  const handleAcceptJob = (bookingId: string) => {
    updateServiceBookingStatus(bookingId, 'accepted', user?.id, user?.name);
    addLog(`Electrician ${user?.name} accepted Job ID: ${bookingId}`);
  };

  const handleCompleteJob = (bookingId: string) => {
    updateServiceBookingStatus(bookingId, 'completed', user?.id, user?.name);
    addLog(`Job ID: ${bookingId} marked as COMPLETED by electrician.`);
  };

  // Helper type tags
  const getBookingTypeLabel = (type: string) => {
    switch (type) {
      case 'hiring': return { label: 'General Hiring', style: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' };
      case 'installation': return { label: 'Installation Support', style: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
      case 'maintenance': return { label: 'Scheduled Maintenance', style: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      default: return { label: 'Emergency Repair', style: 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse' };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="glass-card p-6 rounded-2xl glow-border-cyan flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Hammer className="w-5 h-5 text-cyan-400" />
            Grid Service & Installation Desk
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isElectrician 
              ? 'Find nearby electrician job requests, access client contact maps, and schedule installations.' 
              : 'Hire certified electricians, book PM Surya solar installation, or schedule meter/line checkups.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Booking Request Form (Customers only) */}
        {!isElectrician ? (
          <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-cyan-400" />
              Schedule Service Booking
            </h3>
            
            <form onSubmit={handleCreateBooking} className="space-y-4 text-xs text-left">
              <div>
                <label className="block text-slate-400 mb-1">Booking Type</label>
                <select 
                  value={bookingType}
                  onChange={(e) => setBookingType(e.target.value as ServiceBooking['type'])}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="hiring">Hire Certified Electrician</option>
                  <option value="installation">Installation (Solar, Smart Meter, MCBs)</option>
                  <option value="maintenance">Preventive Maintenance Checkup</option>
                  <option value="emergency">Emergency Line Repair Call</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Job Title</label>
                <input 
                  type="text" 
                  placeholder="e.g., Rooftop solar 3kW assembly"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Job Description</label>
                <textarea 
                  rows={3}
                  placeholder="Provide wiring load, appliance models, or transformer access details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Service Address</label>
                <select 
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500"
                >
                  {savedAddresses.map(addr => (
                    <option key={addr.id} value={addr.id}>{addr.label} ({addr.addressLine})</option>
                  ))}
                  <option value="custom">Pin customized coordinate on map...</option>
                </select>
              </div>

              {selectedAddressId === 'custom' && (
                <div className="space-y-3.5 p-3.5 bg-slate-950/60 border border-slate-850 rounded-xl">
                  <div>
                    <label className="block text-slate-500 mb-1">Custom Address Line</label>
                    <input 
                      type="text" 
                      placeholder="Street address landmark details..."
                      value={customAddress}
                      onChange={(e) => setCustomAddress(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  
                  {/* Google Maps Pin pick */}
                  <div className="space-y-1">
                    <label className="block text-slate-500 mb-1">Select coordinates on map</label>
                    <GoogleMap 
                      interactiveSelect={true}
                      onLocationSelect={(loc) => {
                        setCustomCoords({ lat: loc.lat, lng: loc.lng });
                        setCustomAddress(loc.address);
                        setBookingLocationLabel(loc.address);
                      }}
                      height="160px"
                    />
                    {bookingLocationLabel && (
                      <span className="text-[9px] text-cyan-400 font-mono block mt-1">
                        Coordinates: {customCoords.lat.toFixed(4)}, {customCoords.lng.toFixed(4)}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-slate-400 mb-1">Scheduled Date</label>
                <input 
                  type="date" 
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-grid-dark font-bold py-2.5 rounded-lg hover:shadow-cyan-glow transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" />
                Book Service Desk Request
              </button>
            </form>
          </div>
        ) : (
          /* Left column: Electrician Stats panel */
          <div className="glass-card p-6 rounded-xl border border-slate-850 space-y-4">
            <h3 className="text-sm font-bold text-white">Electrician Desk HUD</h3>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-3 bg-slate-900 rounded border border-slate-850">
                <span className="text-[9px] text-slate-500 block">ASSIGNED JOBS</span>
                <span className="text-xl font-bold font-mono text-cyan-400">
                  {serviceBookings.filter(b => b.status === 'accepted' && b.electricianId === user?.id).length}
                </span>
              </div>
              <div className="p-3 bg-slate-900 rounded border border-slate-850">
                <span className="text-[9px] text-slate-500 block">COMPLETED JOBS</span>
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {serviceBookings.filter(b => b.status === 'completed' && b.electricianId === user?.id).length}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-850 pt-3">
              <h4 className="text-xs font-bold text-slate-400 mb-2">Category Filter</h4>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'hiring', 'installation', 'maintenance', 'emergency'].map(type => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-2 py-1 rounded text-[9.5px] font-bold border transition-colors ${
                      filterType === type 
                        ? 'bg-cyan-500 text-grid-dark border-cyan-400' 
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {type === 'All' ? 'All Jobs' : type.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Right 2 columns: Service directory list & active navigation */}
        <div className="lg:col-span-2 space-y-4 text-left">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            {isElectrician ? 'Available Local Service Opportunities' : 'Your Booked Services & Installations'}
          </h2>

          {/* Service bookings mapping list */}
          {serviceBookings.length === 0 ? (
            <div className="glass-card p-12 text-center rounded-xl border border-slate-850 min-h-[300px] flex flex-col items-center justify-center">
              <Clipboard className="w-10 h-10 text-slate-755 mb-2.5" />
              <p className="text-xs text-slate-400 font-medium">No service bookings logged.</p>
              <p className="text-[10px] text-slate-500 mt-1">Bookings coordinates, technician info, and completion triggers appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {serviceBookings
                .filter(b => {
                  if (isElectrician) {
                    if (filterType !== 'All' && b.type !== filterType) return false;
                    // Electricians see either open (pending) jobs, or jobs accepted by themselves
                    return b.status === 'pending' || (b.status === 'accepted' && b.electricianId === user?.id) || (b.status === 'completed' && b.electricianId === user?.id);
                  }
                  return true; // Customers see all their own bookings
                })
                .map((b) => {
                  const typeData = getBookingTypeLabel(b.type);
                  const isAccepted = b.status === 'accepted';
                  const isCompleted = b.status === 'completed';
                  const isAssignedToMe = b.electricianId === user?.id;

                  return (
                    <div key={b.id} className="glass-card p-5 rounded-xl border border-slate-850 space-y-4 transition-all hover:border-slate-800">
                      
                      {/* Booking Title area */}
                      <div className="flex justify-between items-start gap-4 border-b border-slate-900 pb-3.5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-white font-mono">{b.id}</span>
                            <span className={`text-[8.5px] px-2 py-0.5 rounded border font-semibold ${typeData.style}`}>
                              {typeData.label}
                            </span>
                            <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded font-mono ${
                              b.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                              b.status === 'accepted' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse' :
                              'bg-slate-900 text-slate-400 border border-slate-800'
                            }`}>
                              {b.status.toUpperCase()}
                            </span>
                          </div>
                          <h3 className="font-bold text-white text-sm mt-1">{b.title}</h3>
                          <p className="text-xs text-slate-400">{b.description}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[10px] text-slate-500 block font-mono">Date Requested:</span>
                          <span className="text-xs text-white font-semibold font-mono">{b.scheduledDate}</span>
                        </div>
                      </div>

                      {/* Map + Route + Detail section */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Information values */}
                        <div className="space-y-3.5 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-500 block font-mono uppercase">Target Location address</span>
                            <span className="text-white font-medium flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                              {b.location.address}
                            </span>
                          </div>

                          {!isElectrician ? (
                            /* Customer detail HUD: Shows assigned electrician */
                            <div>
                              <span className="text-[10px] text-slate-500 block font-mono uppercase">Assigned Service Engineer</span>
                              {isAccepted && b.electricianName ? (
                                <div className="p-2.5 bg-slate-950/60 border border-slate-850 rounded-lg flex items-center gap-2 mt-1">
                                  <div className="w-7 h-7 bg-cyan-500 text-grid-dark rounded-full flex items-center justify-center font-bold text-xs font-mono">
                                    {b.electricianName.slice(0, 2).toUpperCase()}
                                  </div>
                                  <div className="text-[11px]">
                                    <span className="font-bold text-white block">{b.electricianName}</span>
                                    <span className="text-slate-400 font-mono">Licensed Smart Grid Contractor</span>
                                  </div>
                                </div>
                              ) : isCompleted ? (
                                <div className="text-emerald-400 font-semibold mt-1">
                                  Completed by {b.electricianName} ✓
                                </div>
                              ) : (
                                <span className="text-slate-500 italic block mt-1">Awaiting dispatch/acceptance...</span>
                              )}
                            </div>
                          ) : (
                            /* Electrician details HUD: Shows client phone and accepts */
                            <div className="space-y-3.5">
                              <div>
                                <span className="text-[10px] text-slate-500 block font-mono uppercase">Client Contact Name</span>
                                <span className="text-white font-bold block mt-0.5">{b.customerName}</span>
                                {isAccepted && (
                                  <span className="text-cyan-400 flex items-center gap-1 mt-1 font-mono text-[10.5px]">
                                    <Phone className="w-3.5 h-3.5" />
                                    {b.customerPhone}
                                  </span>
                                )}
                              </div>

                              {/* Action buttons */}
                              <div className="pt-2 border-t border-slate-900">
                                {b.status === 'pending' && (
                                  <button
                                    onClick={() => handleAcceptJob(b.id)}
                                    className="bg-cyan-500 text-grid-dark hover:bg-cyan-400 font-bold px-4 py-2 rounded text-[11px] transition-all flex items-center gap-1"
                                  >
                                    <Navigation className="w-3.5 h-3.5" />
                                    Accept Job (Load Route)
                                  </button>
                                )}
                                {isAccepted && isAssignedToMe && (
                                  <button
                                    onClick={() => handleCompleteJob(b.id)}
                                    className="bg-emerald-500 text-grid-dark hover:bg-emerald-400 font-bold px-4 py-2 rounded text-[11px] transition-all flex items-center gap-1"
                                  >
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    Mark Job Completed
                                  </button>
                                )}
                                {isCompleted && (
                                  <span className="text-emerald-400 font-bold text-[10.5px] bg-emerald-950/20 px-2 py-1 rounded border border-emerald-900/35">
                                    Task Completed ✓
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Interactive Google Map illustrating worker/site routing */}
                        <div className="rounded-lg overflow-hidden border border-slate-850 bg-slate-950">
                          <GoogleMap
                            center={b.location}
                            zoom={15}
                            markers={[
                              { id: 'client', position: b.location, label: 'SITE', iconType: 'job' },
                              ...(isAccepted ? [{ id: 'electrician', position: { lat: b.location.lat - 0.003, lng: b.location.lng + 0.003 }, label: 'CREW', iconType: 'technician' as const }] : [])
                            ]}
                            routes={isAccepted ? [
                              {
                                start: { lat: b.location.lat - 0.003, lng: b.location.lng + 0.003 },
                                end: b.location
                              }
                            ] : []}
                            height="130px"
                          />
                        </div>

                      </div>

                    </div>
                  );
                })}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default ServiceBookingComponent;
