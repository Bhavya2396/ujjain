/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
/**
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import React, { useState, useEffect, useRef } from 'react';

import ErrorScreen from './components/ErrorScreen';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import { Map3D } from './components/map-3d';
import HotspotPopup from './components/HotspotPopup';
import { LiveAPIProvider } from './contexts/LiveAPIContext';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { useAuthStore, useSettings, useLogStore, useMapStore } from './lib/state';

const API_KEY = process.env.API_KEY as string;
if (typeof API_KEY !== 'string') {
  throw new Error(
    'Missing required environment variable: API_KEY'
  );
}

// Initial position set to Ram Ghat, Ujjain, with altitude for 3D view
const INITIAL_POSITION = { lat: 23.1870, lng: 75.7655, altitude: 800 };


/**
 * The main UI for the trainer application, displayed after login.
 */
function TrainerUI() {
  const placesLib = useMapsLibrary('places');
  const geocodingLib = useMapsLibrary('geocoding');
  const visualizationLib = useMapsLibrary('visualization');
  const maps3dLib = useMapsLibrary('maps3d');
  const [geocoder, setGeocoder] = useState<google.maps.Geocoder | null>(null);
  const mapRef = useRef<google.maps.maps3d.Map3DElement>(null);
  const { hotspots, setActiveHotspot } = useMapStore();


  useEffect(() => {
    if (geocodingLib) {
      setGeocoder(new geocodingLib.Geocoder());
    }
  }, [geocodingLib]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !maps3dLib) return;

    // Add hotspot markers
    for (const hotspot of hotspots) {
      const marker = new maps3dLib.Marker3DInteractiveElement({
        position: hotspot.position,
        title: hotspot.title,
      });
      marker.addEventListener('click', () => {
        setActiveHotspot(hotspot);
      });
      map.appendChild(marker);
    }

    // Cleanup function to remove markers
    return () => {
      if (map) {
        map.innerHTML = '';
      }
    };
  }, [maps3dLib, hotspots, setActiveHotspot]);


  return (
    <LiveAPIProvider 
      apiKey={API_KEY} 
      geocoder={geocoder}
      placesLib={placesLib}
      visualizationLib={visualizationLib}
    >
      <div className="trainer-container">
        <ErrorScreen />
        <Sidebar />
        <main className="main-content">
          <Map3D
            ref={mapRef}
            center={INITIAL_POSITION}
            range={1500}
            heading={-45}
            tilt={60}
            roll={0}
          />
          <HotspotPopup />
        </main>
      </div>
    </LiveAPIProvider>
  );
}

/**
 * Main application component. Manages the login state and renders either
 * the Login screen or the main Trainer UI.
 */
function App() {
  const { isLoggedIn, login } = useAuthStore();
  const { setSystemPrompt, setVoice } = useSettings();
  const { addTurn } = useLogStore();

  const handleLogin = (personnelId: string) => {
    const officerDetails = login(personnelId);
    if (officerDetails) {
      // Set a personalized system prompt after login
      const newSystemPrompt = `You are a Command Assistant for the Ujjain Police.
Your trainee is Officer with Personnel ID: ${officerDetails.officerId}.
Their assigned deployment zone is: ${officerDetails.assignedZone}.
Your goal is to provide spatial and procedural familiarity for the Simhastha 2028 event.
Maintain awareness of the officer's location and assigned zone to deliver tailored, context-aware advice.
You are voice-activated and must respond clearly and concisely.
Use the available tools to simulate events on the map as requested by the officer.
Start by welcoming the officer and stating their assignment.`;
      
      setSystemPrompt(newSystemPrompt);
      setVoice('Kore'); // A clear, firm voice for the trainer AI

      // Add a welcome message to the log
      setTimeout(() => {
        addTurn({
          role: 'system',
          text: `Authentication successful. Welcome, Officer ${officerDetails.officerId}.`,
          isFinal: true,
        });
      }, 500);

    }
    return !!officerDetails;
  };

  return (
    <div className="App">
      <APIProvider
        version={'beta'}
        apiKey={API_KEY}
        solutionChannel={"gmp_aistudio_gcct_v1"}
      >  
        {!isLoggedIn && <Login onLogin={handleLogin} />}
        {isLoggedIn && <TrainerUI />}
      </APIProvider>
    </div>
  );
}

export default App;