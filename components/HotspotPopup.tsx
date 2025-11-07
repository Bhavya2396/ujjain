/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { useMapStore, Hotspot } from '@/lib/state';

const HotspotPopup: React.FC = () => {
  const { activeHotspot, setActiveHotspot } = useMapStore();

  if (!activeHotspot) {
    return null;
  }

  return (
    <div className="hotspot-popup-overlay" onClick={() => setActiveHotspot(null)}>
      <div className="hotspot-popup-content" onClick={(e) => e.stopPropagation()}>
        <h2>{activeHotspot.title}</h2>
        <p>{activeHotspot.content}</p>
        <button onClick={() => setActiveHotspot(null)}>Close</button>
      </div>
    </div>
  );
};

export default HotspotPopup;
