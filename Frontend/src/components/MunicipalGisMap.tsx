import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { motion, AnimatePresence } from 'framer-motion';

interface Hotspot {
  id: string;
  name: string;
  type: 'sensor' | 'citizen' | 'commercial' | 'optimal';
  status: 'critical' | 'warning' | 'optimal';
  coordinates: [number, number]; // [lng, lat]
  fillPercent: number;
  payload: string;
  reported: string;
  details: string;
  assignedTo?: string;
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 'BIN-1401',
    name: 'Ward 14 - Market Square Container',
    type: 'sensor',
    status: 'critical',
    coordinates: [77.2185, 28.6185],
    fillPercent: 96,
    payload: '~1.8 MT',
    reported: '42m ago',
    details: 'Optical Fill Sensor: 96% Overflow Detected. Commercial market bin overflow.'
  },
  {
    id: 'DUMP-0902',
    name: 'Sector 9 - Central Park Dump Yard',
    type: 'citizen',
    status: 'critical',
    coordinates: [77.2120, 28.6095],
    fillPercent: 94,
    payload: '>1.2 MT',
    reported: '1h ago',
    details: 'Unsegregated roadside pile-up reported by 4 citizens via Swachhata PWA.',
    assignedTo: 'Loader #LD-04'
  },
  {
    id: 'BIN-0203',
    name: 'Block B - Residential Enclave 3',
    type: 'sensor',
    status: 'warning',
    coordinates: [77.2065, 28.6150],
    fillPercent: 85,
    payload: '~0.9 MT',
    reported: '2h ago',
    details: 'Dual Bin Cap: 85% • Predictive model estimates full capacity in 40 mins.'
  },
  {
    id: 'COMM-104',
    name: 'Station Road Bulk Commercial Point',
    type: 'commercial',
    status: 'warning',
    coordinates: [77.2240, 28.6110],
    fillPercent: 78,
    payload: '~2.4 MT',
    reported: '3h ago',
    details: 'Bulk commercial clearance requested by railway station master.'
  },
  {
    id: 'BIN-1205',
    name: 'Ward 12 - Main Market Point',
    type: 'optimal',
    status: 'optimal',
    coordinates: [77.2100, 28.6210],
    fillPercent: 35,
    payload: '~0.4 MT',
    reported: '18m ago',
    details: 'Cleared by Morning Shift Beat #03. Optimal operating status.'
  },
  {
    id: 'BIN-0406',
    name: 'Sector 4 Community Hub',
    type: 'optimal',
    status: 'optimal',
    coordinates: [77.2215, 28.6050],
    fillPercent: 22,
    payload: '~0.3 MT',
    reported: '35m ago',
    details: 'Recently cleared. Waste segregation index at 94%.'
  }
];

const LOADER_ROUTE: [number, number][] = [
  [77.2130, 28.6125], // Depot (MRF Hub)
  [77.2120, 28.6095], // Sector 9
  [77.2185, 28.6185], // Ward 14
  [77.2240, 28.6110], // Station Road
  [77.2130, 28.6125]  // Return to Depot
];

interface MunicipalGisMapProps {
  className?: string;
  activeLayers?: {
    sensors: boolean;
    citizenReports: boolean;
    loadersRoute: boolean;
  };
  onLayerToggle?: (layer: 'sensors' | 'citizenReports' | 'loadersRoute') => void;
}

