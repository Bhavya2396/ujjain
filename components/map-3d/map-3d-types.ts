/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

/* eslint-disable @typescript-eslint/no-namespace, @typescript-eslint/no-explicit-any */

// Augment the useMapsLibrary hook to include new libraries.
declare module '@vis.gl/react-google-maps' {
  // Add overload for 'visualization' library
  export function useMapsLibrary(
    name: 'visualization'
  ): google.maps.VisualizationLibrary | null;
  
  // FIX: Added 'maps3d' and 'elevation' libraries
  export function useMapsLibrary(
    name: 'maps3d',
  ): google.maps.Maps3DLibrary | null;
  export function useMapsLibrary(
    name: 'elevation',
  ): google.maps.ElevationLibrary | null;

  // Keep existing overloads for other components
  export function useMapsLibrary(
    name: 'places'
  ): google.maps.PlacesLibrary | null;
  export function useMapsLibrary(
    name: 'geocoding'
  ): google.maps.GeocodingLibrary | null;
}

// Add missing type definitions to the global google.maps namespace
declare global {
  namespace google.maps {
    // Basic types that are missing
    class LatLng {
        constructor(lat: number, lng: number);
        lat(): number;
        lng(): number;
        toJSON(): LatLngLiteral;
    }

    interface LatLngLiteral {
        lat: number;
        lng: number;
    }

    interface LatLngAltitudeLiteral extends LatLngLiteral {
        altitude: number;
    }

    class LatLngAltitude extends LatLng {
        constructor(lat: number, lng: number, altitude: number);
        altitude: number;
        // FIX: Add toJSON to return LatLngAltitudeLiteral to fix type error.
        toJSON(): LatLngAltitudeLiteral;
    }
    
    class Map {}
    class MVCArray<T> {}
    class Polyline {
        constructor(opts?: PolylineOptions);
        setMap(map: Map | null): void;
    }
    interface PolylineOptions {
        path?: any[];
        geodesic?: boolean;
        strokeColor?: string;
        strokeOpacity?: number;
        strokeWeight?: number;
    }

    // Define the PlacesLibrary interface
    interface PlacesLibrary {
      Place: typeof places.Place;
      // FIX: Added missing elements for GroundingWidget
      PlaceContextualElement: any;
      PlaceContextualListConfigElement: any;
    }
    namespace places {
      class Place {
        constructor(options: {id: string});
        fetchFields(options: {
          fields: string[];
        }): Promise<{place: Place}>;
        location?: LatLng;
        displayName?: string;
      }
    }

    // Add types for the Geocoding service.
    interface GeocodingLibrary {
      Geocoder: { new (): Geocoder; };
    }
    class Geocoder {
      geocode(request: GeocoderRequest): Promise<{results: GeocoderResult[]}>;
    }
    interface GeocoderRequest {
      address?: string | null;
      location?: LatLng | LatLngLiteral;
      placeId?: string | null;
    }
    interface GeocoderResult {
      geometry: { location: LatLng; };
    }

    // Add types for the Visualization library.
    interface VisualizationLibrary {
      // FIX: Point to HeatmapLayer inside visualization namespace
      HeatmapLayer: typeof visualization.HeatmapLayer;
    }
    // FIX: Create visualization namespace for HeatmapLayer
    namespace visualization {
      class HeatmapLayer {
        constructor(opts: HeatmapLayerOptions);
        setData(data: any[] | MVCArray<any>): void;
        setMap(map: Map | null): void;
      }
      interface HeatmapLayerOptions {
        data: any[];
        map?: Map;
        gradient?: string[];
        radius?: number;
        opacity?: number;
      }
    }

    // FIX: Add types for maps3d library
    namespace maps3d {
      class Map3DElement extends HTMLElement {
        // FIX: The element property returns a LatLngAltitude object, not a literal.
        center: LatLngAltitude;
        range: number;
        heading: number;
        tilt: number;
        roll: number;
        flyCameraTo(options: {
          durationMillis: number;
          endCamera: {
            center: LatLngAltitudeLiteral;
            range: number;
            heading: number;
            tilt: number;
            roll: number;
          };
        }): void;
      }

      interface Map3DElementOptions {
        center?: LatLngAltitudeLiteral;
        range?: number;
        heading?: number;
        tilt?: number;
        roll?: number;
        defaultUIHidden?: boolean;
        mode?: string;
      }
      
      class Marker3DInteractiveElement extends HTMLElement {
        constructor(options: {
          position: LatLngLiteral;
          altitudeMode?: string;
          label?: string | null;
          title?: string;
          drawsWhenOccluded?: boolean;
        });
      }
    }
    
    interface Maps3DLibrary {
        Map3DElement: typeof maps3d.Map3DElement;
        Marker3DInteractiveElement: typeof maps3d.Marker3DInteractiveElement;
    }
    
    interface ElevationLibrary {
      ElevationService: { new (): ElevationService; };
    }
    class ElevationService {
      getElevationForLocations(request: LocationElevationRequest): Promise<{results: ElevationResult[]}>;
    }
    interface LocationElevationRequest {
      locations: LatLngLiteral[];
    }
    interface ElevationResult {
      elevation: number;
      location: LatLng;
      resolution: number;
    }
// FIX: Added missing types for StreetView component.
    interface MapsEventListener {}
    namespace event {
      function removeListener(listener: MapsEventListener): void;
    }
    interface StreetViewPov {
      heading: number;
      pitch: number;
    }
    class StreetViewPanorama {
      addListener(
        eventName: string,
        handler: (...args: any[]) => void
      ): MapsEventListener;
      getPosition(): LatLng | null;
      getPov(): StreetViewPov;
    }
  }

  // FIX: Add JSX intrinsic element for gmp-map-3d
  namespace JSX {
    interface IntrinsicElements {
      'gmp-map-3d': React.DetailedHTMLProps<
        React.HTMLAttributes<google.maps.maps3d.Map3DElement> &
        google.maps.maps3d.Map3DElementOptions,
        google.maps.maps3d.Map3DElement
      > & {
        ref?: React.Ref<google.maps.maps3d.Map3DElement>;
      };
    }
  }
}

// FIX: Add empty export to ensure this file is treated as a module, allowing global augmentations.
export {};
