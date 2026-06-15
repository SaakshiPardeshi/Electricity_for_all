import React, { useEffect, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { MapPin, Search, Compass } from 'lucide-react';

interface Marker {
  id: string;
  position: { lat: number; lng: number };
  label: string;
  iconType?: 'supplier' | 'user' | 'technician' | 'job' | 'outage-active' | 'outage-scheduled' | 'outage-resolved';
}

interface Route {
  start: { lat: number; lng: number };
  end: { lat: number; lng: number };
}

interface GoogleMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  markers?: Marker[];
  routes?: Route[];
  coverageRadius?: number; // In miles
  coverageCenter?: { lat: number; lng: number };
  interactiveSelect?: boolean;
  onLocationSelect?: (loc: { address: string; lat: number; lng: number }) => void;
  onMarkerClick?: (markerId: string) => void;
  height?: string;
}

// Simulated autocomplete registry
const MOCK_PLACES = [
  { name: 'Vijay Nagar Sector 4, Indore', lat: 22.6328, lng: 75.7792 },
  { name: 'Vijay Nagar Square, Indore', lat: 22.6350, lng: 75.7810 },
  { name: 'Palasia Substation Grid, Indore', lat: 22.6288, lng: 75.7852 },
  { name: 'Bhawarkua Square, Indore', lat: 22.6928, lng: 75.7892 },
  { name: 'Chinchwad Town, Pune', lat: 18.6298, lng: 73.7997 },
  { name: 'Hinjawadi Phase 3, Pune', lat: 18.5913, lng: 73.7389 },
  { name: 'Dwarka Sector 10, New Delhi', lat: 28.5818, lng: 77.0589 },
  { name: 'Colaba Causeway, Mumbai', lat: 18.9100, lng: 72.8200 },
  { name: 'Andheri West Railway Station, Mumbai', lat: 19.1200, lng: 72.8400 }
];

