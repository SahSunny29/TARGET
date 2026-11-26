import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { motion, AnimatePresence } from 'framer-motion';

export interface FieldWorker {
  id: string;
  name: string;
  code: string;
  initials: string;
  beat: string;
  locationName: string;
  status: 'Full Cart' | 'Working';
  coordinates: [number, number]; // [lng, lat]
  lastSync: string;
  householdsCovered: number;
  totalTarget: number;
  cartLoadKg: number;
  batteryLevel: string;
  routeCoordinates: [number, number][];
}

const FIELD_WORKERS: FieldWorker[] = [
  {
    id: 'PH-1042',
    name: 'Rajesh Kumar',
    code: '#PH-1042',
    initials: 'RK',
    beat: 'Beat 4B',
    locationName: 'Ring Road Junction',
    status: 'Full Cart',
    coordinates: [77.2110, 28.6170],
    lastSync: '3 min ago',
    householdsCovered: 58,
    totalTarget: 62,
    cartLoadKg: 210,
    batteryLevel: '88%',
    routeCoordinates: [
      [77.2060, 28.6210],
      [77.2085, 28.6190],
      [77.2110, 28.6170],
      [77.2130, 28.6125] // En route to Depot
    ]
  },
  {
    id: 'PH-0891',
    name: 'Anita Devi',
    code: '#PH-0891',
    initials: 'AD',
    beat: 'Beat 2A',
    locationName: 'Gandhi Nagar Sector 3',
    status: 'Working',
    coordinates: [77.2185, 28.6155],
    lastSync: '5 min ago',
    householdsCovered: 44,
    totalTarget: 70,
    cartLoadKg: 135,
    batteryLevel: '79%',
    routeCoordinates: [
      [77.2150, 28.6120],
      [77.2168, 28.6138],
      [77.2185, 28.6155]
    ]
  },
  {
    id: 'PH-1120',
    name: 'Sunil Sharma',
    code: '#PH-1120',
    initials: 'SS',
    beat: 'Beat 6C',
    locationName: 'Metro Gate 2',
    status: 'Working',
    coordinates: [77.2075, 28.6105],
    lastSync: '8 min ago',
    householdsCovered: 39,
    totalTarget: 65,
    cartLoadKg: 110,
    batteryLevel: '94%',
    routeCoordinates: [
      [77.2040, 28.6080],
      [77.2058, 28.6092],
      [77.2075, 28.6105]
    ]
  },
  {
    id: 'PH-0744',
    name: 'Priya Murugan',
    code: '#PH-0744',
    initials: 'PM',
    beat: 'Beat 1D',
    locationName: 'Flower Market Point',
    status: 'Full Cart',
    coordinates: [77.2210, 28.6080],
    lastSync: '12 min ago',
    householdsCovered: 61,
    totalTarget: 65,
    cartLoadKg: 225,
    batteryLevel: '65%',
    routeCoordinates: [
      [77.2250, 28.6050],
      [77.2230, 28.6068],
      [77.2210, 28.6080]
    ]
  }
];

interface FieldBeatMapProps {
  className?: string;
  selectedWorkerId?: string | null;
  onSelectWorker?: (worker: FieldWorker | null) => void;
}

