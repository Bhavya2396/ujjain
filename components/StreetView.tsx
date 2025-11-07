/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useRef } from 'react';
// FIX: The component is named StreetViewPanorama, not StreetView.
import { StreetViewPanorama as VisStreetViewPanorama, InfoWindow } from '@vis.gl/react-google-maps';
import { useMapStore } from '@/lib/state';
import HotspotPopup from './HotspotPopup';

const StreetView: React.FC = () => {
  const { streetViewPosition, setStreetViewPosition, hotspots, setActiveHotspot } = useMapStore();
  const panoramaRef = useRef<google.maps.StreetViewPanorama | null>(null);
  const povRef = useRef<google.maps.StreetViewPov>({ heading: 270, pitch: 0 });

  useEffect(() => {
    const panorama = panoramaRef.current;
    if (!panorama) return;

    const positionListener = panorama.addListener('position_changed', () => {
      const pos = panorama.getPosition();
      if (pos) {
        setStreetViewPosition({ lat: pos.lat(), lng: pos.lng() });
      }
    });

    const povListener = panorama.addListener('pov_changed', () => {
      povRef.current = panorama.getPov();
    });

    return () => {
// FIX: Correctly reference google.maps.event to remove listeners.
      google.maps.event.removeListener(positionListener);
// FIX: Correctly reference google.maps.event to remove listeners.
      google.maps.event.removeListener(povListener);
    };
  }, [setStreetViewPosition]);

  return (
    <>
      <VisStreetViewPanorama
        ref={panoramaRef}
        position={streetViewPosition}
        pov={povRef.current}
        zoom={1}
        motionTracking={false}
        motionTrackingControl={false}
        panControl={true}
        zoomControl={true}
        addressControl={false}
        fullscreenControl={false}
        linksControl={true}
      >
        {hotspots.map(hotspot => (
          <InfoWindow
            key={hotspot.id}
            position={hotspot.position}
            onCloseClick={() => {}} // We handle close via the popup
          >
            <div 
              style={{ cursor: 'pointer', padding: '5px' }}
              onClick={() => setActiveHotspot(hotspot)}
            >
              <strong style={{color: 'black'}}>{hotspot.title}</strong>
            </div>
          </InfoWindow>
        ))}
      </VisStreetViewPanorama>
      <HotspotPopup />
    </>
  );
};

export default StreetView;