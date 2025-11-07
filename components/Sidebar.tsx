/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React from 'react';
import { useAuthStore } from '@/lib/state';
import MiniMap from './MiniMap';
import TranscriptionLog from './TranscriptionLog';
import ControlTray from './ControlTray';

export default function Sidebar() {
  const { officerId, assignedZone } = useAuthStore();

  return (
    <aside className='sidebar'>
      <div className="sidebar-section officer-details">
        <h3><span className="icon">person</span>Officer Details</h3>
        <p><strong>ID:</strong> {officerId}</p>
        <p><strong>Assigned Zone:</strong> {assignedZone}</p>
      </div>
      
      <div className="sidebar-section mini-map-container-wrapper">
        <h3><span className="icon">map</span>Mini-Map</h3>
        <div className="mini-map-container">
          <MiniMap />
        </div>
      </div>
      
      <div className="transcription-log-container">
        <div className="sidebar-section">
          <h3><span className="icon">list_alt</span>Transcript</h3>
          <TranscriptionLog />
        </div>
      </div>

      <ControlTray />
    </aside>
  );
}
