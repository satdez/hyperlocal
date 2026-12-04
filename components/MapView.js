'use client';
import { useEffect, useRef } from 'react';
import { CENTER } from '../lib/data';

// Google Maps if NEXT_PUBLIC_GOOGLE_MAPS_KEY is set; otherwise free OpenStreetMap tiles (Leaflet), darkened in CSS.
const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

const DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#121212' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b6b6b' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#121212' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#262626' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0b0b0b' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];

const load = (src, css) =>
  new Promise((res) => {
    if (css && !document.querySelector(`link[href="${css}"]`)) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = css; document.head.appendChild(l);
    }
    const ex = document.querySelector(`script[src="${src}"]`);
    if (ex) return ex.dataset.ok ? res() : ex.addEventListener('load', res);
    const s = document.createElement('script'); s.src = src;
    s.onload = () => { s.dataset.ok = 1; res(); };
    document.head.appendChild(s);
  });

// outlets within ~2.5 km of the area centre decide the initial view (far ones stay reachable by panning)
const near = (c) => Math.hypot(c.lat - CENTER.lat, c.lng - CENTER.lng) < 0.022;

const pinHtml = (c, i, compact) => {
  const full = c.slots[0] >= c.slots[1];
  return `<div class="mpin ${full ? 'full' : ''} ${compact ? 'compact' : ''}" style="animation-delay:${i * 70}ms"><i class="plogo ${c.logoFill ? 'fill' : ''}" style="${c.logoBg ? `background:${c.logoBg}` : ''}"><img src="${c.logo}" alt=""/></i>${compact ? '' : `<span>${full ? 'Full' : c.story}</span>`}</div>`;
};

// pad = [top, right, bottom, left] px kept free of pins (e.g. under overlays)
export default function MapView({ campaigns, onPick, interactive = true, pad = [40, 40, 40, 40] }) {
  const el = useRef(null);
  useEffect(() => {
    let map, cancelled = false;
    const pts = campaigns.filter(near);
    if (KEY) {
      load(`https://maps.googleapis.com/maps/api/js?key=${KEY}`).then(() => {
        // the script can land after this screen is gone (slow phone networks, quick taps): bail out quietly
        if (cancelled || !el.current?.isConnected || el.current._leaflet_id) return;
        map = new window.google.maps.Map(el.current, { center: CENTER, zoom: 15, disableDefaultUI: true, styles: DARK_STYLE, gestureHandling: interactive ? 'greedy' : 'none' });
        campaigns.forEach((c) => {
          const m = new window.google.maps.Marker({ position: c, map, title: c.name });
          m.addListener('click', () => onPick(c));
        });
        if (interactive && pts.length > 1) {
          const b = new window.google.maps.LatLngBounds(); pts.forEach((c) => b.extend(c));
          map.fitBounds(b, { top: pad[0], right: pad[1], bottom: pad[2], left: pad[3] });
        }
      });
    } else {
      load('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css').then(() => {
        // the script can land after this screen is gone (slow phone networks, quick taps): bail out quietly
        if (cancelled || !el.current?.isConnected || el.current._leaflet_id) return;
        const L = window.L;
        map = L.map(el.current, {
          zoomControl: false, attributionControl: false, dragging: interactive, scrollWheelZoom: interactive,
          doubleClickZoom: interactive, touchZoom: interactive, keyboard: false, zoomSnap: 0.25,
        }).setView([CENTER.lat, CENTER.lng], 15, { animate: false });
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
        L.control.attribution({ prefix: false, position: interactive ? 'topright' : 'bottomright' }).addAttribution('© OpenStreetMap').addTo(map);
        L.marker([CENTER.lat, CENTER.lng], { icon: L.divIcon({ className: '', html: '<div class="mme"></div>', iconSize: null }) }).addTo(map);
        campaigns.forEach((c, i) => {
          L.marker([c.lat, c.lng], { icon: L.divIcon({ className: '', html: pinHtml(c, i, !interactive), iconSize: null }) })
            .addTo(map).on('click', () => onPick(c));
        });
        if (interactive && pts.length > 1) map.fitBounds(pts.map((c) => [c.lat, c.lng]), { paddingTopLeft: [pad[3], pad[0]], paddingBottomRight: [pad[1], pad[2]], maxZoom: 16, animate: false });
      });
    }
    return () => { cancelled = true; if (map?.remove) map.remove(); };
  }, []);
  return <div ref={el} className="map" />;
}
