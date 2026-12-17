'use client';
import { useEffect, useRef } from 'react';
import { CATS, CENTER } from '../lib/data';
const ICON = Object.fromEntries(CATS.map((t) => [t.id, t.icon]));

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

// Base map. Vivid draws OpenFreeMap's vector styles (no key) through MapLibre: Liberty by day (Google-like greys,
// green parks, blue water), Dark by night, with shop/transit icons, shields and one-way arrows stripped so only
// our pins speak. Classic keeps raw OSM, darkened in CSS. Follows the look/mode switch live.
const GL = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl';
const NOISE = /^(poi_|highway-shield|road_shield|road_one_?way|building-3d|airport)|transit_rail|hatching|path_pedestrian|highway_path|railway_.*dashline|railway_transit|^boundary/;
const styles = {};
// Text is what made the map feel cluttered. The full map keeps only main-road and area names; the small home
// map drops text altogether, so the logos are the only thing you read.
const WORDS = { full: /highway-name-(path|minor)|highway_name_other|water_name|waterway_line_label|label_(village|other)|^place_(other|village)$/, quiet: /./ };
const styleFor = (name, quiet) => styles[name + quiet] ||= fetch(`https://tiles.openfreemap.org/styles/${name}`).then((r) => r.json())
  .then((st) => ({ ...st, layers: st.layers.filter((l) => !NOISE.test(l.id) && !(l.type === 'symbol' && WORDS[quiet ? 'quiet' : 'full'].test(l.id))).map(name === 'liberty' ? calm : night) }));
// Dark: lift it off pure black so streets read on a phone, with the same green parks and blue water as by day
const night = (l) => {
  const p = { ...l.paint }, id = l.id;
  if (id === 'background') p['background-color'] = '#18181b';
  else if (id === 'landuse_residential') return { ...l, layout: { ...l.layout, visibility: 'none' } };
  else if (/park|wood/.test(id)) { p['fill-color'] = '#1d3123'; p['fill-opacity'] = 1; }
  else if (/^water/.test(id) && l.type !== 'symbol') p[l.type === 'fill' ? 'fill-color' : 'line-color'] = '#18304a';
  else if (id === 'waterway') p['line-color'] = '#18304a';
  else if (id === 'building') { p['fill-color'] = '#202024'; if (p['fill-outline-color']) p['fill-outline-color'] = '#26262b'; }
  else if (/casing/.test(id)) p['line-color'] = '#18181b';
  else if (/^highway_(minor|major_inner|major_subtle|motorway_inner|motorway_subtle)$/.test(id)) { p['line-color'] = /minor/.test(id) ? '#2f2f35' : '#3d3d44'; p['line-opacity'] = 1; }
  else if (l.type === 'symbol' && p['text-color']) { p['text-color'] = /water/.test(id) ? '#5b8fbf' : '#8e8e96'; p['text-halo-color'] = '#18181b'; }
  return { ...l, paint: p };
};
// Liberty is busy (yellow highways, pink hospitals): calm it to white roads on soft grey, green parks, blue water
const calm = (l) => {
  const p = { ...l.paint }, id = l.id;
  if (id === 'background') p['background-color'] = '#f3f2ef';
  else if (/^landuse_(residential|hospital|school|cemetery)|^natural_earth|^aeroway_fill|^landcover_sand/.test(id)) return { ...l, layout: { ...l.layout, visibility: 'none' } };
  else if (/^(park|landcover_wood|landcover_grass|landuse_pitch|landuse_track)$/.test(id) && l.type === 'fill') { p['fill-color'] = '#d3ecc7'; p['fill-opacity'] = 1; }
  else if (/^(water|waterway)/.test(id) && l.type !== 'symbol') p[l.type === 'fill' ? 'fill-color' : 'line-color'] = '#b8dbf5';
  else if (id === 'building') { p['fill-color'] = '#e8e7e3'; p['fill-outline-color'] = '#dddcd7'; }
  else if (/^(road|bridge|tunnel)_.*casing$/.test(id)) p['line-color'] = '#dedcd6';
  else if (/^(road|bridge|tunnel)_(?!.*rail)/.test(id) && l.type === 'line') p['line-color'] = '#ffffff';
  else if (/rail/.test(id) && l.type === 'line') p['line-color'] = '#d6d4cf';
  else if (l.type === 'symbol' && p['text-color']) { p['text-color'] = /water/.test(id) ? '#6aa6d4' : '#8a8a8e'; p['text-halo-color'] = '#ffffff'; }
  return { ...l, paint: p };
};
export function addBase(L, map, el, position = 'topright', quiet = false) {
  const dev = el.closest('.device') || document.documentElement;
  const vivid = () => dev.dataset.look === 'vivid';
  if (!vivid()) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    L.control.attribution({ prefix: false, position }).addAttribution('© OpenStreetMap').addTo(map);
    return;
  }
  L.control.attribution({ prefix: false, position }).addAttribution('© OpenFreeMap © OpenStreetMap').addTo(map);
  const name = () => (dev.dataset.theme === 'light' ? 'liberty' : 'dark');
  let cur = name(), gl, mo;
  load(`${GL}.js`, `${GL}.css`)
    .then(() => load('https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.0.22/leaflet-maplibre-gl.js'))
    .then(() => styleFor(cur, quiet))
    .then((style) => {
      if (!map._container?.isConnected) return;
      gl = L.maplibreGL({ style, attributionControl: false, interactive: false }).addTo(map);
      mo = new MutationObserver(() => {
        const n = name(); if (n === cur) return; cur = n;
        styleFor(n, quiet).then((st) => cur === n && gl.getMaplibreMap().setStyle(st));
      });
      mo.observe(dev, { attributes: true, attributeFilter: ['data-theme'] });
    });
  map.on('unload', () => mo?.disconnect());
}