export const GoogleMap: React.FC<GoogleMapProps> = ({
  center = { lat: 22.6328, lng: 75.7792 },
  zoom = 14,
  markers = [],
  routes = [],
  coverageRadius,
  coverageCenter,
  interactiveSelect = false,
  onLocationSelect,
  onMarkerClick,
  height = '320px'
}) => {
  const { googleMapsApiKey, addLog, theme } = useApp();
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false);
  const [mapCenter, setMapCenter] = useState(center);
  const [draggablePin, setDraggablePin] = useState<{ lat: number; lng: number } | null>(null);

  // Dynamic scaling logic for simulated fallback mode
  const getSimCoords = (lat: number, lng: number) => {
    const allPoints = [mapCenter, ...(draggablePin ? [draggablePin] : []), ...markers.map(m => m.position)];
    const lats = allPoints.map(p => p.lat);
    const lngs = allPoints.map(p => p.lng);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    const latDiff = maxLat - minLat || 0.01;
    const lngDiff = maxLng - minLng || 0.01;
    
    const paddingX = 60;
    const paddingY = 60;
    const widthVal = 400 - paddingX * 2;
    const heightVal = 300 - paddingY * 2;
    
    const normX = lngDiff === 0 ? 0.5 : (lng - minLng) / lngDiff;
    const normY = latDiff === 0 ? 0.5 : (lat - minLat) / latDiff;
    
    const x = paddingX + normX * widthVal;
    const y = 300 - (paddingY + normY * heightVal);
    
    return { x, y };
  };
  
  // Search Autocomplete state
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<{ name: string; lat: number; lng: number }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Script loading
  useEffect(() => {
    if (!googleMapsApiKey) return;
    
    // Check if script already loaded
    if ((window as any).google && (window as any).google.maps) {
      setGoogleMapsLoaded(true);
      return;
    }
    
    const scriptId = 'google-maps-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${googleMapsApiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        setGoogleMapsLoaded(true);
        addLog('Google Maps JavaScript API loaded successfully.');
      };
      script.onerror = () => {
        addLog('Failed to load Google Maps API script. Falling back to high-fidelity map simulator.');
      };
      document.head.appendChild(script);
    }
  }, [googleMapsApiKey]);

  // Sync map center on prop updates
  useEffect(() => {
    setMapCenter(center);
  }, [center]);

  // Real Google Map mounting
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const mapsMarkers = useRef<any[]>([]);
  const mapsRouteLines = useRef<any[]>([]);
  const mapsCoverageCircle = useRef<any>(null);

  // Initialize map once
  useEffect(() => {
    if (!googleMapsLoaded || !mapRef.current || !(window as any).google) return;
    const google = (window as any).google;

    // Initialize Map
    const map = new google.maps.Map(mapRef.current, {
      center: mapCenter,
      zoom: zoom,
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: false
    });

    mapInstance.current = map;

    // Handle interactive selection
    if (interactiveSelect && onLocationSelect) {
      map.addListener('click', (e: any) => {
        const latLng = e.latLng;
        if (!latLng) return;
        const lat = latLng.lat();
        const lng = latLng.lng();
        setDraggablePin({ lat, lng });
        
        // Reverse Geocode Simulation
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: latLng }, (results: any[], status: string) => {
          if (status === 'OK' && results && results[0]) {
            onLocationSelect({ address: results[0].formatted_address, lat, lng });
          } else {
            onLocationSelect({ address: `GPS Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng });
          }
        });
      });
    }

    return () => {
      if ((window as any).google) {
        google.maps.event.clearInstanceListeners(map);
      }
    };
  }, [googleMapsLoaded]);

  // Update styles on theme changes without rebuilding the map
  useEffect(() => {
    if (!mapInstance.current || !googleMapsLoaded || !(window as any).google) return;
    const mapStyles = theme === 'light' ? [
      { elementType: 'geometry', stylers: [{ color: '#f8fafc' }] },
      { elementType: 'labels.text.stroke', stylers: [{ color: '#f8fafc' }] },
      { elementType: 'labels.text.fill', stylers: [{ color: '#334155' }] },
      { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#1e293b' }] },
      { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#0891b2' }] },
      { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
      { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#cbd5e1' }] },
      { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
      { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#bae6fd' }] }
    ] : [
      { elementType: 'geometry', stylers: [{ color: '#0b0f19' }] },
      { elementType: 'labels.text.stroke', stylers: [{ color: '#0b0f19' }] },
      { elementType: 'labels.text.fill', stylers: [{ color: '#64748b' }] },
      { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#f8fafc' }] },
      { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#06b6d4' }] },
      { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
      { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#0f172a' }] },
      { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
      { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#030712' }] }
    ];
    mapInstance.current.setOptions({ styles: mapStyles });
  }, [theme, googleMapsLoaded]);

  // Update real Google Map overlays on markers, routes, coverage circles and fit bounds
  useEffect(() => {
    if (!mapInstance.current || !googleMapsLoaded || !(window as any).google) return;
    const google = (window as any).google;
    const map = mapInstance.current;

    // Dynamically set center
    map.setCenter(mapCenter);

    // Clear old markers
    mapsMarkers.current.forEach(m => m.setMap(null));
    mapsMarkers.current = [];

    // Add Props Markers
    markers.forEach(item => {
      let iconSymbol = undefined;
      if (google.maps && google.maps.SymbolPath) {
        let fillColor = '#06b6d4'; // default
        if (item.iconType === 'supplier') fillColor = '#10b981';
        else if (item.iconType === 'technician') fillColor = '#f97316';
        else if (item.iconType === 'job') fillColor = '#ef4444';
        else if (item.iconType === 'outage-active') fillColor = '#f43f5e';
        else if (item.iconType === 'outage-scheduled') fillColor = '#f59e0b';
        else if (item.iconType === 'outage-resolved') fillColor = '#10b981';
        
        iconSymbol = {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: fillColor,
          fillOpacity: 0.9,
          strokeColor: '#ffffff',
          strokeWeight: 1.5,
          scale: 9
        };
      }

      const gMarker = new google.maps.Marker({
        position: item.position,
        map: map,
        title: item.label,
        icon: iconSymbol,
        label: iconSymbol ? undefined : {
          text: item.label.slice(0, 1),
          color: '#ffffff'
        }
      });
      gMarker.addListener('click', () => {
        if (onMarkerClick) {
          onMarkerClick(item.id);
        }
      });
      mapsMarkers.current.push(gMarker);
    });

    // Draggable / Interactive Selection pin
    if (draggablePin) {
      const dragMarker = new google.maps.Marker({
        position: draggablePin,
        map: map,
        draggable: true,
        title: 'Selected Location'
      });
      dragMarker.addListener('dragend', () => {
        const pos = dragMarker.getPosition();
        if (pos && onLocationSelect) {
          const lat = pos.lat();
          const lng = pos.lng();
          setDraggablePin({ lat, lng });
          onLocationSelect({ address: `Selected Pin: ${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng });
        }
      });
      mapsMarkers.current.push(dragMarker);
    }

    // Clear old routes
    mapsRouteLines.current.forEach(r => r.setMap(null));
    mapsRouteLines.current = [];

    // Add routes
    routes.forEach(route => {
      const routeLine = new google.maps.Polyline({
        path: [route.start, route.end],
        geodesic: true,
        strokeColor: '#06b6d4',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        map: map
      });
      mapsRouteLines.current.push(routeLine);
    });

    // Clear old coverage
    if (mapsCoverageCircle.current) {
      mapsCoverageCircle.current.setMap(null);
    }

    // Add coverage radius
    if (coverageRadius && coverageCenter) {
      mapsCoverageCircle.current = new google.maps.Circle({
        strokeColor: '#10b981',
        strokeOpacity: 0.6,
        strokeWeight: 2,
        fillColor: '#10b981',
        fillOpacity: 0.15,
        map: map,
        center: coverageCenter,
        radius: coverageRadius * 1609.34 // Miles to meters
      });
    }

    // Dynamically adjust bounds to show the whole area and all locations
    const allPins = [...markers.map(m => m.position), ...(draggablePin ? [draggablePin] : []), mapCenter];
    if (allPins.length > 1) {
      const bounds = new google.maps.LatLngBounds();
      allPins.forEach(pos => bounds.extend(pos));
      map.fitBounds(bounds);

      // Prevent too deep of a zoom on single fits
      const listener = google.maps.event.addListener(map, 'idle', () => {
        if (map.getZoom() > 16) map.setZoom(16);
        google.maps.event.removeListener(listener);
      });
    }
  }, [googleMapsLoaded, mapCenter, markers, routes, draggablePin, coverageRadius, coverageCenter]);

  // Autocomplete Autocomplete handler
  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    // Real Places API call if loaded
    if (googleMapsLoaded && (window as any).google) {
      const autocompleteService = new (window as any).google.maps.places.AutocompleteService();
      autocompleteService.getPlacePredictions({ input: query }, (predictions: any[] | null, status: string) => {
        if (status === 'OK' && predictions) {
          const places = predictions.map((p: any) => ({
            name: p.description,
            lat: 0,
            lng: 0 // Will need geocoder to get coords
          }));
          // For sandbox simplicity, filter from registry or fetch details
          const filtered = MOCK_PLACES.filter((p: any) => p.name.toLowerCase().includes(query.toLowerCase()));
          setSuggestions(filtered.length > 0 ? filtered : places.map((p: any) => ({ ...p, lat: mapCenter.lat, lng: mapCenter.lng })));
        }
      });
    } else {
      // Fallback filtering
      const filtered = MOCK_PLACES.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
      setSuggestions(filtered);
    }
    setShowSuggestions(true);
  };

  const handleSelectSuggestion = (place: { name: string; lat: number; lng: number }) => {
    setSearchQuery(place.name);
    setShowSuggestions(false);
    setMapCenter({ lat: place.lat, lng: place.lng });
    setDraggablePin({ lat: place.lat, lng: place.lng });
    addLog(`Autocomplete selected: ${place.name}`);
    if (onLocationSelect) {
      onLocationSelect({ address: place.name, lat: place.lat, lng: place.lng });
    }
  };

  // Helper to calculate simulated route distance/travel time
  const calculateDistance = (p1: { lat: number; lng: number }, p2: { lat: number; lng: number }) => {
    const radlat1 = Math.PI * p1.lat / 180;
    const radlat2 = Math.PI * p2.lat / 180;
    const theta = p1.lng - p2.lng;
    const radtheta = Math.PI * theta / 180;
    let dist = Math.sin(radlat1) * Math.sin(radlat2) + Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
    dist = Math.acos(dist);
    dist = dist * 180 / Math.PI;
    dist = dist * 60 * 1.1515; // Miles
    return dist;
  };

  const activeRouteData = routes[0] ? {
    distance: calculateDistance(routes[0].start, routes[0].end).toFixed(2),
    duration: Math.round(calculateDistance(routes[0].start, routes[0].end) * 8 + 3) // 8 mins per mile + 3 min delay
  } : null;

  return (
    <div className="w-full space-y-2 relative">
      
      {/* Autocomplete Autocomplete bar */}
      <div className="relative z-20 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text"
            placeholder="Search address (autocomplete)..."
            value={searchQuery}
            onChange={handleQueryChange}
            onFocus={() => setShowSuggestions(true)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-1.5 max-h-48 overflow-y-auto bg-slate-950 border border-slate-800 rounded-lg shadow-xl divide-y divide-slate-900 scrollbar-thin">
              {suggestions.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectSuggestion(p)}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-900 text-xs text-slate-200 transition-colors flex items-center gap-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{p.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        
        {interactiveSelect && (
          <button 
            onClick={() => {
              // Geolocation pin
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  const lat = pos.coords.latitude;
                  const lng = pos.coords.longitude;
                  setMapCenter({ lat, lng });
                  setDraggablePin({ lat, lng });
                  if (onLocationSelect) {
                    onLocationSelect({ address: `My Current Live Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`, lat, lng });
                  }
                  addLog(`GPS location accessed successfully.`);
                },
                () => {
                  // Lock Indore
                  setMapCenter({ lat: 22.6328, lng: 75.7792 });
                  setDraggablePin({ lat: 22.6328, lng: 75.7792 });
                  if (onLocationSelect) {
                    onLocationSelect({ address: 'Vijay Nagar, Indore (Mock GPS Locked)', lat: 22.6328, lng: 75.7792 });
                  }
                  addLog('GPS coordinate fetch failed. Mock Indore coordinates locked.');
                }
              );
            }}
            className="px-3.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/30 text-cyan-400 hover:text-white rounded-lg flex items-center justify-center gap-1.5 transition-all text-xs font-bold"
            title="Auto-detect coordinates"
          >
            <Compass className="w-4 h-4" />
            <span className="hidden sm:inline">GPS Pick</span>
          </button>
        )}
      </div>

      {/* Map display screen */}
      <div 
        className={`w-full rounded-xl border overflow-hidden relative flex items-center justify-center shadow-inner ${
          theme === 'light' ? 'border-slate-300 bg-white' : 'border-slate-850 bg-slate-950'
        }`}
        style={{ height }}
      >
        {googleMapsLoaded ? (
          /* Real Google Maps Canvas */
          <div ref={mapRef} className="w-full h-full" />
        ) : (
          /* High-Fidelity Simulator fall-back */
          <div className={`w-full h-full relative select-none overflow-hidden ${
            theme === 'light' ? 'bg-slate-50' : 'bg-slate-950'
          }`}>
            {/* Custom Grid Map background */}
            <div className="absolute inset-0 bg-grid-lines opacity-10"></div>
            
            {/* Compass and Status overlay indicators */}
            <div className={`absolute top-3 left-3 border px-2.5 py-1 rounded-md text-[9px] font-mono flex items-center gap-1.5 z-10 ${
              theme === 'light' ? 'bg-white border-slate-200 text-cyan-600' : 'bg-slate-950/80 border-slate-850 text-cyan-400'
            }`}>
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 animate-ping"></span>
              HYBRID SIMULATION MAP ACTIVE
            </div>

            {/* Coverage radius overlay */}
            {coverageRadius && (
              <div 
                className={`absolute border rounded-full pointer-events-none transition-all duration-300 flex items-center justify-center ${
                  theme === 'light' ? 'border-emerald-300 bg-emerald-500/5' : 'border-emerald-500/30 bg-emerald-500/10'
                }`}
                style={{
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: `${coverageRadius * 60}px`,
                  height: `${coverageRadius * 60}px`,
                }}
              >
                <span className={`text-[8px] font-bold px-1 border rounded font-mono uppercase tracking-wide ${
                  theme === 'light' ? 'bg-white border-emerald-200 text-emerald-600' : 'bg-slate-950/80 border-emerald-900/30 text-emerald-400'
                }`}>
                  Coverage: {coverageRadius} mi radius
                </span>
              </div>
            )}

            {/* SVG Routing paths */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {routes.map((route, idx) => {
                const start = getSimCoords(route.start.lat, route.start.lng);
                const end = getSimCoords(route.end.lat, route.end.lng);
                
                return (
                  <g key={idx}>
                    <line 
                      x1={start.x} 
                      y1={start.y} 
                      x2={end.x} 
                      y2={end.y} 
                      stroke={theme === 'light' ? '#0891b2' : '#06b6d4'} 
                      strokeWidth="3.5" 
                      strokeDasharray="6,4"
                      className="animate-pulse"
                    />
                    <path
                      d={`M ${start.x} ${start.y} L ${end.x} ${end.y}`}
                      stroke={theme === 'light' ? '#16a34a' : '#10b981'}
                      strokeWidth="2"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Map center selection crosshair pin */}
            <div 
              className="absolute flex flex-col items-center pointer-events-none z-10"
              style={{
                left: `${getSimCoords(mapCenter.lat, mapCenter.lng).x}px`,
                top: `${getSimCoords(mapCenter.lat, mapCenter.lng).y}px`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              <MapPin className="w-6 h-6 text-rose-500 fill-rose-500/20 drop-shadow-md animate-bounce" />
              <span className={`border text-[8px] font-bold px-1 py-0.5 rounded shadow-lg mt-0.5 whitespace-nowrap ${
                theme === 'light' ? 'bg-white border-slate-300 text-slate-800' : 'bg-slate-900 border border-slate-800 text-white'
              }`}>
                {draggablePin ? 'SELECTED LOCATION' : 'MAP CENTER'}
              </span>
            </div>

            {/* Markers rendering */}
            {markers.map((m, idx) => {
              const coords = getSimCoords(m.position.lat, m.position.lng);
              
              const isSupplier = m.iconType === 'supplier';
              const isTech = m.iconType === 'technician';
              const isJob = m.iconType === 'job';
              const isOutageActive = m.iconType === 'outage-active';
              const isOutageScheduled = m.iconType === 'outage-scheduled';
              const isOutageResolved = m.iconType === 'outage-resolved';
              
              const color = theme === 'light'
                ? (isSupplier ? 'text-emerald-700' : isTech ? 'text-orange-700' : isJob ? 'text-rose-700' : isOutageActive ? 'text-rose-700' : isOutageScheduled ? 'text-amber-700' : isOutageResolved ? 'text-emerald-700' : 'text-cyan-700')
                : (isSupplier ? 'text-emerald-400' : isTech ? 'text-orange-400' : isJob ? 'text-rose-400' : isOutageActive ? 'text-rose-400' : isOutageScheduled ? 'text-amber-400' : isOutageResolved ? 'text-emerald-400' : 'text-cyan-400');
              const bg = theme === 'light'
                ? 'bg-white/95'
                : (isSupplier ? 'bg-emerald-950/90' : isTech ? 'bg-orange-950/90' : isJob ? 'bg-rose-950/90' : isOutageActive ? 'bg-rose-950/90' : isOutageScheduled ? 'bg-amber-950/90' : isOutageResolved ? 'bg-emerald-950/90' : 'bg-cyan-950/90');
              const border = theme === 'light'
                ? 'border-slate-300'
                : (isSupplier ? 'border-emerald-500/30' : isTech ? 'border-orange-500/30' : isJob ? 'border-rose-500/30' : isOutageActive ? 'border-rose-500/30' : isOutageScheduled ? 'border-amber-500/30' : isOutageResolved ? 'border-emerald-500/30' : 'border-cyan-500/30');

              return (
                <div 
                  key={idx}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer hover:scale-105 transition-transform"
                  style={{ left: `${coords.x}px`, top: `${coords.y}px` }}
                  onClick={() => {
                    if (onMarkerClick) {
                      onMarkerClick(m.id);
                    }
                  }}
                >
                  <MapPin className={`w-5 h-5 ${color} drop-shadow`} />
                  <span className={`px-1.5 py-0.5 rounded border ${border} ${bg} text-[7.5px] font-mono font-semibold tracking-wide mt-0.5 uppercase whitespace-nowrap ${
                    theme === 'light' ? 'text-slate-800' : 'text-white'
                  }`}>
                    {m.label}
                  </span>
                </div>
              );
            })}

            {/* Click-to-Interact listener overlay */}
            {interactiveSelect && (
              <div 
                className="absolute inset-0 cursor-crosshair"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;
                  
                  const allPoints = [mapCenter, ...(draggablePin ? [draggablePin] : []), ...markers.map(m => m.position)];
                  const lats = allPoints.map(p => p.lat);
                  const lngs = allPoints.map(p => p.lng);
                  
                  const minLat = Math.min(...lats);
                  const maxLat = Math.max(...lats);
                  const minLng = Math.min(...lngs);
                  const maxLng = Math.max(...lngs);
                  
                  const latDiff = maxLat - minLat || 0.01;
                  const lngDiff = maxLng - minLng || 0.01;
                  
                  const paddingX = 60;
                  const paddingY = 60;
                  const widthVal = 400 - paddingX * 2;
                  const heightVal = 300 - paddingY * 2;
                  
                  const normX = (x - paddingX) / widthVal;
                  const normY = (300 - y - paddingY) / heightVal;
                  
                  const lng = minLng + normX * lngDiff;
                  const lat = minLat + normY * latDiff;
                  
                  setDraggablePin({ lat, lng });
                  if (onLocationSelect) {
                    onLocationSelect({ 
                      address: `Pin Coordinates: (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
                      lat,
                      lng
                    });
                  }
                }}
              />
            )}

            {/* Distance HUD Overlay */}
            {activeRouteData && (
              <div className={`absolute bottom-3 right-3 border p-2.5 rounded-lg font-mono text-[9px] text-left space-y-1 z-10 flex flex-col shadow-xl ${
                theme === 'light' ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-950/90 border border-slate-850 text-white'
              }`}>
                <span className="text-[8px] text-slate-500 block uppercase font-mono">Route Navigation Info</span>
                <span>Estimated Distance: <strong className="text-cyan-600 font-bold">{activeRouteData.distance} mi</strong></span>
                <span>Estimated Travel Time: <strong className="text-emerald-600 font-bold">~{activeRouteData.duration} mins</strong></span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
