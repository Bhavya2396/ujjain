# Geo-Conversational Command Trainer (GCCT)

## Core Objective

To deliver low-cost, high-fidelity spatial and procedural familiarity through a web-based conversational simulation, training officers for the Simhastha 2028 event in Ujjain to make instant, data-driven decisions based on live geo-context.

This sample app uses Gemini (including Grounding with Google Maps) and Google Maps Platform services to create an immersive training environment.

## Key Features

### 1. Personalized Deployment & Initiation

The GCCT ensures training is immediately relevant through an initial Officer Login process.

-   **Officer Authentication**: The system requires the trainee to enter their Personnel ID upon startup.
-   **Zone Assignment**: Based on the ID, the system simulates the officer's specific deployment assignment (e.g., Ram Ghat Sector, Parking Lot C).
-   **Personalized Guidance**: The Conversational AI Command Assistant (powered by Gemini) is then initialized as the officer's personal guide, maintaining awareness of their Officer ID and Assigned Zone throughout the session to deliver tailored advice.

### 2. Core Interface: Interactive 3D Map

The primary interface is an interactive 3D view of the Ujjain Mela zone, designed to build spatial muscle memory in personnel unfamiliar with the terrain.

-   **Interactive 3D Map**: The main window displays a 3D satellite view, ensuring the officer is visually oriented in the environment.
-   **Context-Aware Pop-ups (Hotspots)**: Clicking key areas on the map (e.g., barricades, first-aid tents, narrow lanes) triggers a modal pop-up that delivers protocol information and operational guidance.

### 3. Dynamic Geo-Simulation and Map Interaction

This is the central feature that turns the system into a powerful simulation tool, allowing the AI to act as a dynamic command center controller.

-   **Mini-Map Integration**: A persistent, layered GIS Mini-Map remains visible on the sidebar, displaying the officer's current position and overall Mela topology.
-   **AI-Driven Map Changes**: Officers can verbally command the environment to simulate operational changes, training the decision-making loop:
    -   **User Command (Voice)**: "Assistant, trigger a sudden crowd surge from the north corridor."
    -   **AI Response**: The assistant acknowledges the command, and the GIS Mini-Map dynamically updates to show a live heatmap overlay of simulated critical density.
-   **Dynamic Information Overlays**: The AI can instantaneously overlay new crisis information onto the map, such as a "Green Corridor" route for an ambulance.

## Architecture Overview

The application is a **React-based Single Page Application (SPA)** that leverages several key technologies:

-   **React & Zustand**: For building the user interface and managing global application state (e.g., login status, map overlays).
-   **Gemini Live API**: Powers the real-time, bidirectional voice conversation, enabling natural language commands and AI-driven audio guidance.
-   **Gemini Function Calling**: Allows the AI model to interact with the application's "world" by calling predefined functions to simulate events (e.g., `simulateCrowdSurge`).
-   **Google Maps Platform**:
    -   **Map3D Element**: Provides the interactive 3D map for the main interface.
    -   **Maps JavaScript API**: Renders the 2D mini-map and supports dynamic data layers like heatmaps and polylines.
    -   **Geocoding API**: Used by the AI's tools to convert location names from the conversation into geographic coordinates for map interactions.

### How to Interact

1.  **Login**: Start by entering a valid Personnel ID (e.g., `UP-1234`, `MP-5678`).
2.  **Connect**: Press the "Play" button in the control tray to start the voice session with your AI Command Assistant.
3.  **Explore**: Use your mouse to navigate the 3D map. Click and drag to rotate, scroll to zoom, and Shift+drag to pan and tilt.
4.  **Interact**: Click on the marker icons on the 3D map to learn about key operational points.
5.  **Command**: Use your voice (or the text input) to issue commands to the AI. Try saying:
    -   _"Simulate a medium-intensity crowd surge near the South Watchtower."_
    -   _"Show me an evacuation route from the First-Aid Tent to the main road."_
    -   _"Clear all overlays from the map."_
    -   _"What is the protocol for the Barricade A?"_

This application is for demonstration purposes and illustrates how modern AI and mapping technologies can be combined to create powerful, context-aware training simulations.