'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Map, MapPin, Navigation, CloudSun, AlertTriangle, RefreshCw, Layers, Shield, HeartPulse, Flame, Train, Zap, Radio, CloudRain } from 'lucide-react';

interface WeatherNode {
  name: string;
  lat: number;
  lng: number;
  temp: number;
  humidity: number;
  windSpeed: number;
  code: number;
  condition: string;
  aqi?: number;
  pm25?: number;
  pm10?: number;
}

interface TrafficCorridor {
  name: string;
  path: [number, number][];
  speed: number;
  status: 'SMOOTH' | 'MODERATE' | 'HEAVY';
  color: string;
}

interface TrainLine {
  name: string;
  path: [number, number][];
  speed: number;
  status: 'ON_TIME' | 'DELAYED' | 'SUSPENDED';
  color: string;
  advisory: string;
}

interface MetroLine {
  name: string;
  path: [number, number][];
  speed: number;
  status: 'ON_TIME' | 'DELAYED' | 'SUSPENDED';
  color: string;
  advisory: string;
}

interface IncidentNode {
  id: string;
  title: string;
  severity: string;
  status: string;
  lat: number;
  lng: number;
}

interface MunicipalPOI {
  name: string;
  type: 'HOSPITAL' | 'POLICE' | 'FIRE';
  lat: number;
  lng: number;
  status: string;
  severity: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  details: string;
}

const getWeatherCondition = (code: number): string => {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Partly Cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 65 || (code >= 80 && code <= 82)) return 'Rainy';
  return 'Stormy';
};