export const MunicipalGisMap: React.FC<MunicipalGisMapProps> = ({
  className,
  activeLayers = { sensors: true, citizenReports: true, loadersRoute: true },
  onLayerToggle: _onLayerToggle
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markersRef = useRef<mapboxgl.Marker[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [isUsingLiveMapbox, setIsUsingLiveMapbox] = useState(false);
  const [mapboxError, setMapboxError] = useState<string | null>(null);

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
            pitch: 28,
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

  // Initialize Mapbox if valid token is present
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
        center: [77.215, 28.614], // New Delhi Municipal Command Zone
        zoom: 13.6,
        pitch: 28,
        bearing: -12,
        attributionControl: false
      });

      map.addControl(new mapboxgl.NavigationControl({ showCompass: true }), 'top-right');
      map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

      map.on('load', () => {
        setIsUsingLiveMapbox(true);
        setMapboxError(null);

        // Add Loader Route GeoJSON Source and Layer
        map.addSource('loader-route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: LOADER_ROUTE
            }
          }
        });

        // Route casing / glow
        map.addLayer({
          id: 'loader-route-glow',
          type: 'line',
          source: 'loader-route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
            'visibility': activeLayers.loadersRoute ? 'visible' : 'none'
          },
          paint: {
            'line-color': '#D86126',
            'line-width': 8,
            'line-opacity': 0.25
          }
        });

        // Route main line
        map.addLayer({
          id: 'loader-route-line',
          type: 'line',
          source: 'loader-route',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
            'visibility': activeLayers.loadersRoute ? 'visible' : 'none'
          },
          paint: {
            'line-color': '#A03C00',
            'line-width': 3.5,
            'line-dasharray': [2, 1.5]
          }
        });

        // Add Depot geofence circle
        map.addSource('depot-area', {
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
          id: 'depot-radius',
          type: 'circle',
          source: 'depot-area',
          paint: {
            'circle-radius': 45,
            'circle-color': '#006B5E',
            'circle-opacity': 0.12,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#006B5E'
          }
        });

        // Create interactive HTML markers
        renderMapboxMarkers(map);
      });

      map.on('error', (e) => {
        console.warn('Mapbox GL error:', e);
        if (e.error && e.error.message && e.error.message.includes('Forbidden')) {
          setMapboxError('Invalid or unauthorized Mapbox API token.');
          setIsUsingLiveMapbox(false);
        }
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
      console.warn('Mapbox initialization failed:', err);
      const message = err instanceof Error ? err.message : 'Mapbox initialization failed';
      setMapboxError(message);
      setIsUsingLiveMapbox(false);
    }
  }, [hasValidToken, mapboxToken]);

  // Update Route Visibility dynamically when layer toggle changes
  useEffect(() => {
    if (!mapRef.current || !isUsingLiveMapbox) return;
    const map = mapRef.current;
    if (map.getLayer('loader-route-line')) {
      map.setLayoutProperty('loader-route-line', 'visibility', activeLayers.loadersRoute ? 'visible' : 'none');
    }
    if (map.getLayer('loader-route-glow')) {
      map.setLayoutProperty('loader-route-glow', 'visibility', activeLayers.loadersRoute ? 'visible' : 'none');
    }
  }, [activeLayers.loadersRoute, isUsingLiveMapbox]);

  // Update Markers visibility based on activeLayers
  const renderMapboxMarkers = (map: mapboxgl.Map) => {
    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    HOTSPOTS.forEach(spot => {
      // Filter out if layer is disabled
      if (spot.type === 'sensor' && !activeLayers.sensors) return;
      if (spot.type === 'citizen' && !activeLayers.citizenReports) return;

      const el = document.createElement('div');
      el.className = 'cursor-pointer transform hover:scale-125 transition-transform duration-200';

      const color =
        spot.status === 'critical'
          ? '#BA1A1A'
          : spot.status === 'warning'
          ? '#805200'
          : '#006B5E';

      const isCritical = spot.status === 'critical';

      el.innerHTML = `
        <div class="relative flex items-center justify-center">
          ${isCritical ? `<div class="absolute w-8 h-8 rounded-full bg-[${color}]/35 animate-ping"></div>` : ''}
          <div class="w-6 h-6 rounded-full bg-[${color}] border-2 border-white shadow-lg flex items-center justify-center text-[10px] font-bold text-white">
            ${isCritical ? '!' : spot.status === 'warning' ? '▲' : '✓'}
          </div>
          <div class="absolute -top-5 left-1/2 -translate-x-1/2 bg-white/95 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded shadow border border-gray-200 whitespace-nowrap text-gray-800">
            ${spot.fillPercent}%
          </div>
        </div>
      `;

      el.addEventListener('click', () => {
        setSelectedHotspot(spot);
        map.flyTo({ center: spot.coordinates, zoom: 15, duration: 1000 });
      });

      const marker = new mapboxgl.Marker({ element: el })
        .setLngLat(spot.coordinates)
        .addTo(map);

      markersRef.current.push(marker);
    });
  };

  useEffect(() => {
    if (mapRef.current && isUsingLiveMapbox) {
      renderMapboxMarkers(mapRef.current);
    }
  }, [activeLayers, isUsingLiveMapbox]);

  // Filtered hotspots for interactive fallback canvas
  const visibleHotspots = HOTSPOTS.filter(spot => {
    if (spot.type === 'sensor' && !activeLayers.sensors) return false;
    if (spot.type === 'citizen' && !activeLayers.citizenReports) return false;
    return true;
  });

  return (
    <div className={`relative w-full h-full min-h-[460px] bg-[#EBE9E1] overflow-hidden rounded-2xl flex flex-col ${className || ''}`}>
      {/* Top Map HUD Layer Header */}
      <div className="absolute top-3 left-4 z-20 flex flex-wrap items-center gap-2">
        <div className="bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md flex items-center gap-2.5">
          <span className={`w-2.5 h-2.5 rounded-full ${isUsingLiveMapbox ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
          <span className="text-xs font-bold text-[#212429]">
            {isUsingLiveMapbox ? 'Live Mapbox Vector GL' : 'Geospatial Radar Canvas'}
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 text-[#57423A]">
            {userLocation ? `📍 ${userLocation.lat.toFixed(3)}°N, ${userLocation.lng.toFixed(3)}°E` : 'Zone 4 (28.61° N, 77.21° E)'}
          </span>
        </div>

        {/* Distinct Interactive "Sync Live Location" Button */}
        <button
          id="sync-live-location-gis"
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

      {/* Mapbox Token Status Prompt Banner if not configured */}
      {!hasValidToken && (
        <div className="absolute top-14 left-4 right-4 z-20 bg-amber-50/95 backdrop-blur-md border border-amber-300 px-4 py-2 rounded-xl shadow-lg flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-amber-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            <span>
              <strong>Mapbox Ready:</strong> Paste your API key in <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">Frontend/.env</code> under <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">VITE_MAPBOX_ACCESS_TOKEN</code> to activate live Mapbox tiles.
            </span>
          </div>
          <span className="text-[11px] font-mono text-amber-700 bg-amber-200/60 px-2 py-0.5 rounded font-semibold shrink-0">
            Interactive Radar Active
          </span>
        </div>
      )}

      {/* Mapbox Error Notice if tile loading failed */}
      {mapboxError && (
        <div className="absolute top-14 left-4 right-4 z-20 bg-rose-50/95 backdrop-blur-md border border-rose-300 px-4 py-2 rounded-xl shadow-lg flex items-center justify-between text-xs text-rose-900">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-rose-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            <span><strong>Notice:</strong> {mapboxError} Displaying High-Fidelity Radar view.</span>
          </div>
        </div>
      )}

      {/* Live Mapbox Container */}
      <div 
        ref={mapContainerRef} 
        className={`w-full h-full min-h-[460px] ${!hasValidToken ? 'hidden' : 'block'}`}
      />

      {/* Interactive High-Fidelity Vector GIS Radar Fallback (Renders when Mapbox token is pending) */}
      {!hasValidToken && (
        <div className="relative w-full h-full flex-1 min-h-[460px] bg-[#E9E7DE] overflow-hidden select-none">
          <svg className="w-full h-full object-cover" viewBox="0 0 800 500">
            <defs>
              <pattern id="gis-grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(139, 114, 103, 0.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#gis-grid-pattern)" />

            {/* Arterial Roads */}
            <path d="M0,120 Q300,140 500,80 T800,100" stroke="#FFFFFF" strokeWidth="28" strokeLinecap="round" />
            <path d="M0,120 Q300,140 500,80 T800,100" stroke="#DEC0B5" strokeWidth="2" strokeDasharray="6 4" />

            <path d="M220,0 L260,500" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />
            <path d="M220,0 L260,500" stroke="#DEC0B5" strokeWidth="2" strokeDasharray="6 4" />

            <path d="M580,0 L520,500" stroke="#FFFFFF" strokeWidth="24" strokeLinecap="round" />
            <path d="M580,0 L520,500" stroke="#DEC0B5" strokeWidth="2" strokeDasharray="6 4" />

            <path d="M0,360 C250,380 450,290 800,340" stroke="#FFFFFF" strokeWidth="24" strokeLinecap="round" />
            <path d="M0,360 C250,380 450,290 800,340" stroke="#DEC0B5" strokeWidth="2" strokeDasharray="6 4" />

            {/* Municipal Wards & Enclaves */}
            <rect x="50" y="160" width="140" height="160" rx="8" fill="#DFDCD3" fillOpacity="0.75" stroke="#DEC0B5" strokeWidth="1.5" />
            <text x="120" y="245" fill="#8B7268" fontFamily="'Public Sans', sans-serif" fontSize="12" fontWeight="bold" textAnchor="middle">WARD 12</text>

            <rect x="300" y="150" width="180" height="110" rx="8" fill="#DFDCD3" fillOpacity="0.75" stroke="#DEC0B5" strokeWidth="1.5" />
            <text x="390" y="210" fill="#8B7268" fontFamily="'Public Sans', sans-serif" fontSize="12" fontWeight="bold" textAnchor="middle">WARD 14 (MARKET)</text>

            <rect x="310" y="380" width="180" height="90" rx="8" fill="#DFDCD3" fillOpacity="0.75" stroke="#DEC0B5" strokeWidth="1.5" />
            <text x="400" y="430" fill="#8B7268" fontFamily="'Public Sans', sans-serif" fontSize="12" fontWeight="bold" textAnchor="middle">SECTOR 9 ENCLAVE</text>

            {/* Central Depot / MRF Facility */}
            <circle cx="400" cy="270" r="32" fill="#006B5E" fillOpacity="0.1" stroke="#006B5E" strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="400" cy="270" r="10" fill="#006B5E" stroke="#FFFFFF" strokeWidth="2" />
            <text x="400" y="295" fill="#006B5E" fontFamily="'Public Sans', sans-serif" fontSize="10" fontWeight="bold" textAnchor="middle">MRF DEPOT</text>

            {/* Dynamic Loader Route Polyline */}
            {activeLayers.loadersRoute && (
              <g>
                <path d="M400,270 L410,400 L380,180 L620,260 Z" fill="none" stroke="#D86126" strokeWidth="8" strokeOpacity="0.25" strokeLinecap="round" />
                <path d="M400,270 L410,400 L380,180 L620,260 Z" fill="none" stroke="#A03C00" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" />
              </g>
            )}

            {/* Hotspot Interactive Markers */}
            {visibleHotspots.map((spot) => {
              // Map approximate SVG coordinates
              let cx = 400;
              let cy = 250;
              if (spot.id === 'BIN-1401') { cx = 380; cy = 180; }
              if (spot.id === 'DUMP-0902') { cx = 410; cy = 405; }
              if (spot.id === 'BIN-0203') { cx = 140; cy = 200; }
              if (spot.id === 'COMM-104') { cx = 620; cy = 260; }
              if (spot.id === 'BIN-1205') { cx = 240; cy = 90; }
              if (spot.id === 'BIN-0406') { cx = 560; cy = 110; }

              const isCritical = spot.status === 'critical';
              const isWarning = spot.status === 'warning';
              const color = isCritical ? '#BA1A1A' : isWarning ? '#805200' : '#006B5E';

              return (
                <g 
                  key={spot.id} 
                  className="cursor-pointer transition-transform hover:scale-125" 
                  transform={`translate(${cx}, ${cy})`}
                  onClick={() => setSelectedHotspot(spot)}
                >
                  {isCritical && (
                    <circle cx="0" cy="0" r="16" fill={color} fillOpacity="0.25" className="animate-ping" />
                  )}
                  <circle cx="0" cy="0" r="9" fill={color} stroke="#FFFFFF" strokeWidth="2.5" />
                  <rect x="-16" y="-28" width="32" height="15" rx="4" fill="#FFFFFF" stroke="#DEC0B5" strokeWidth="1" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))" />
                  <text x="0" y="-17" fill="#212429" fontFamily="'Public Sans', sans-serif" fontSize="9" fontWeight="bold" textAnchor="middle">
                    {spot.fillPercent}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {/* Selected Hotspot Interactive Inspection Card Overlay */}
      <AnimatePresence>
        {selectedHotspot && (
          <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.96 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="absolute top-16 right-4 z-30 w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-[rgba(139,114,103,0.3)] text-xs"
          >
            <div className="flex items-start justify-between pb-2 border-b border-[rgba(139,114,103,0.2)]">
              <div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                  selectedHotspot.status === 'critical' 
                    ? 'bg-rose-100 text-rose-800' 
                    : selectedHotspot.status === 'warning'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-teal-100 text-teal-800'
                }`}>
                  {selectedHotspot.status.toUpperCase()} • {selectedHotspot.fillPercent}% FULL
                </span>
                <h4 className="font-bold text-sm text-[#212429] mt-1">{selectedHotspot.name}</h4>
              </div>
              <button 
                onClick={() => setSelectedHotspot(null)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-md cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="py-2.5 space-y-1.5 text-[#57423A]">
              <p className="text-[11px] leading-relaxed">{selectedHotspot.details}</p>
              <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                <div className="bg-gray-50 p-1.5 rounded border border-gray-100">
                  <span className="text-gray-500 block text-[9px] uppercase">Payload</span>
                  <span className="font-bold text-[#212429]">{selectedHotspot.payload}</span>
                </div>
                <div className="bg-gray-50 p-1.5 rounded border border-gray-100">
                  <span className="text-gray-500 block text-[9px] uppercase">Telemetry</span>
                  <span className="font-bold text-[#212429]">{selectedHotspot.reported}</span>
                </div>
              </div>
              {selectedHotspot.assignedTo && (
                <div className="bg-[#A03C00]/10 text-[#A03C00] font-bold p-1.5 rounded text-[11px] flex items-center gap-1.5">
                  <span>🚛</span>
                  <span>Assigned: {selectedHotspot.assignedTo}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-[rgba(139,114,103,0.15)]">
              <button 
                onClick={() => alert(`Dispatch order sent for ${selectedHotspot.name}`)}
                className="tactile-btn flex-1 py-1.5 bg-[#A03C00] text-white font-bold rounded-lg text-center cursor-pointer shadow-sm hover:bg-[#853200]"
              >
                Dispatch Loader
              </button>
              <button 
                onClick={() => setSelectedHotspot(null)}
                className="tactile-btn px-3 py-1.5 bg-gray-100 text-[#57423A] font-semibold rounded-lg hover:bg-gray-200 cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom GIS Status & Legend Bar */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md flex items-center gap-5 text-xs font-bold pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#BA1A1A] animate-ping"></span>
            <span>Critical Overflow (&gt;90%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#805200]"></span>
            <span>Approaching Cap (75-90%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#006B5E]"></span>
            <span>Cleared / Optimal</span>
          </div>
        </div>

        {/* Dynamic Telemetry Refresh indicator */}
        <div className="bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[rgba(139,114,103,0.3)] shadow-md text-[11px] font-mono font-bold text-[#8B7268] pointer-events-auto flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
          <span>Live Geo-Stream • 6 Hotspots Active</span>
        </div>
      </div>
    </div>
  );
};

export default MunicipalGisMap;