export const load = (src, css) =>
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
export const near = (c) => Math.hypot(c.lat - CENTER.lat, c.lng - CENTER.lng) < 0.022;

const pinHtml = (c, i, compact) => {
  const full = c.slots[0] >= c.slots[1];
  return `<div class="mpin ${full ? 'full' : ''} ${compact ? 'compact' : ''}" data-icon="${ICON[c.type] || ''}" style="animation-delay:${i * 70}ms">${compact ? '<b class="drop"></b>' : ''}<i class="plogo ${c.logoFill ? 'fill' : ''}" style="${c.logoBg ? `background:${c.logoBg}` : ''}"><img src="${c.logo}" alt=""/></i>${compact ? '' : `<span>${full ? 'Full' : c.story}</span>`}</div>`;
};

// fit = frame all nearby pins (always on for the full map; the home preview opts in)
// pad = [top, right, bottom, left] px kept free of pins (e.g. under overlays)
export default function MapView({ campaigns, onPick, interactive = true, fit = interactive, pad = [40, 40, 40, 40] }) {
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
        if (fit && pts.length > 1) {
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
        addBase(L, map, el.current, interactive ? 'topright' : 'bottomright', !interactive);
        L.marker([CENTER.lat, CENTER.lng], { icon: L.divIcon({ className: '', html: '<div class="mme"></div>', iconSize: null }) }).addTo(map);
        campaigns.forEach((c, i) => {
          L.marker([c.lat, c.lng], { icon: L.divIcon({ className: '', html: pinHtml(c, i, !interactive), iconSize: null }) })
            .addTo(map).on('click', () => onPick(c));
        });
        if (fit && pts.length > 1) map.fitBounds(pts.map((c) => [c.lat, c.lng]), { paddingTopLeft: [pad[3], pad[0]], paddingBottomRight: [pad[1], pad[2]], maxZoom: 16, animate: false });
      });
    }
    return () => { cancelled = true; if (map?.remove) map.remove(); };
  }, []);
  return <div ref={el} className="map" />;
}
