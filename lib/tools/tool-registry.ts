/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useLogStore, useMapStore } from '@/lib/state';

/**
 * Shared context for tool implementations.
 */
export interface ToolContext {
  geocoder: google.maps.Geocoder | null;
  placesLib: google.maps.PlacesLibrary | null;
  visualizationLib: google.maps.VisualizationLibrary | null;
}

export type ToolImplementation = (
  args: any,
  context: ToolContext,
) => Promise<any>;

/**
 * Geocodes an address string to a LatLng object.
 */
async function geocodeAddress(address: string, geocoder: google.maps.Geocoder | null): Promise<google.maps.LatLng> {
  if (!geocoder) throw new Error('Geocoding service is not available.');
  const response = await geocoder.geocode({ address });
  if (response.results && response.results.length > 0) {
    return response.results[0].geometry.location;
  } else {
    throw new Error(`Could not find a location for "${address}".`);
  }
}

/**
 * Simulates a crowd surge by adding a heatmap to the map.
 */
const simulateCrowdSurge: ToolImplementation = async (args, context) => {
  const { locationName, intensity } = args;
  const { geocoder } = context;

  try {
    const center = await geocodeAddress(locationName, geocoder);
    const { setHeatmap } = useMapStore.getState();
    
    const intensityMap = { low: 1, medium: 3, high: 5 };
    const weight = intensityMap[intensity as keyof typeof intensityMap] || 1;

    // Generate random points around the center for the heatmap
    const heatmapData = Array.from({ length: 50 * weight }).map(() => ({
      location: new google.maps.LatLng(
        center.lat() + (Math.random() - 0.5) * 0.002 * weight,
        center.lng() + (Math.random() - 0.5) * 0.002 * weight,
      ),
      weight: Math.random() * weight,
    }));
    
    setHeatmap(heatmapData);
    return `Crowd surge simulation initiated at ${locationName} with ${intensity} intensity.`;
  } catch (error: any) {
    useLogStore.getState().addTurn({ role: 'system', text: error.message, isFinal: true });
    return error.message;
  }
};

/**
 * Draws a route on the map.
 */
const drawEvacuationRoute: ToolImplementation = async (args, context) => {
  const { startLocation, endLocation, routeType } = args;
  const { geocoder } = context;

  try {
    const [start, end] = await Promise.all([
      geocodeAddress(startLocation, geocoder),
      geocodeAddress(endLocation, geocoder),
    ]);
    
    const colorMap = {
        evacuation: '#FFA500', // Orange
        ambulance: '#00FF00', // Green
        vvip: '#0000FF' // Blue
    };

    const path = [
      { lat: start.lat(), lng: start.lng() },
      { lat: end.lat(), lng: end.lng() },
    ];
    
    useMapStore.getState().addPolyline({ path, color: colorMap[routeType as keyof typeof colorMap] || '#FF0000' });
    return `${routeType} route drawn from ${startLocation} to ${endLocation}.`;
  } catch (error: any) {
    useLogStore.getState().addTurn({ role: 'system', text: error.message, isFinal: true });
    return error.message;
  }
};

/**
 * Clears all overlays from the map.
 */
const clearMapOverlays: ToolImplementation = async (args, context) => {
  useMapStore.getState().clearOverlays();
  return 'All map overlays cleared.';
};


/**
 * A registry mapping tool names to their implementation functions.
 */
export const toolRegistry: Record<string, ToolImplementation> = {
  simulateCrowdSurge,
  drawEvacuationRoute,
  clearMapOverlays,
};
