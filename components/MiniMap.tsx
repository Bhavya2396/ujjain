/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useState, useRef } from 'react';
import { Map, Marker, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useMapStore } from '@/lib/state';

const MiniMap: React.FC = () => {
  const { miniMapCenter, heatmap, polylines } = useMapStore();
  const mapRef = useRef<google.maps.Map | null>(null);
  const heatmapRef = useRef<google.maps.visualization.HeatmapLayer | null>(null);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const visualizationLib = useMapsLibrary('visualization');

  useEffect(() => {
    if (mapRef.current && visualizationLib) {
      // Clear existing heatmap
      if (heatmapRef.current) {
        heatmapRef.current.setMap(null);
        heatmapRef.current = null;
      }
      
      // Create new heatmap if data exists
      if (heatmap) {
        heatmapRef.current = new visualizationLib.HeatmapLayer({
          data: heatmap,
          map: mapRef.current,
          radius: 20,
          opacity: 0.8,
        });
      }
    }
  }, [heatmap, visualizationLib]);

  useEffect(() => {
    if (mapRef.current) {
      // Clear existing polylines
      polylinesRef.current.forEach(p => p.setMap(null));
      polylinesRef.current = [];

      // Draw new polylines
      polylines.forEach(line => {
        const newPolyline = new google.maps.Polyline({
          path: line.path,
          geodesic: true,
          strokeColor: line.color,
          strokeOpacity: 1.0,
          strokeWeight: 4,
        });
        newPolyline.setMap(mapRef.current);
        polylinesRef.current.push(newPolyline);
      });
    }
  }, [polylines]);

  return (
    <Map
      ref={mapRef}
      center={miniMapCenter}
      zoom={17}
      disableDefaultUI={true}
      mapId="gcct_minimap"
    >
      <Marker position={miniMapCenter} />
    </Map>
  );
};

export default MiniMap;
