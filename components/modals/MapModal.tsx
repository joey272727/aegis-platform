'use client';
// components/modals/MapModal.tsx
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, MapPin } from 'lucide-react';
import { Alert } from '@/types';
import { AlertBadge } from '@/components/ui/AlertBadge';

interface Props {
  alert: Alert;
  onClose: () => void;
}

export function MapModal({ alert, onClose }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    // Dynamically import leaflet to avoid SSR issues
    import('leaflet').then((L) => {
      if (!mapRef.current || mapInstanceRef.current) return;

      // Fix default icon paths
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(mapRef.current).setView([alert.latitude, alert.longitude], 15);
      mapInstanceRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(map);

      // Custom alert marker
      const alertIcon = L.divIcon({
        html: `<div style="
          width: 36px; height: 36px; background: #ef4444; border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg); border: 3px solid white; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex; align-items: center; justify-content: center;
        "></div>`,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        className: '',
      });

      L.marker([alert.latitude, alert.longitude], { icon: alertIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: system-ui; padding: 4px;">
            <div style="font-weight: 700; color: #1e293b;">${alert.nodeName}</div>
            <div style="font-size: 11px; color: #ef4444; font-weight: 600; margin-top: 2px;">${alert.alertType}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">${alert.place}</div>
            <div style="font-size: 10px; color: #94a3b8; font-family: monospace; margin-top: 2px;">
              ${alert.latitude.toFixed(6)}, ${alert.longitude.toFixed(6)}
            </div>
          </div>
        `, { maxWidth: 200 })
        .openPopup();

      // Accuracy circle
      L.circle([alert.latitude, alert.longitude], {
        radius: 50,
        color: '#ef4444',
        fillColor: '#ef4444',
        fillOpacity: 0.08,
        weight: 1.5,
      }).addTo(map);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [alert]);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">{alert.nodeName}</span>
                <AlertBadge type={alert.alertType} />
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{alert.place}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Map */}
        <div className="relative">
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <div ref={mapRef} className="w-full h-80 z-0" />
        </div>

        {/* Footer info */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xs text-slate-400">Latitude</div>
              <div className="font-mono text-sm font-semibold text-slate-900">{alert.latitude.toFixed(6)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Longitude</div>
              <div className="font-mono text-sm font-semibold text-slate-900">{alert.longitude.toFixed(6)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Crowd Assist</div>
              <div className="text-sm font-semibold text-slate-900 capitalize">{alert.crowdAssistStatus}</div>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <a
              href={`https://www.google.com/maps?q=${alert.latitude},${alert.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 aegis-btn-primary justify-center text-sm"
            >
              Open in Google Maps
            </a>
            <button onClick={onClose} className="flex-1 aegis-btn-secondary justify-center text-sm">
              Close
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