export const FieldBeatMap: React.FC<FieldBeatMapProps> = ({
  className,
  selectedWorkerId,
  onSelectWorker
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [activeWorker, setActiveWorker] = useState<FieldWorker | null>(null);
  const [isUsingLiveMapbox, setIsUsingLiveMapbox] = useState(false);
  const [telemetryTick, setTelemetryTick] = useState(0);

  // Live Geolocation State
  const [userLocation, setUserLocation] = useState<{ lng: number; lat: number } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [geoStatus, setGeoStatus] = useState<'idle' | 'prompting' | 'synced' | 'denied' | 'error'>('idle');
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null);

  // Retrieve Mapbox token from environment
  const mapboxToken = (import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '').trim();
  const hasValidToken = mapboxToken.length > 20 && mapboxToken.startsWith('pk.');

  // Live Geolocation Handler: Requests user location and smoothly re-centers map
  const syncLiveLocation = (isManual = false) => {
    if (!navigator.geolocation) {
      setGeoStatus('error');
      return;
    }

    setIsLocating(true);
    setGeoStatus('prompting');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { longitude: lng, latitude: lat } = position.coords;
        setUserLocation({ lng, lat });
        setGeoStatus('synced');
        setIsLocating(false);

        // Center on user's live physical location with an appropriate close-distance radius
        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [lng, lat],
            zoom: 14.8,
            pitch: 25,
            duration: isManual ? 1400 : 1800,
            essential: true
          });

          // Add or update live user marker pin
          if (userMarkerRef.current) {
            userMarkerRef.current.setLngLat([lng, lat]);
          } else {
            const userPinEl = document.createElement('div');
            userPinEl.className = 'user-live-gps-pin';
            userPinEl.innerHTML = `
              <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px;">
                <span style="position: absolute; width: 100%; height: 100%; border-radius: 9999px; background-color: rgba(0, 107, 94, 0.35); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>
                <span style="position: absolute; width: 22px; height: 22px; border-radius: 9999px; background-color: rgba(0, 107, 94, 0.45);"></span>
                <span style="position: relative; width: 13px; height: 13px; border-radius: 9999px; background-color: #006B5E; border: 2.5px solid #ffffff; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);"></span>
              </div>
            `;
            const userPopup = new mapboxgl.Popup({ offset: 16, closeButton: false })
              .setHTML(`
                <div style="padding: 4px 8px; font-family: sans-serif; font-size: 11px;">
                  <strong style="color: #006B5E;">📍 Live User Physical Location</strong>
                  <div style="font-size: 10px; color: #57423A; margin-top: 2px;">${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E</div>
                </div>
              `);

            userMarkerRef.current = new mapboxgl.Marker({ element: userPinEl })
              .setLngLat([lng, lat])
              .setPopup(userPopup)
              .addTo(mapRef.current);
          }
        }
      },
      (err) => {
        console.warn('Geolocation request error:', err);
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGeoStatus('denied');
        } else {
          setGeoStatus('error');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  // Automatically request live geolocation upon component mount
  useEffect(() => {
    syncLiveLocation(false);
  }, []);

  // Live 5s telemetry pulse simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetryTick(t => t + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Mapbox GL JS Lifecycle
  useEffect(() => {
    if (!hasValidToken || !mapContainerRef.current) {
      setIsUsingLiveMapbox(false);
      return;
    }

    try {
      mapboxgl.accessToken = mapboxToken;

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/light-v11',
        center: [77.214, 28.614],
        zoom: 14,
        pitch: 25,
        bearing: 5,
        attributionControl: false
      });

      map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), 'top-right');
      map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

      map.on('load', () => {
        setIsUsingLiveMapbox(true);

        // Add Center Geofenced Depot Polygon
        map.addSource('mrf-depot-hub', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'Point',
              coordinates: [77.2130, 28.6125]
            }
          }
        });

        map.addLayer({
          id: 'depot-fence',
          type: 'circle',
          source: 'mrf-depot-hub',
          paint: {
            'circle-radius': 50,
            'circle-color': '#006B5E',
            'circle-opacity': 0.14,
            'circle-stroke-width': 2.5,
            'circle-stroke-color': '#006B5E'
          }
        });

        // Add worker beat route polylines
        FIELD_WORKERS.forEach(worker => {
          const sourceId = `route-${worker.id}`;
          map.addSource(sourceId, {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: worker.routeCoordinates
              }
            }
          });

          map.addLayer({
            id: `line-${worker.id}`,
            type: 'line',
            source: sourceId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': worker.status === 'Full Cart' ? '#A03C00' : '#006B5E',
              'line-width': 3,
              'line-dasharray': [3, 2]
            }
          });
        });

        // Mount worker interactive HTML markers
        renderWorkerMarkers(map);
      });

      mapRef.current = map;

      return () => {
        markersRef.current.forEach(m => m.remove());
        markersRef.current = [];
        userMarkerRef.current?.remove();
        userMarkerRef.current = null;
        map.remove();
        mapRef.current = null;
      };
    } catch (err: unknown) {
      console.warn('Mapbox init failed in FieldBeatMap:', err);
      setIsUsingLiveMapbox(false);
    }
  }, [hasValidToken, mapboxToken]);

  const renderWorkerMarkers = (map: mapboxgl.Map) => {
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    FIELD_WORKERS.forEach(worker => {
      const el = document.createElement('div');
      el.className = 'cursor-pointer transform hover:scale-125 transition-transform duration-200';

      const isFullCart = worker.status === 'Full Cart';
      const color = isFullCart ? '#A03C00' : '#006B5E';

      el.innerHTML = `
        <div class="relative flex items-center justify-center">
          <div class="absolute w-8 h-8 rounded-full bg-[${color}]/30 animate-ping"></div>
          <div class="w-7 h-7 rounded-full bg-[${color}] border-2 border-white shadow-xl flex items-center justify-center text-xs font-bold text-white">
            ${worker.initials}
          </div>
          <div class="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-white/95 px-1.5 py-0.5 rounded shadow text-[9px] font-mono font-bold whitespace-nowrap text-gray-800 border border-gray-200">
            ${worker.name.split(' ')[0]}
          </div>
        </div>
      `;

      el.addEventListener('click', () => {
        setActiveWorker(worker);
        onSelectWorker?.(worker);
        map.flyTo({ center: worker.coordinates, zoom: 15.5, duration: 900 });
      });

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(worker.coordinates)
        .addTo(map);

      markersRef.current.push(marker);
    });
  };

  // Fly to selected worker if triggered externally (e.g. from workers list)
  useEffect(() => {
    if (!selectedWorkerId) return;
    const worker = FIELD_WORKERS.find(w => w.id === selectedWorkerId);
    if (worker) {
      setActiveWorker(worker);
      if (mapRef.current && isUsingLiveMapbox) {
        mapRef.current.flyTo({ center: worker.coordinates, zoom: 15.5, duration: 900 });
      }
    }
  }, [selectedWorkerId, isUsingLiveMapbox]);

  return (
    <div className={`relative w-full h-full min-h-[460px] bg-[#EBE9E1] overflow-hidden rounded-2xl flex flex-col ${className || ''}`}>
      {/* Top Map HUD Layer Header */}
      <div className="absolute top-3 left-4 z-20 flex flex-wrap items-center gap-2">
        <div className="bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold text-[#212429]">
            {isUsingLiveMapbox ? 'Live Mapbox Vector GPS' : 'Beat Telemetry Radar'}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-[#57423A]">
            {userLocation ? `📍 ${userLocation.lat.toFixed(3)}°N, ${userLocation.lng.toFixed(3)}°E` : `GPS 5s Refresh (${telemetryTick} updates)`}
          </span>
        </div>

        {/* Distinct Interactive "Sync Live Location" Button */}
        <button
          id="sync-live-location-beat"
          onClick={() => syncLiveLocation(true)}
          disabled={isLocating}
          className="bg-white/95 hover:bg-white text-[#212429] hover:text-[#A03C00] active:scale-95 transition-all px-3 py-1.5 rounded-xl border border-[rgba(139,114,103,0.35)] shadow-md flex items-center gap-2 text-xs font-bold group cursor-pointer"
          title="Sync live user geolocation and center map"
        >
          <svg className={`w-3.5 h-3.5 text-[#A03C00] ${isLocating ? 'animate-spin' : 'group-hover:scale-110 transition-transform'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M12 2v2m0 16v2M2 12h2m16 0h2m-4.93-7.07l-1.41 1.41m-7.32 7.32l-1.41 1.41m0-10.14l1.41 1.41m7.32 7.32l1.41 1.41M12 7a5 5 0 100 10 5 5 0 000-10z" />
          </svg>
          <span>{isLocating ? 'Syncing...' : 'Sync Live Location'}</span>
          {geoStatus === 'synced' && userLocation && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live GPS Synced"></span>
          )}
        </button>
      </div>

      {/* Top Right Sanitary Beat Health Floating Metric Card */}
      <div className="absolute top-3 right-4 z-20 bg-white/95 backdrop-blur px-4 py-2.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md text-xs space-y-0.5 pointer-events-none">
        <div className="font-bold text-[#212429] flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#006B5E]"></span>
          <span>Sanitary Beat Health</span>
        </div>
        <div className="text-[#006B5E] font-bold text-xs">92% Route Coverage on Schedule</div>
      </div>

      {/* Mapbox Token Status Prompt Banner if token is pending */}
      {!hasValidToken && (
        <div className="absolute top-14 left-4 right-4 z-20 bg-amber-50/95 backdrop-blur-md border border-amber-300 px-4 py-2 rounded-xl shadow-lg flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span>
              <strong>Mapbox Ready:</strong> Add token to <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">Frontend/.env</code> under <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">VITE_MAPBOX_ACCESS_TOKEN</code> for live vector street tiles.
            </span>
          </div>
          <span className="text-[11px] font-mono text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded font-semibold shrink-0">
            Interactive GPS Active
          </span>
        </div>
      )}

      {/* Live Mapbox Container */}
      <div 
        ref={mapContainerRef} 
        className={`w-full h-full min-h-[460px] ${!hasValidToken ? 'hidden' : 'block'}`}
      />

      {/* Interactive High-Fidelity Vector GPS Radar Fallback */}
      {!hasValidToken && (
        <div className="relative w-full h-full flex-1 min-h-[460px] bg-[#ECEAE2] overflow-hidden select-none">
          <svg className="w-full h-full object-cover" viewBox="0 0 800 500">
            <defs>
              <pattern id="beat-grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(139, 114, 103, 0.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#beat-grid-pattern)" />

            {/* Arterial Streets */}
            <path d="M50,450 C200,400 350,300 400,200 C450,100 650,80 750,150" stroke="#FFFFFF" strokeWidth="26" strokeLinecap="round" />
            <path d="M50,450 C200,400 350,300 400,200 C450,100 650,80 750,150" stroke="#DEC0B5" strokeWidth="2" strokeDasharray="6 4" />

            <path d="M100,50 C300,120 500,250 700,400" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />
            <path d="M100,50 C300,120 500,250 700,400" stroke="#DEC0B5" strokeWidth="2" strokeDasharray="6 4" />

            {/* Processing Center Geofenced Depot Hub */}
            <circle cx="390" cy="260" r="40" fill="#006B5E" fillOpacity="0.12" stroke="#006B5E" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="390" cy="260" r="11" fill="#006B5E" stroke="#FFFFFF" strokeWidth="2.5" />
            <text x="390" y="285" fill="#006B5E" fontFamily="'Public Sans', sans-serif" fontSize="10" fontWeight="bold" textAnchor="middle">
              GEOFENCED DEPOT
            </text>

            {/* Route Trails */}
            {/* Rajesh Kumar Trajectory */}
            <path d="M220,380 L290,340 L340,320 L370,250" fill="none" stroke="#A03C00" strokeDasharray="6 4" strokeWidth="3.5" strokeLinecap="round" />
            
            {/* Anita Devi Trajectory */}
            <path d="M480,180 L520,150 L580,120 L640,110" fill="none" stroke="#006B5E" strokeDasharray="6 4" strokeWidth="3.5" strokeLinecap="round" />
            
            {/* Sunil Sharma Trajectory */}
            <path d="M280,160 L330,190 L390,220 L440,280" fill="none" stroke="#006B5E" strokeDasharray="6 4" strokeWidth="3.5" strokeLinecap="round" />

            {/* Worker GPS Interactive Blips */}
            {FIELD_WORKERS.map((worker) => {
              let cx = 370;
              let cy = 250;
              if (worker.id === 'PH-1042') { cx = 370; cy = 250; }
              if (worker.id === 'PH-0891') { cx = 640; cy = 110; }
              if (worker.id === 'PH-1120') { cx = 440; cy = 280; }
              if (worker.id === 'PH-0744') { cx = 560; cy = 340; }

              const isFullCart = worker.status === 'Full Cart';
              const color = isFullCart ? '#A03C00' : '#006B5E';

              return (
                <g 
                  key={worker.id}
                  className="cursor-pointer transition-transform hover:scale-125"
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => {
                    setActiveWorker(worker);
                    onSelectWorker?.(worker);
                  }}
                >
                  <circle cx="0" cy="0" r="16" fill={color} fillOpacity="0.25" className="animate-ping" />
                  <circle cx="0" cy="0" r="10" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
                  <text x="0" y="3.5" fill="#FFFFFF" fontFamily="'Public Sans', sans-serif" fontSize="8" fontWeight="bold" textAnchor="middle">
                    {worker.initials}
                  </text>
                  <rect x="-35" y="-24" width="70" height="15" rx="4" fill="#FFFFFF" stroke="#DEC0B5" strokeWidth="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))" />
                  <text x="0" y="-13" fill={color} fontFamily="'Public Sans', sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle">
                    {worker.name.split(' ')[0]} ({worker.status})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Selected Worker Detailed Telemetry Inspector Card */}
      <AnimatePresence>
        {activeWorker && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.96 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="absolute top-16 left-4 z-30 w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-[rgba(139,114,103,0.3)] text-xs"
          >
            <div className="flex items-start justify-between pb-2 border-b border-[rgba(139,114,103,0.2)]">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white shadow ${
                  activeWorker.status === 'Full Cart' ? 'bg-[#A03C00]' : 'bg-[#006B5E]'
                }`}>
                  {activeWorker.initials}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#212429]">{activeWorker.name}</h4>
                  <span className="text-[11px] font-mono text-[#8B7268]">{activeWorker.code} • {activeWorker.beat}</span>
                </div>
              </div>
              <button 
                onClick={() => setActiveWorker(null)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-2.5 space-y-2 text-[#57423A]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-gray-500">Current Position:</span>
                <span className="font-bold text-[#212429] text-[11px]">{activeWorker.locationName}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-gray-500">Field Status:</span>
                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                  activeWorker.status === 'Full Cart' 
                    ? 'bg-[#805200]/15 text-[#805200]' 
                    : 'bg-[#006B5E]/15 text-[#006B5E]'
                }`}>
                  {activeWorker.status}
                </span>
              </div>

              {/* Progress Bar for Shift Door-to-Door target */}
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span>Shift Collection Progress:</span>
                  <span className="font-bold text-[#006B5E]">
                    {activeWorker.householdsCovered}/{activeWorker.totalTarget} Nodes
                  </span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#006B5E] h-full rounded-full transition-all duration-500"
                    style={{ width: `${(activeWorker.householdsCovered / activeWorker.totalTarget) * 100}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                <div className="bg-gray-50 p-1.5 rounded border border-gray-100">
                  <span className="text-gray-500 block text-[9px] uppercase">Cart Payload</span>
                  <span className="font-bold text-[#212429]">{activeWorker.cartLoadKg} kg</span>
                </div>
                <div className="bg-gray-50 p-1.5 rounded border border-gray-100">
                  <span className="text-gray-500 block text-[9px] uppercase">Battery / Sync</span>
                  <span className="font-bold text-[#212429]">{activeWorker.batteryLevel} • {activeWorker.lastSync}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-[rgba(139,114,103,0.15)]">
              <button 
                onClick={() => alert(`Contacting supervisor for ${activeWorker.name}`)}
                className="tactile-btn flex-1 py-1.5 bg-[#006B5E] text-white font-bold rounded-lg text-center cursor-pointer shadow-sm hover:bg-[#005449]"
              >
                Contact Beat Staff
              </button>
              <button 
                onClick={() => setActiveWorker(null)}
                className="tactile-btn px-3 py-1.5 bg-gray-100 text-[#57423A] font-semibold rounded-lg hover:bg-gray-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Live Telemetry Footer Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md flex items-center gap-5 text-xs font-bold pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#006B5E]"></span>
            <span>Active Door-to-Door Collection</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#A03C00] animate-ping"></span>
            <span>Full Cart (Returning to Depot)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-emerald-600 border border-white"></span>
            <span>Geofenced Processing Center</span>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md text-[11px] font-mono font-bold text-[#8B7268] pointer-events-auto">
          Active Beats: 4/4 Verified Online
        </div>
      </div>
    </div>
  );
};

export default FieldBeatMap;
