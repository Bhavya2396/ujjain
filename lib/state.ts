/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { create } from 'zustand';
import { GCCT_SYSTEM_PROMPT } from './constants.ts';
import { DEFAULT_LIVE_API_MODEL, DEFAULT_VOICE } from './constants';
import {
  GenerateContentResponse,
  GroundingChunk,
} from '@google/genai';

// FIX: Added MapMarker interface
export interface MapMarker {
  position: google.maps.LatLngLiteral;
  label: string;
  showLabel: boolean;
}

// --- MOCK DATA ---
const MOCK_OFFICER_DATA: Record<string, string> = {
  'UP-1234': 'Ram Ghat Sector',
  'MP-5678': 'Mahakal Lok Corridor',
  'AF-9012': 'Parking Lot C',
};

const RAM_GHAT_POSITION = { lat: 23.1870, lng: 75.7655 };
const MOCK_HOTSPOTS: Hotspot[] = [
  { id: 'hs1', position: { lat: 23.1875, lng: 75.7650 }, title: 'Barricade A', content: 'Protocol R-4: Queue Management. Max density: 50 people/min. This is a primary entry point and requires constant monitoring.' },
  { id: 'hs2', position: { lat: 23.1868, lng: 75.7660 }, title: 'First-Aid Tent', content: 'Emergency Protocol E-2. Contact medical team on channel 3 for any incidents. Location has 2 paramedics and basic medical supplies.' },
  { id: 'hs3', position: { lat: 23.1872, lng: 75.7648 }, title: 'Narrow Lane', content: 'High-risk zone for stampedes. Monitor crowd flow continuously. If density exceeds 80%, implement one-way traffic flow immediately.' },
  { id: 'hs4', position: { lat: 23.1865, lng: 75.7653 }, title: 'South Watchtower', content: 'Provides elevated surveillance of the main ghat area. Equipped with long-range cameras and public announcement system.' },
];


// --- AUTHENTICATION STATE ---
export const useAuthStore = create<{
  isLoggedIn: boolean;
  officerId: string | null;
  assignedZone: string | null;
  login: (id: string) => { officerId: string; assignedZone: string } | null;
  logout: () => void;
}>(set => ({
  isLoggedIn: false,
  officerId: null,
  assignedZone: null,
  login: (id: string) => {
    const zone = MOCK_OFFICER_DATA[id.toUpperCase()];
    if (zone) {
      set({ isLoggedIn: true, officerId: id.toUpperCase(), assignedZone: zone });
      return { officerId: id.toUpperCase(), assignedZone: zone };
    }
    return null;
  },
  logout: () => set({ isLoggedIn: false, officerId: null, assignedZone: null }),
}));


// --- MAP STATE ---
export interface Hotspot {
  id: string;
  position: google.maps.LatLngLiteral;
  title: string;
  content: string;
}
export interface HeatmapData {
  location: google.maps.LatLng;
  weight: number;
}
export interface PolylineData {
  path: google.maps.LatLngLiteral[];
  color: string;
}

export const useMapStore = create<{
  miniMapCenter: google.maps.LatLngLiteral;
  hotspots: Hotspot[];
  heatmap: HeatmapData[] | null;
  polylines: PolylineData[];
  activeHotspot: Hotspot | null;
// FIX: Added state for Street View position.
  streetViewPosition: google.maps.LatLngLiteral;
  setMiniMapCenter: (position: google.maps.LatLngLiteral) => void;
  setHeatmap: (data: HeatmapData[] | null) => void;
  addPolyline: (polyline: PolylineData) => void;
  clearOverlays: () => void;
  setActiveHotspot: (hotspot: Hotspot | null) => void;
// FIX: Added setter for Street View position.
  setStreetViewPosition: (position: google.maps.LatLngLiteral) => void;
}>(set => ({
  miniMapCenter: RAM_GHAT_POSITION,
  hotspots: MOCK_HOTSPOTS,
  heatmap: null,
  polylines: [],
  activeHotspot: null,
  streetViewPosition: RAM_GHAT_POSITION,
  setMiniMapCenter: (position) => set({ miniMapCenter: position }),
  setHeatmap: (data) => set({ heatmap: data }),
  addPolyline: (polyline) => set(state => ({ polylines: [...state.polylines, polyline] })),
  clearOverlays: () => set({ heatmap: null, polylines: [] }),
  setActiveHotspot: (hotspot) => set({ activeHotspot: hotspot }),
  setStreetViewPosition: (position) => set({ streetViewPosition: position }),
}));


// --- SETTINGS STATE ---
export const useSettings = create<{
  systemPrompt: string;
  model: string;
  voice: string;
  setSystemPrompt: (prompt: string) => void;
  setModel: (model: string) => void;
  setVoice: (voice: string) => void;
}>(set => ({
  systemPrompt: GCCT_SYSTEM_PROMPT,
  model: DEFAULT_LIVE_API_MODEL,
  voice: DEFAULT_VOICE,
  setSystemPrompt: prompt => set({ systemPrompt: prompt }),
  setModel: model => set({ model }),
  setVoice: voice => set({ voice }),
}));


// --- UI STATE ---
export const useUI = create<{
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  showSystemMessages: boolean;
  toggleShowSystemMessages: () => void;
}>(set => ({
  isSidebarOpen: true, // Open by default in this app
  toggleSidebar: () => set(state => ({ isSidebarOpen: !state.isSidebarOpen })),
  showSystemMessages: true, // Show by default for training/debugging
  toggleShowSystemMessages: () =>
    set(state => ({ showSystemMessages: !state.showSystemMessages })),
}));


// --- LOGS STATE ---
export interface ConversationTurn {
  timestamp: Date;
  role: 'user' | 'agent' | 'system';
  text: string;
  isFinal: boolean;
  groundingChunks?: GroundingChunk[];
  toolResponse?: GenerateContentResponse;
}

export const useLogStore = create<{
  turns: ConversationTurn[];
  isAwaitingFunctionResponse: boolean;
  addTurn: (turn: Omit<ConversationTurn, 'timestamp'>) => void;
  updateLastTurn: (update: Partial<ConversationTurn>) => void;
  clearTurns: () => void;
  setIsAwaitingFunctionResponse: (isAwaiting: boolean) => void;
}>((set) => ({
  turns: [],
  isAwaitingFunctionResponse: false,
  addTurn: (turn) =>
    set(state => ({
      turns: [...state.turns, { ...turn, timestamp: new Date() }],
    })),
  updateLastTurn: (update) => {
    set(state => {
      if (state.turns.length === 0) return state;
      const newTurns = [...state.turns];
      const lastTurn = { ...newTurns[newTurns.length - 1], ...update };
      newTurns[newTurns.length - 1] = lastTurn;
      return { turns: newTurns };
    });
  },
  clearTurns: () => set({ turns: [] }),
  setIsAwaitingFunctionResponse: isAwaiting =>
    set({ isAwaitingFunctionResponse: isAwaiting }),
}));