export default function MumbaiMap() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const layersRef = useRef<{
    tileLayer?: any;
    weatherGroup?: any;
    trafficGroup?: any;
    incidentGroup?: any;
    trainGroup?: any;
    metroGroup?: any;
    poiGroup?: any;
    radarLayer?: any;
  }>({});

  const [activeTab, setActiveTab] = useState<'COMMAND' | 'WAZE'>('COMMAND');
  const [radarTimestamp, setRadarTimestamp] = useState<number | null>(null);
  const [showRadar, setShowRadar] = useState(true);

  const [weatherNodes, setWeatherNodes] = useState<WeatherNode[]>([
    { name: 'Colaba (S. Mumbai)', lat: 18.9220, lng: 72.8347, temp: 30, humidity: 75, windSpeed: 12, code: 0, condition: 'Clear', aqi: 65, pm25: 18.2, pm10: 36.4 },
    { name: 'Andheri (W. Suburbs)', lat: 19.1136, lng: 72.8697, temp: 31, humidity: 72, windSpeed: 10, code: 1, condition: 'Clear', aqi: 74, pm25: 22.8, pm10: 44.2 },
    { name: 'Borivali (N. Suburbs)', lat: 19.2307, lng: 72.8567, temp: 31, humidity: 70, windSpeed: 11, code: 2, condition: 'Cloudy', aqi: 70, pm25: 21.0, pm10: 41.5 },
    { name: 'Thane (N.E. Corridor)', lat: 19.2183, lng: 72.9781, temp: 32, humidity: 68, windSpeed: 9, code: 3, condition: 'Cloudy', aqi: 82, pm25: 26.5, pm10: 51.0 },
    { name: 'Navi Mumbai', lat: 19.0330, lng: 73.0297, temp: 31, humidity: 74, windSpeed: 13, code: 80, condition: 'Rainy', aqi: 78, pm25: 24.1, pm10: 48.0 },
  ]);

  const [trafficCorridors, setTrafficCorridors] = useState<TrafficCorridor[]>([
    {
      name: 'Western Express Highway (WEH)',
      path: [
        [19.2307, 72.8567],
        [19.2062, 72.8596],
        [19.1670, 72.8576],
        [19.1155, 72.8541],
        [19.0689, 72.8524],
        [19.0520, 72.8420]
      ],
      speed: 24,
      status: 'HEAVY',
      color: '#ef4444'
    },
    {
      name: 'Eastern Express Highway (EEH)',
      path: [
        [19.2183, 72.9781],
        [19.1868, 72.9463],
        [19.1412, 72.9150],
        [19.0883, 72.8860],
        [19.0354, 72.8710],
        [19.0165, 72.8595]
      ],
      speed: 42,
      status: 'MODERATE',
      color: '#f59e0b'
    },
    {
      name: 'Bandra-Worli Sea Link',
      path: [
        [19.0520, 72.8220],
        [19.0430, 72.8160],
        [19.0220, 72.8150],
        [19.0067, 72.8160],
        [18.9980, 72.8150]
      ],
      speed: 68,
      status: 'SMOOTH',
      color: '#10b981'
    },
    {
      name: 'SCLR (Santacruz-Chembur)',
      path: [
        [19.0772, 72.8687],
        [19.0750, 72.8900],
        [19.0680, 72.9050]
      ],
      speed: 18,
      status: 'HEAVY',
      color: '#ef4444'
    },
    {
      name: 'LBS Marg',
      path: [
        [19.1912, 72.9430],
        [19.1550, 72.9200],
        [19.1120, 72.9020],
        [19.0720, 72.8820]
      ],
      speed: 28,
      status: 'MODERATE',
      color: '#f59e0b'
    }
  ]);

  const [trainLines, setTrainLines] = useState<TrainLine[]>([
    {
      name: 'Western Line',
      path: [
        [18.9320, 72.8277], // Churchgate
        [18.9696, 72.8194], // Mumbai Central
        [19.0178, 72.8428], // Dadar
        [19.0596, 72.8295], // Bandra
        [19.1190, 72.8470], // Andheri
        [19.2307, 72.8567], // Borivali
      ],
      speed: 52,
      status: 'ON_TIME',
      color: '#fbbf24',
      advisory: 'Trains running normally. Uptime at 99.8%.'
    },
    {
      name: 'Central Line',
      path: [
        [18.9400, 72.8350], // CSMT
        [18.9750, 72.8350], // Byculla
        [19.0178, 72.8428], // Dadar
        [19.0680, 72.8900], // Kurla
        [19.0860, 72.9080], // Ghatkopar
        [19.1720, 72.9560], // Mulund
        [19.2183, 72.9781], // Thane
      ],
      speed: 38,
      status: 'DELAYED',
      color: '#f87171',
      advisory: 'Overhead wire issue at Kurla. Expect 5-10 min delay.'
    },
    {
      name: 'Harbour Line',
      path: [
        [18.9400, 72.8350], // CSMT
        [18.9600, 72.8400], // Sandhurst Road
        [19.0150, 72.8550], // Vadala Road
        [19.0680, 72.8900], // Kurla
        [19.0600, 72.8900], // Chembur
        [19.0330, 73.0297], // Vashi
      ],
      speed: 0,
      status: 'SUSPENDED',
      color: '#22d3ee',
      advisory: 'Signal failure at Vadala Road. Service suspended.'
    }
  ]);

  const [metroLines, setMetroLines] = useState<MetroLine[]>([
    {
      name: 'Metro Line 1 (Blue)',
      path: [
        [19.1314, 72.8162], // Versova
        [19.1250, 72.8300],
        [19.1190, 72.8470], // Andheri
        [19.1157, 72.8564], // WEH Station
        [19.1100, 72.8750],
        [19.0860, 72.9080]  // Ghatkopar
      ],
      speed: 38,
      status: 'ON_TIME',
      color: '#60a5fa',
      advisory: 'Normal operations. Frequency: 4 min headway.'
    },
    {
      name: 'Metro Line 2A (Yellow)',
      path: [
        [19.2500, 72.8500], // Dahisar E
        [19.2150, 72.8420],
        [19.1750, 72.8370],
        [19.1200, 72.8280]  // Andheri W
      ],
      speed: 42,
      status: 'ON_TIME',
      color: '#fef08a',
      advisory: 'Normal operations. Smooth flow.'
    },
    {
      name: 'Metro Line 7 (Red)',
      path: [
        [19.2550, 72.8600], // Dahisar W
        [19.2050, 72.8630],
        [19.1550, 72.8610],
        [19.1150, 72.8580]  // Gundavali
      ],
      speed: 35,
      status: 'DELAYED',
      color: '#f87171',
      advisory: 'Minor delay at Gundavali due to high boarding volume.'
    }
  ]);

  const [municipalPOIs, setMunicipalPOIs] = useState<MunicipalPOI[]>([
    {
      name: 'KEM Hospital (Parel)',
      type: 'HOSPITAL',
      lat: 19.0025,
      lng: 72.8420,
      status: 'Critical Bed Shortage',
      severity: 'CRITICAL',
      details: 'ER capacity at 96%. Beds available: 4 / 120.'
    },
    {
      name: 'Lilavati Hospital (Bandra)',
      type: 'HOSPITAL',
      lat: 19.0514,
      lng: 72.8288,
      status: 'Normal Operations',
      severity: 'HEALTHY',
      details: 'Readiness level high. Beds available: 58 / 150.'
    },
    {
      name: 'Mumbai Police HQ (Fort)',
      type: 'POLICE',
      lat: 18.9430,
      lng: 72.8335,
      status: 'Active Dispatch',
      severity: 'HEALTHY',
      details: '32 Patrol teams dispatched. Emergency response delay <4 min.'
    },
    {
      name: 'Andheri Fire Station',
      type: 'FIRE',
      lat: 19.1190,
      lng: 72.8470,
      status: 'Standby Alert',
      severity: 'WARNING',
      details: 'Water tanker refilling. 6 / 8 response engines ready.'
    }
  ]);

  const [incidents, setIncidents] = useState<IncidentNode[]>([]);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [showTraffic, setShowTraffic] = useState(true);
  const [showWeather, setShowWeather] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [showTrains, setShowTrains] = useState(true);
  const [showMetro, setShowMetro] = useState(true);
  const [showPOIs, setShowPOIs] = useState(true);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  // Load Leaflet CDN script and style
  useEffect(() => {
    let isMounted = true;
    
    const initLeaflet = async () => {
      try {
        if ((window as any).L) {
          if (isMounted) setLeafletLoaded(true);
          return;
        }

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
        link.crossOrigin = '';
        document.head.appendChild(link);

        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
        script.crossOrigin = '';
        script.onload = () => {
          if (isMounted) setLeafletLoaded(true);
        };
        document.head.appendChild(script);
      } catch (err) {
        console.error('Failed to load Leaflet library:', err);
      }
    };

    initLeaflet();

    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch RainViewer radar timestamp
  useEffect(() => {
    const fetchRadar = async () => {
      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!res.ok) return;
        const data = await res.json();
        if (data.radar && data.radar.past && data.radar.past.length > 0) {
          setRadarTimestamp(data.radar.past[data.radar.past.length - 1].time);
        }
      } catch (e) {
        console.error('Failed to fetch RainViewer radar timestamp:', e);
      }
    };
    fetchRadar();
  }, []);

  // Fetch Live Weather & Air Quality
  const fetchWeatherAndAQI = async () => {
    setLoadingWeather(true);
    try {
      const coords = weatherNodes.map(node => ({ lat: node.lat, lng: node.lng }));
      const lats = coords.map(c => c.lat).join(',');
      const lngs = coords.map(c => c.lng).join(',');
      
      const [weatherRes, aqiRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lngs}&current=us_aqi,pm2_5,pm10`)
      ]);
      
      if (!weatherRes.ok || !aqiRes.ok) throw new Error('API fetch failed');
      
      const weatherData = await weatherRes.json();
      const aqiData = await aqiRes.json();
      
      const weatherForecasts = Array.isArray(weatherData) ? weatherData : [weatherData];
      const aqiForecasts = Array.isArray(aqiData) ? aqiData : [aqiData];
      
      setWeatherNodes(prev =>
        prev.map((node, index) => {
          const wForecast = weatherForecasts[index];
          const aForecast = aqiForecasts[index];
          if (!wForecast || !wForecast.current || !aForecast || !aForecast.current) return node;
          
          return {
            ...node,
            temp: wForecast.current.temperature_2m,
            humidity: wForecast.current.relative_humidity_2m,
            windSpeed: wForecast.current.wind_speed_10m,
            code: wForecast.current.weather_code,
            condition: getWeatherCondition(wForecast.current.weather_code),
            aqi: aForecast.current.us_aqi,
            pm25: aForecast.current.pm2_5,
            pm10: aForecast.current.pm10,
          };
        })
      );
    } catch (error) {
      console.error('Failed to sync weather/aqi nodes:', error);
    } finally {
      setLoadingWeather(false);
    }
  };

  // Fetch Live Incidents
  const fetchIncidents = async () => {
    try {
      const res = await fetch('/api/incidents');
      if (!res.ok) return;
      const data = await res.json();
      const active = data.filter((inc: any) => inc.status !== 'RESOLVED');
      
      const mapped = active.map((inc: any, i: number) => {
        let lat = 19.0596;
        let lng = 72.8295;
        
        const text = (inc.title + ' ' + inc.description).toLowerCase();
        if (text.includes('utility') || text.includes('water') || text.includes('power')) {
          lat = 19.0380;
          lng = 72.8538;
        } else if (text.includes('traffic') || text.includes('road') || text.includes('transit')) {
          lat = 19.0680 + (i * 0.01);
          lng = 72.8900 - (i * 0.005);
        } else if (text.includes('fire') || text.includes('hazard') || text.includes('emergency')) {
          lat = 18.9750 + (i * 0.01);
          lng = 72.8350 + (i * 0.008);
        } else if (text.includes('air') || text.includes('environment') || text.includes('pollution')) {
          lat = 19.0600 - (i * 0.005);
          lng = 72.8900 + (i * 0.01);
        } else {
          lat = 19.0596 + (Math.sin(i) * 0.03);
          lng = 72.8295 + (Math.cos(i) * 0.03);
        }
        
        return {
          id: inc.id,
          title: inc.title,
          severity: inc.severity,
          status: inc.status,
          lat,
          lng
        };
      });
      setIncidents(mapped);
    } catch (e) {
      console.error('Failed to map incidents:', e);
    }
  };

  // Setup loop
  useEffect(() => {
    fetchWeatherAndAQI();
    fetchIncidents();
    
    const trafficInterval = setInterval(() => {
      setTrafficCorridors(prev =>
        prev.map(c => {
          let delta = Math.floor(Math.random() * 9) - 4;
          let newSpeed = Math.max(10, Math.min(80, c.speed + delta));
          let status: 'SMOOTH' | 'MODERATE' | 'HEAVY' = 'MODERATE';
          let color = '#f59e0b';
          if (newSpeed < 25) {
            status = 'HEAVY';
            color = '#ef4444';
          } else if (newSpeed > 45) {
            status = 'SMOOTH';
            color = '#10b981';
          }
          return { ...c, speed: newSpeed, status, color };
        })
      );

      setTrainLines(prev =>
        prev.map(t => {
          if (t.status === 'SUSPENDED') return t;
          let delta = Math.floor(Math.random() * 7) - 3;
          return { ...t, speed: Math.max(30, Math.min(75, t.speed + delta)) };
        })
      );

      setMetroLines(prev =>
        prev.map(m => {
          let delta = Math.floor(Math.random() * 5) - 2;
          return { ...m, speed: Math.max(25, Math.min(60, m.speed + delta)) };
        })
      );
    }, 12000);

    return () => clearInterval(trafficInterval);
  }, []);

  // Leaflet initialization
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;
    
    const L = (window as any).L;
    
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        center: [19.0760, 72.8777],
        zoom: 11,
        zoomControl: false,
        attributionControl: false
      });

      layersRef.current.tileLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19
      }).addTo(mapRef.current);

      L.control.zoom({
        position: 'bottomright'
      }).addTo(mapRef.current);

      layersRef.current.weatherGroup = L.layerGroup().addTo(mapRef.current);
      layersRef.current.trafficGroup = L.layerGroup().addTo(mapRef.current);
      layersRef.current.incidentGroup = L.layerGroup().addTo(mapRef.current);
      layersRef.current.trainGroup = L.layerGroup().addTo(mapRef.current);
      layersRef.current.metroGroup = L.layerGroup().addTo(mapRef.current);
      layersRef.current.poiGroup = L.layerGroup().addTo(mapRef.current);
    }
  }, [leafletLoaded]);

  // RainViewer Radar Overlay
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    
    if (layersRef.current.radarLayer) {
      mapRef.current.removeLayer(layersRef.current.radarLayer);
      delete layersRef.current.radarLayer;
    }
    
    if (showRadar && radarTimestamp) {
      const radarLayer = L.tileLayer(`https://tilecache.rainviewer.com/v2/radar/${radarTimestamp}/256/{z}/{x}/{y}/2/1_1.png`, {
        opacity: 0.55,
        zIndex: 100,
        maxZoom: 19
      });
      layersRef.current.radarLayer = radarLayer;
      radarLayer.addTo(mapRef.current);
    }
  }, [leafletLoaded, radarTimestamp, showRadar]);

  // Update Weather & AQI Markers
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    const group = layersRef.current.weatherGroup;
    if (!group) return;
    
    group.clearLayers();
    
    if (showWeather) {
      weatherNodes.forEach(node => {
        const isCritical = node.aqi && node.aqi > 100;
        const statusColorClass = isCritical ? 'bg-amber-400' : 'bg-emerald-400';
        const shadowClass = isCritical ? 'shadow-amber-500/20' : 'shadow-emerald-500/20';

        const icon = L.divIcon({
          className: 'custom-weather-icon',
          html: `<div class="flex items-center justify-between bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-100 rounded-lg px-2 py-0.5 gap-1.5 text-[9px] font-bold shadow-lg ${shadowClass} transition-all cursor-pointer">
                   <span class="w-1.5 h-1.5 rounded-full ${statusColorClass} animate-pulse"></span>
                   <span>${node.name.split(' ')[0]}: ${Math.round(node.temp)}°C</span>
                 </div>`,
          iconSize: [110, 20],
          iconAnchor: [55, 10]
        });

        const popupHtml = `
          <div class="p-3 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl space-y-1.5 text-[11px] font-sans min-w-[170px]">
            <div class="font-bold border-b border-slate-800 pb-1 text-slate-100 text-xs">${node.name}</div>
            <div class="flex items-center justify-between">
              <span class="text-slate-500 font-semibold">Temp/Wind:</span>
              <span class="font-bold">${node.temp}°C / ${node.windSpeed} km/h</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-slate-500 font-semibold">Humidity:</span>
              <span class="font-bold">${node.humidity}%</span>
            </div>
            <div class="flex items-center justify-between pt-1 border-t border-slate-900 mt-1">
              <span class="text-slate-500 font-bold uppercase text-[9px]">Live AQI Index:</span>
              <span class="font-bold px-1.5 py-0.5 rounded text-[10px] ${node.aqi && node.aqi > 100 ? 'bg-amber-950/40 text-amber-400 border border-amber-500/20' : 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/20'}">${node.aqi ?? 'N/A'}</span>
            </div>
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>PM2.5: ${node.pm25} µg/m³</span>
              <span>PM10: ${node.pm10} µg/m³</span>
            </div>
          </div>
        `;

        L.marker([node.lat, node.lng], { icon })
          .bindPopup(popupHtml, { closeButton: false, className: 'custom-leaflet-popup' })
          .addTo(group);
      });
    }
  }, [leafletLoaded, weatherNodes, showWeather]);

  // Update Traffic Overlay
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    const group = layersRef.current.trafficGroup;
    if (!group) return;
    
    group.clearLayers();
    
    if (showTraffic) {
      trafficCorridors.forEach(corridor => {
        const polyline = L.polyline(corridor.path, {
          color: corridor.color,
          weight: 4,
          opacity: 0.85,
        }).addTo(group);
        
        L.polyline(corridor.path, {
          color: corridor.color,
          weight: 10,
          opacity: 0.2,
        }).addTo(group);

        const tooltipText = `
          <div class="px-2.5 py-1.5 bg-slate-950 text-slate-100 border border-slate-800 rounded-lg text-[10px] font-bold shadow-md">
            <span class="block border-b border-slate-800 pb-0.5 text-slate-300 font-bold mb-1 uppercase tracking-wider text-[9px]">${corridor.name}</span>
            <span class="flex items-center gap-1.5 mt-0.5">
              <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${corridor.color}"></span>
              Status: <span class="font-extrabold" style="color: ${corridor.color}">${corridor.status}</span>
            </span>
            <span class="block text-slate-400 font-semibold mt-0.5">Avg Speed: <span class="font-mono text-slate-100">${corridor.speed} km/h</span></span>
          </div>
        `;

        polyline.bindTooltip(tooltipText, { sticky: true, className: 'custom-leaflet-tooltip' });
      });
    }
  }, [leafletLoaded, trafficCorridors, showTraffic]);

  // Update Rail Lines Overlay
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    const group = layersRef.current.trainGroup;
    if (!group) return;
    
    group.clearLayers();
    
    if (showTrains) {
      trainLines.forEach(line => {
        const polyline = L.polyline(line.path, {
          color: line.color,
          weight: 3.5,
          dashArray: '4, 8',
          opacity: 0.8,
        }).addTo(group);

        const tooltipText = `
          <div class="px-2.5 py-1.5 bg-slate-950 text-slate-100 border border-slate-800 rounded-lg text-[10px] font-bold shadow-md">
            <span class="block border-b border-slate-800 pb-0.5 text-slate-300 font-bold mb-1 uppercase tracking-wider text-[9px]">${line.name} Commuter</span>
            <span class="block mt-0.5 font-bold" style="color: ${line.color}">Status: ${line.status}</span>
            <span class="block text-slate-500 font-semibold text-[8px] mt-0.5">${line.advisory}</span>
          </div>
        `;

        polyline.bindTooltip(tooltipText, { sticky: true });
        polyline.bindPopup(tooltipText, { className: 'custom-leaflet-popup' });
      });
    }
  }, [leafletLoaded, trainLines, showTrains]);

  // Update Metro Lines Overlay
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    const group = layersRef.current.metroGroup;
    if (!group) return;
    
    group.clearLayers();
    
    if (showMetro) {
      metroLines.forEach(line => {
        const polyline = L.polyline(line.path, {
          color: line.color,
          weight: 3.5,
          opacity: 0.95,
        }).addTo(group);
        
        L.polyline(line.path, {
          color: line.color,
          weight: 9,
          opacity: 0.2,
        }).addTo(group);

        const tooltipText = `
          <div class="px-2.5 py-1.5 bg-slate-950 text-slate-100 border border-slate-800 rounded-lg text-[10px] font-bold shadow-md">
            <span class="block border-b border-slate-800 pb-0.5 text-slate-300 font-bold mb-1 uppercase tracking-wider text-[9px]">${line.name} Grid</span>
            <span class="block mt-0.5 font-bold" style="color: ${line.color}">Status: ${line.status}</span>
            <span class="block text-slate-500 font-semibold text-[8px] mt-0.5">${line.advisory}</span>
          </div>
        `;

        polyline.bindTooltip(tooltipText, { sticky: true });
        polyline.bindPopup(tooltipText, { className: 'custom-leaflet-popup' });
      });
    }
  }, [leafletLoaded, metroLines, showMetro]);

  // Update Emergency POIs
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    const group = layersRef.current.poiGroup;
    if (!group) return;
    
    group.clearLayers();
    
    if (showPOIs) {
      municipalPOIs.forEach(poi => {
        let borderClass = 'border-blue-500/50';
        let textClass = 'text-blue-400';
        let bgClass = 'bg-blue-950/20';
        let iconHtml = 'H';
        
        if (poi.type === 'HOSPITAL') {
          borderClass = poi.severity === 'CRITICAL' ? 'border-rose-500/60 shadow-rose-500/10' : 'border-teal-500/50 shadow-teal-500/10';
          textClass = poi.severity === 'CRITICAL' ? 'text-rose-400' : 'text-teal-400';
          bgClass = poi.severity === 'CRITICAL' ? 'bg-rose-950/25' : 'bg-teal-950/20';
          iconHtml = '✚';
        } else if (poi.type === 'POLICE') {
          borderClass = 'border-indigo-500/50';
          textClass = 'text-indigo-400';
          bgClass = 'bg-indigo-950/20';
          iconHtml = '🛡';
        } else if (poi.type === 'FIRE') {
          borderClass = poi.severity === 'WARNING' ? 'border-amber-500/50 shadow-amber-500/10' : 'border-emerald-500/50';
          textClass = poi.severity === 'WARNING' ? 'text-amber-400' : 'text-emerald-400';
          bgClass = poi.severity === 'WARNING' ? 'bg-amber-950/20' : 'bg-emerald-950/20';
          iconHtml = '🔥';
        }

        const icon = L.divIcon({
          className: 'custom-poi-icon',
          html: `<div class="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 border ${borderClass} ${textClass} ${bgClass} text-[10px] font-bold shadow-md cursor-pointer">
                   <span>${iconHtml}</span>
                 </div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10]
        });

        const popupHtml = `
          <div class="p-3 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl space-y-1 text-xs font-sans min-w-[180px]">
            <div class="font-bold border-b border-slate-800 pb-1 text-slate-100 flex items-center gap-1.5 uppercase text-[10px]">
              <span>${poi.type === 'HOSPITAL' ? '✚ Hospital Station' : poi.type === 'POLICE' ? '🛡 Police Dispatch' : '🔥 Fire Dispatch'}</span>
            </div>
            <div class="font-bold text-slate-200 text-xs mt-1">${poi.name}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">${poi.details}</div>
            <div class="flex items-center justify-between text-[9px] pt-1.5 border-t border-slate-900 mt-1">
              <span class="text-slate-500 font-bold uppercase">Operations:</span>
              <span class="font-extrabold uppercase px-1 py-0.5 rounded text-[8px]" style="color: ${poi.severity === 'CRITICAL' ? '#f43f5e' : poi.severity === 'WARNING' ? '#f59e0b' : '#10b981'}">${poi.status}</span>
            </div>
          </div>
        `;

        L.marker([poi.lat, poi.lng], { icon })
          .bindPopup(popupHtml, { closeButton: false, className: 'custom-leaflet-popup' })
          .addTo(group);
      });
    }
  }, [leafletLoaded, municipalPOIs, showPOIs]);

  // Update Incidents Overlay
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current) return;
    const L = (window as any).L;
    const group = layersRef.current.incidentGroup;
    if (!group) return;
    
    group.clearLayers();
    
    if (showIncidents) {
      incidents.forEach(inc => {
        const severityColor = inc.severity === 'CRITICAL' ? 'bg-rose-500' :
                             inc.severity === 'HIGH' ? 'bg-amber-500' : 'bg-blue-500';
        const severityPingColor = inc.severity === 'CRITICAL' ? 'bg-rose-400' :
                                 inc.severity === 'HIGH' ? 'bg-amber-400' : 'bg-blue-400';

        const icon = L.divIcon({
          className: 'custom-incident-icon',
          html: `<div class="relative flex h-6 w-6 items-center justify-center cursor-pointer">
                   <span class="animate-ping absolute inline-flex h-full w-full rounded-full ${severityPingColor} opacity-75"></span>
                   <div class="relative inline-flex rounded-full h-4.5 w-4.5 ${severityColor} border border-slate-900 flex items-center justify-center shadow-lg">
                     <span class="text-[9px] font-extrabold text-white">!</span>
                   </div>
                 </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const popupHtml = `
          <div class="p-3 bg-slate-950 text-slate-200 border border-slate-800 rounded-xl space-y-1 text-xs font-sans min-w-[180px]">
            <div class="flex items-center gap-1 border-b border-slate-800 pb-1 text-slate-100 text-[10px] font-bold uppercase">
              <span class="w-1.5 h-1.5 rounded-full ${severityColor}"></span>
              <span>Incident Command</span>
            </div>
            <p class="font-semibold text-slate-300 leading-tight mt-1">${inc.title}</p>
            <div class="flex items-center justify-between text-[9px] pt-1">
              <span class="text-slate-500 font-bold uppercase">Severity:</span>
              <span class="font-extrabold uppercase" style="color: ${inc.severity === 'CRITICAL' ? '#f43f5e' : inc.severity === 'HIGH' ? '#f59e0b' : '#3b82f6'}">${inc.severity}</span>
            </div>
          </div>
        `;

        L.marker([inc.lat, inc.lng], { icon })
          .bindPopup(popupHtml, { closeButton: false, className: 'custom-leaflet-popup' })
          .addTo(group);
      });
    }
  }, [leafletLoaded, incidents, showIncidents]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Map Window (2/3 width on large screens) */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl flex flex-col h-[520px]">
        {/* Map Header Controls */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-4">
            {/* Tab Selector */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 shrink-0">
              <button
                onClick={() => setActiveTab('COMMAND')}
                className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer ${
                  activeTab === 'COMMAND'
                    ? 'bg-slate-950 text-emerald-400 shadow shadow-emerald-500/10'
                    : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                Command Map
              </button>
              <button
                onClick={() => setActiveTab('WAZE')}
                className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded transition-all cursor-pointer ${
                  activeTab === 'WAZE'
                    ? 'bg-slate-950 text-emerald-400 shadow shadow-emerald-500/10'
                    : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                Live Waze Traffic
              </button>
            </div>
          </div>

          {activeTab === 'COMMAND' && (
            <div className="flex items-center gap-2 flex-wrap">
              {/* Traffic Toggle */}
              <button
                onClick={() => setShowTraffic(!showTraffic)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showTraffic ? 'bg-amber-950/20 border-amber-500/30 text-amber-400' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <Navigation className="h-2.5 w-2.5 rotate-45" />
                Traffic
              </button>

              {/* Commuter Rails Toggle */}
              <button
                onClick={() => setShowTrains(!showTrains)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showTrains ? 'bg-yellow-950/20 border-yellow-500/30 text-yellow-400' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <Train className="h-2.5 w-2.5" />
                Rails
              </button>

              {/* Metro Toggle */}
              <button
                onClick={() => setShowMetro(!showMetro)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showMetro ? 'bg-blue-950/20 border-blue-500/30 text-blue-400' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <Zap className="h-2.5 w-2.5" />
                Metro
              </button>

              {/* Weather Radar Toggle */}
              <button
                onClick={() => setShowRadar(!showRadar)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showRadar ? 'bg-indigo-950/20 border-indigo-500/30 text-indigo-400 animate-pulse' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
                title="Live Weather Precipitation Radar"
              >
                <CloudRain className="h-2.5 w-2.5" />
                Radar
              </button>

              {/* Climate Toggle */}
              <button
                onClick={() => setShowWeather(!showWeather)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showWeather ? 'bg-teal-950/20 border-teal-500/30 text-teal-400' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <CloudSun className="h-2.5 w-2.5" />
                Climate
              </button>

              {/* Dispatch Toggle */}
              <button
                onClick={() => setShowPOIs(!showPOIs)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showPOIs ? 'bg-blue-950/20 border-blue-500/30 text-blue-400' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <Shield className="h-2.5 w-2.5" />
                Dispatch
              </button>

              {/* Incidents Toggle */}
              <button
                onClick={() => setShowIncidents(!showIncidents)}
                className={`flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded border transition-all cursor-pointer ${
                  showIncidents ? 'bg-rose-950/20 border-rose-500/30 text-rose-400' : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <AlertTriangle className="h-2.5 w-2.5" />
                Alerts
              </button>

              {/* Refresh */}
              <button
                onClick={() => {
                  fetchWeatherAndAQI();
                  fetchIncidents();
                }}
                disabled={loadingWeather}
                className="p-1 text-slate-400 hover:text-emerald-400 hover:bg-slate-950 rounded transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${loadingWeather ? 'animate-spin' : ''}`} />
              </button>
            </div>
          )}
        </div>

        {/* Map Canvas / Waze Iframe Container */}
        <div className="relative flex-1 bg-slate-950">
          {activeTab === 'COMMAND' ? (
            <>
              {!leafletLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950 z-10">
                  <Layers className="h-8 w-8 text-slate-600 animate-pulse" />
                  <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest animate-pulse">
                    Initializing Spatial Telemetry...
                  </span>
                </div>
              )}
              <div ref={mapContainerRef} className="w-full h-full" />
            </>
          ) : (
            <iframe
              src="https://embed.waze.com/iframe?zoom=12&lat=19.0760&lon=72.8777"
              width="100%"
              height="100%"
              className="border-none w-full h-full bg-slate-950"
              allowFullScreen
            />
          )}
        </div>
      </div>

      {/* Transit Operations Sidebar (1/3 width) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl flex flex-col h-[520px] justify-between">
        <div className="space-y-4 flex-1 overflow-y-auto pr-1">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Train className="h-4.5 w-4.5 text-emerald-400" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Mumbai Transit Advisory
              </h3>
              <span className="text-[9px] text-slate-500 block font-semibold">
                Rail & Metro network status tracking
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Local Train Group */}
            <div className="space-y-2.5">
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider pl-0.5 flex items-center gap-1">
                <span className="w-1 h-1.5 bg-teal-500 rounded-full"></span>
                Local Commuter Rail
              </div>
              {trainLines.map((line, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/40 border border-slate-800 rounded-xl p-3 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 bottom-0 w-[2.5px]" style={{ backgroundColor: line.color }} />
                  <div className="flex items-center justify-between pl-1">
                    <span className="font-bold text-[11px] text-slate-200">{line.name}</span>
                    <span
                      className={`text-[7px] font-extrabold uppercase px-1 py-0.2 rounded border ${
                        line.status === 'ON_TIME'
                          ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20'
                          : line.status === 'DELAYED'
                          ? 'bg-amber-950/20 text-amber-400 border-amber-500/20'
                          : 'bg-rose-950/20 text-rose-400 border-rose-500/20'
                      }`}
                    >
                      {line.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pl-1 text-[9px] text-slate-400 mt-1">
                    <span>Speed: <span className="font-mono text-slate-200">{line.speed} km/h</span></span>
                    <span className="text-[8px] truncate max-w-[140px] text-slate-500 font-medium font-sans">{line.advisory}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Metro Group */}
            <div className="space-y-2.5 pt-1">
              <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider pl-0.5 flex items-center gap-1">
                <span className="w-1 h-1.5 bg-blue-500 rounded-full"></span>
                Rapid Metro Lines
              </div>
              {metroLines.map((line, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950/40 border border-slate-800 rounded-xl p-3 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 bottom-0 w-[2.5px]" style={{ backgroundColor: line.color }} />
                  <div className="flex items-center justify-between pl-1">
                    <span className="font-bold text-[11px] text-slate-200">{line.name}</span>
                    <span
                      className={`text-[7px] font-extrabold uppercase px-1 py-0.2 rounded border ${
                        line.status === 'ON_TIME'
                          ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20'
                          : line.status === 'DELAYED'
                          ? 'bg-amber-950/20 text-amber-400 border-amber-500/20'
                          : 'bg-rose-950/20 text-rose-400 border-rose-500/20'
                      }`}
                    >
                      {line.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pl-1 text-[9px] text-slate-400 mt-1">
                    <span>Speed: <span className="font-mono text-slate-200">{line.speed} km/h</span></span>
                    <span className="text-[8px] truncate max-w-[140px] text-slate-500 font-medium font-sans">{line.advisory}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* POI Legend / Emergency Dispatch Quick Desk */}
        <div className="border-t border-slate-800/60 pt-3 mt-3 space-y-2">
          <div className="font-bold text-[9px] text-slate-400 uppercase tracking-wider">Emergency POIs</div>
          <div className="grid grid-cols-3 gap-2 text-[8px] font-semibold text-slate-400">
            <div className="flex items-center gap-1 bg-slate-950/30 border border-slate-800/80 px-1.5 py-1 rounded">
              <HeartPulse className="h-2.5 w-2.5 text-teal-400" />
              <span>Hospitals</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-950/30 border border-slate-800/80 px-1.5 py-1 rounded">
              <Shield className="h-2.5 w-2.5 text-indigo-400" />
              <span>Police HQ</span>
            </div>
            <div className="flex items-center gap-1 bg-slate-950/30 border border-slate-800/80 px-1.5 py-1 rounded">
              <Flame className="h-2.5 w-2.5 text-amber-400" />
              <span>Fire Stn</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
