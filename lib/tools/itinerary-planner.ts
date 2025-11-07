/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { FunctionResponseScheduling } from '@google/genai';

// Note: This is a placeholder for the actual tool definitions.
// In a real implementation, this would likely be part of a larger state management system.
export const trainerTools = [
  {
    name: 'simulateCrowdSurge',
    description: 'Simulates a crowd surge at a specified location on the mini-map by displaying a heatmap. Useful for testing officer response to sudden changes in crowd density.',
    parameters: {
      type: 'OBJECT',
      properties: {
        locationName: {
          type: 'STRING',
          description: 'The name of the location for the crowd surge (e.g., "Ram Ghat Entrance", "South Watchtower").',
        },
        intensity: {
          type: 'STRING',
          description: 'The intensity of the crowd surge.',
          enum: ['low', 'medium', 'high'],
        },
      },
      required: ['locationName', 'intensity'],
    },
    isEnabled: true,
  },
  {
    name: 'drawEvacuationRoute',
    description: 'Draws a polyline on the mini-map to represent an evacuation route, ambulance path, or VVIP corridor.',
    parameters: {
      type: 'OBJECT',
      properties: {
        startLocation: {
          type: 'STRING',
          description: 'The starting point of the route (e.g., "First-Aid Tent").',
        },
        endLocation: {
          type: 'STRING',
          description: 'The ending point of the route (e.g., "Main Road Exit").',
        },
        routeType: {
            type: 'STRING',
            description: 'The type of route to draw, which determines its color.',
            enum: ['evacuation', 'ambulance', 'vvip']
        }
      },
      required: ['startLocation', 'endLocation', 'routeType'],
    },
    isEnabled: true,
  },
  {
    name: 'clearMapOverlays',
    description: 'Clears all previously drawn overlays (like heatmaps and routes) from the mini-map.',
    isEnabled: true,
  },
];