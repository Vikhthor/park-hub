"use client";

import { useEffect, useState, useId, useRef, useMemo } from "react";
import { cn } from "@/lib/utils";

import {
  Map,
  MapPopup, 
  useMap,
  MarkerPopup,
  MapGeoJSON,
  MapMarker,
  MarkerContent,
  MarkerTooltip,
  MapRoute,
  MarkerLabel,
  RouteMarker,
  RouteProgress,
  type MapRef 
} from "@/components/ui/map";
import { Badge } from "./reui/badge";
import type { MapMouseEvent, MapGeoJSONFeature, LngLatLike } from "maplibre-gl";
import { Car, SquareLetterPIcon } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { getFileURL } from "@/hooks/use-file-upload"
import { Park } from "@/lib/types"

const stops = [
  { name: "City Hall", lng: -74.006, lat: 40.7128 },
  { name: "Empire State Building", lng: -73.9857, lat: 40.7484 },
  { name: "Grand Central Terminal", lng: -73.9772, lat: 40.7527 },
  { name: "Central Park", lng: -73.9654, lat: 40.7829 },
];

export function RouteMap() {
    const route = [
        [-74.006, 40.7128], // NYC City Hall
        [-73.9857, 40.7484], // Empire State Building
        [-73.9772, 40.7527], // Grand Central
        [-73.9654, 40.7829], // Central Park
    ] as [number, number][];
  return (
    <div className="h-[420px] w-full">
      <Map center={[-73.98, 40.75]} zoom={11.2}>
        <MapRoute coordinates={route} color="#3b82f6" width={4} opacity={0.8} />

        {stops.map((stop, index) => (
          <MapMarker key={stop.name} longitude={stop.lng} latitude={stop.lat}>
            <MarkerContent>
              <div className="flex size-4.5 items-center justify-center rounded-full border-2 border-white bg-blue-500 text-xs font-semibold text-white shadow-lg">
                {index + 1}
              </div>
            </MarkerContent>
            <MarkerTooltip>{stop.name}</MarkerTooltip>
          </MapMarker>
        ))}
      </Map>
    </div>
  );
}

/////////////////

export function RouteProgressMap() {
  const [progress, setProgress] = useState(0.45);

  const route: [number, number][] = [
    [-122.394, 37.7953],
    [-122.3952, 37.7967],
    [-122.397, 37.7986],
    [-122.3975, 37.7992],
    [-122.3976, 37.7993],
    [-122.3981, 37.799],
    [-122.3984, 37.7989],
    [-122.4066, 37.7979],
    [-122.4071, 37.7981],
    [-122.4072, 37.7982],
    [-122.4072, 37.7984],
    [-122.4082, 37.8034],
    [-122.4064, 37.8037],
    [-122.4063, 37.8036],
    [-122.4063, 37.8034],
    [-122.4067, 37.8032],
    [-122.4067, 37.803],
    [-122.4067, 37.8028],
    [-122.4064, 37.8025],
    [-122.4062, 37.802],
    [-122.406, 37.8019],
    [-122.4058, 37.8018],
    [-122.4056, 37.8018],
    [-122.4055, 37.8019],
    [-122.4054, 37.8021],
    [-122.4056, 37.8025],
    ];

  return (
    <div className="relative h-full w-full">
      <Map center={[-122.4008, 37.7996]} zoom={14.2}>
        <MapRoute
          coordinates={route}
          progress={progress}
          color="#94a3b8"
          width={5}
          opacity={0.8}
          dashArray={[0.5, 1.5]}
        >
          <RouteProgress color="#3b82f6" width={5} opacity={1} />

          <RouteMarker at="start">
            <MarkerContent>
              <div className="border-foreground bg-background size-3.5 rounded-full border-2 shadow-md" />
            </MarkerContent>
          </RouteMarker>

          <RouteMarker at="progress">
            <MarkerContent>
              <div className="ring-background grid size-6 place-items-center rounded-full bg-blue-500 shadow-md ring-2">
                <Car className="size-3 text-white" />
              </div>
              <MarkerLabel
                position="top"
                className="bg-background/90 border-border/50 rounded-md border px-1.5 py-0.5 tabular-nums shadow-sm"
              >
                {Math.round(progress * 100)}%
              </MarkerLabel>
            </MarkerContent>
          </RouteMarker>

          <RouteMarker at="end">
            <MarkerContent>
              <div className="bg-foreground ring-background size-3.5 rounded-full shadow-md ring-2" />
            </MarkerContent>
          </RouteMarker>
        </MapRoute>
      </Map>

      <div className="bg-background/95 border-border/50 absolute bottom-3 left-3 w-56 rounded-lg border p-3 shadow-lg backdrop-blur-md">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium">Progress</span>
          <span className="text-muted-foreground tabular-nums">
            {Math.round(progress * 100)}%
          </span>
        </div>
        <Slider
          value={[progress]}
          onValueChange={(value) => setProgress(value as number)}
          min={0}
          max={1}
          step={0.01}
          aria-label="Route progress"
        />
      </div>
    </div>
  );
}

////////////

const start = { name: "Amsterdam", lng: 4.9041, lat: 52.3676 };
const end = { name: "Rotterdam", lng: 4.4777, lat: 51.9244 };

// One color for every route: the selected one separates itself by weight and
// opacity, not hue. Shared by the lines and the list, so a swatch always
// matches its route.
const routeColor = "#3b82f6";
const inactiveOpacity = 0.35;

interface RouteData {
  coordinates: [number, number][];
  duration: number; // seconds
  distance: number; // meters
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  return `${hours}h ${remainingMins}m`;
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function OsrmRouteMap() {
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchRoutes() {
      try {
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&alternatives=true`,
        );
        const data = await response.json();

        if (data.routes?.length > 0) {
          const routeData: RouteData[] = data.routes.map(
            (route: {
              geometry: { coordinates: [number, number][] };
              duration: number;
              distance: number;
            }) => ({
              coordinates: route.geometry.coordinates,
              duration: route.duration,
              distance: route.distance,
            }),
          );
          setRoutes(routeData);
        }
      } catch (error) {
        console.error("Failed to fetch routes:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchRoutes();
  }, []);

  return (
    <div className="relative h-[500px] w-full">
      <Map center={[4.69, 52.14]} zoom={8.5} loading={isLoading}>
        {routes.map((route, index) => (
          <MapRoute
            key={index}
            coordinates={route.coordinates}
            active={index === selectedIndex}
            color={routeColor}
            width={5}
            opacity={inactiveOpacity}
            activeWidth={6}
            activeOpacity={1}
            onClick={() => setSelectedIndex(index)}
          />
        ))}

        <MapMarker longitude={start.lng} latitude={start.lat}>
          <MarkerContent>
            <div className="border-foreground bg-background size-3.5 rounded-full border-2 shadow-md" />
          </MarkerContent>
        </MapMarker>

        <MapMarker longitude={end.lng} latitude={end.lat}>
          <MarkerContent>
            <div className="bg-foreground ring-background size-3.5 rounded-full shadow-md ring-2" />
          </MarkerContent>
        </MapMarker>
      </Map>

      {routes.length > 0 && (
        <div
          role="radiogroup"
          aria-label="Route options"
          className="bg-background/95 border-border/50 absolute top-3 left-3 w-48 space-y-0.5 rounded-lg border p-1 shadow-lg backdrop-blur-md"
        >
          {routes.map((route, index) => {
            const isActive = index === selectedIndex;

            return (
              <button
                key={index}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors",
                  isActive ? "bg-muted" : "hover:bg-muted/50",
                )}
              >
                <span
                  className="h-4 w-0.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: routeColor,
                    opacity: isActive ? 1 : inactiveOpacity,
                  }}
                />
                <span
                  className={cn(
                    "text-sm font-medium tabular-nums",
                    !isActive && "text-muted-foreground",
                  )}
                >
                  {formatDuration(route.duration)}
                </span>
                <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                  {formatDistance(route.distance)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

///////////////// GeoJSON


// Generate random points around NYC
function generateRandomPoints(count: number) {
  const center = { lng: -73.98, lat: 40.75 };
  const features = [];

  for (let i = 0; i < count; i++) {
    const lng = center.lng + (Math.random() - 0.5) * 0.15;
    const lat = center.lat + (Math.random() - 0.5) * 0.1;
    features.push({
      type: "Feature" as const,
      properties: {
        id: i,
        name: `Location ${i + 1}`,
        category: ["Restaurant", "Cafe", "Bar", "Shop"][
          Math.floor(Math.random() * 4)
        ],
      },
      geometry: {
        type: "Point" as const,
        coordinates: [lng, lat],
      },
    });
  }

  return {
    type: "FeatureCollection" as const,
    features,
  };
}

// 200 markers - would be slow with DOM markers, but fast with layers
const pointsData = generateRandomPoints(200);

interface SelectedPoint {
  id: number;
  name: string;
  category: string;
  coordinates: [number, number];
}

function MarkersLayer() {
  const { map, isLoaded } = useMap();
  const id = useId();
  const sourceId = `markers-source-${id}`;
  const layerId = `markers-layer-${id}`;
  const [selectedPoint, setSelectedPoint] = useState<SelectedPoint | null>(
    null,
  );

  useEffect(() => {
    if (!map || !isLoaded) return;

    map.addSource(sourceId, {
      type: "geojson",
      data: pointsData,
    });

    map.addLayer({
      id: layerId,
      type: "circle",
      source: sourceId,
      paint: {
        "circle-radius": 6,
        "circle-color": "#3b82f6",
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        // add more paint properties here to customize the appearance of the markers
      },
    });

    const handleClick = (
      e: MapMouseEvent & {
        features?: MapGeoJSONFeature[];
      },
    ) => {
      if (!e.features?.length) return;

      const feature = e.features[0];
      const coords = (feature.geometry as GeoJSON.Point).coordinates as [
        number,
        number,
      ];

      setSelectedPoint({
        id: feature.properties?.id,
        name: feature.properties?.name,
        category: feature.properties?.category,
        coordinates: coords,
      });
    };

    const handleMouseEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };

    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = "";
    };

    map.on("click", layerId, handleClick);
    map.on("mouseenter", layerId, handleMouseEnter);
    map.on("mouseleave", layerId, handleMouseLeave);

    return () => {
      map.off("click", layerId, handleClick);
      map.off("mouseenter", layerId, handleMouseEnter);
      map.off("mouseleave", layerId, handleMouseLeave);

      try {
        if (map.getLayer(layerId)) map.removeLayer(layerId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
      } catch {
        // ignore cleanup errors
      }
    };
  }, [map, isLoaded, sourceId, layerId]);

  return (
    <>
      {selectedPoint && (
        <MapPopup
          longitude={selectedPoint.coordinates[0]}
          latitude={selectedPoint.coordinates[1]}
          onClose={() => setSelectedPoint(null)}
          closeOnClick={false}
          focusAfterOpen={false}
          offset={10}
          closeButton
        >
          <div className="min-w-24">
            <p className="font-medium">{selectedPoint.name}</p>
            <p className="text-muted-foreground text-sm">
              {selectedPoint.category}
            </p>
          </div>
        </MapPopup>
      )}
    </>
  );
}

export function LayerMarkersExample() {
  return (
    <div className="h-[420px] w-full">
      <Map center={[-73.98, 40.75]} zoom={11}>
        <MarkersLayer />
      </Map>
    </div>
  );
}

/////////////////// Popoup


import { Button } from "@/components/ui/button";
import { Star, Navigation, Clock, ExternalLink } from "lucide-react";
import Image from "next/image";

const places = [
  {
    id: 1,
    name: "The Metropolitan Museum of Art",
    label: "Museum",
    category: "Museum",
    rating: 4.8,
    reviews: 12453,
    hours: "10:00 AM - 5:00 PM",
    image:
      "https://images.unsplash.com/photo-1575223970966-76ae61ee7838?w=300&h=200&fit=crop",
    lng: -73.9632,
    lat: 40.7794,
  },
  {
    id: 2,
    name: "Brooklyn Bridge",
    label: "Landmark",
    category: "Landmark",
    rating: 4.9,
    reviews: 8234,
    hours: "Open 24 hours",
    image:
      "https://images.unsplash.com/photo-1496588152823-86ff7695e68f?w=300&h=200&fit=crop",
    lng: -73.9969,
    lat: 40.7061,
  },
  {
    id: 3,
    name: "Grand Central Terminal",
    label: "Transit",
    category: "Transit",
    rating: 4.7,
    reviews: 5621,
    hours: "5:15 AM - 2:00 AM",
    image:
      "https://images.unsplash.com/photo-1534430480872-3498386e7856?w=300&h=200&fit=crop",
    lng: -73.9772,
    lat: 40.7527,
  },
];

export function PopupExample() {
  return (
    <div className="h-[500px] w-full">
      <Map center={[-73.98, 40.74]} zoom={11}>
        {places.map((place) => (
          <MapMarker key={place.id} longitude={place.lng} latitude={place.lat}>
            <MarkerContent>
              {/* <div className="size-5 cursor-pointer rounded-full border-2 border-white bg-rose-500 shadow-lg transition-transform hover:scale-110" /> */}
              <SquareLetterPIcon
                // className="fill-black stroke-white dark:fill-white"
                size={28}
              />
              <MarkerLabel position="bottom">{place.label}</MarkerLabel>
            </MarkerContent>
            <MarkerPopup className="w-62 p-0">
              <div className="relative h-32 overflow-hidden rounded-t-md">
                <Image
                  fill
                  src={place.image}
                  alt={place.name}
                  className="object-cover"
                />
              </div>
              <div className="space-y-2 p-3">
                <div>
                  <p className="text-muted-foreground pb-0.5 text-[11px] font-medium tracking-wide uppercase">
                    {place.category}
                  </p>
                  <h3 className="text-foreground leading-tight font-semibold">
                    {place.name}
                  </h3>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-medium">{place.rating}</span>
                    <span className="text-muted-foreground">
                      ({place.reviews.toLocaleString()})
                    </span>
                  </div>
                </div>
                <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                  <Clock className="size-3.5" />
                  <span>{place.hours}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" className="flex-1">
                    <Navigation className="size-3.5" />
                    Directions
                  </Button>
                  <Button size="icon-sm" variant="outline">
                    <ExternalLink className="size-3.5" />
                  </Button>
                </div>
              </div>
            </MarkerPopup>
          </MapMarker>
        ))}
      </Map>
    </div>
  );
}

////////////////// Polygon


// Inline GeoJSON polygon covering a downtown area.
const area: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-122.42, 37.78],
            [-122.398, 37.785],
            [-122.392, 37.768],
            [-122.412, 37.758],
            [-122.43, 37.77],
            [-122.42, 37.78],
          ],
        ],
      },
    },
  ],
};

export function MapOverlayExample() {
  return (
    <div className="h-[420px] w-full">
      {/* Default basemap with a translucent GeoJSON polygon on top. */}
      <Map center={[-122.41, 37.772]} zoom={12}>
        <MapGeoJSON
          data={area}
          fillPaint={{ "fill-color": "#3b82f6", "fill-opacity": 0.25 }}
          linePaint={{ "line-color": "#2563eb", "line-width": 2 }}
        />
      </Map>
    </div>
  );
}

////////////////// Dot map

// import { useWorldData, type WorldData } from "@/lib/use-world-data";

// export function DotMapExample() {
//   const world = useWorldData();
//   const land = useMemo(
//     () =>
//       world && {
//         ...world,
//         features: world.features.filter(
//           (feature) => feature.properties.NAME_LONG !== "Antarctica",
//         ),
//       },
//     [world],
//   );

//   return (
//     <div className="h-[min(420px,60vw)] w-full">
//       <Map
//         blank
//         bounds={[
//           [-170, -57],
//           [180, 78],
//         ]}
//         interactive={false}
//       >
//         {land && <MapDots data={land} />}
//       </Map>
//     </div>
//   );
// }

// /////////////////// Dot map (Country Highlight)

// const colors = {
//   light: { highlight: "#171717", base: "#b5b5b5" },
//   dark: { highlight: "#d4d4d4", base: "#363636" },
// };

// export function DotMapHighlightExample() {
//   const world = useWorldData();
//   const land = useMemo(
//     () =>
//       world && {
//         ...world,
//         features: world.features.filter(
//           (feature) => feature.properties.NAME_LONG !== "Antarctica",
//         ),
//       },
//     [world],
//   );

//   return (
//     <div className="h-[min(420px,60vw)] w-full">
//       <Map
//         blank
//         bounds={[
//           [-170, -57],
//           [180, 78],
//         ]}
//         interactive={false}
//       >
//         {land && <HighlightedDots data={land} />}
//       </Map>
//     </div>
//   );
// }

// function HighlightedDots({ data }: { data: WorldData }) {
//   const { resolvedTheme } = useMap();
//   const { highlight, base } = colors[resolvedTheme];

//   return (
//     <MapDots
//       data={data}
//       paint={{
//         "fill-color": [
//           "match",
//           ["get", "ISO_A2_EH"],
//           ["US", "BR", "IN", "AU", "GB", "FR"],
//           highlight,
//           base,
//         ],
//       }}
//     />
//   );
// }

// ////////////////// Dot map (Globe)

// "use client";

// import {
//   MapArc,
// } from "@/components/ui/map";

// const cities = {
//   london: { name: "London", lng: -0.1276, lat: 51.5074 },
//   newYork: { name: "New York", lng: -74.006, lat: 40.7128 },
//   dakar: { name: "Dakar", lng: -17.4677, lat: 14.7167 },
//   nairobi: { name: "Nairobi", lng: 36.8219, lat: -1.2921 },
//   dubai: { name: "Dubai", lng: 55.2708, lat: 25.2048 },
// };

// const routes = [
//   [cities.newYork, cities.london],
//   [cities.dakar, cities.london],
//   [cities.london, cities.nairobi],
//   [cities.london, cities.dubai],
// ];

// const arcs = routes.map(([from, to]) => ({
//   id: `${from.name}-${to.name}`,
//   from: [from.lng, from.lat] as [number, number],
//   to: [to.lng, to.lat] as [number, number],
// }));

// export function DotMapGlobeExample() {
//   const world = useWorldData();

//   return (
//     <div className="h-[420px] w-full">
//       <Map
//         blank
//         projection={{ type: "globe" }}
//         center={[2, 26]}
//         zoom={1.25}
//         scrollZoom={false}
//         doubleClickZoom={false}
//         touchZoomRotate={false}
//         boxZoom={false}
//       >
//         {world && (
//           <>
//             <MapDots data={world} spacing={2} size={0.5} />
//             <MapArc
//               data={arcs}
//               curvature={0.3}
//               paint={{ "line-color": "#3b82f6", "line-opacity": 1 }}
//               interactive={false}
//             />
//           </>
//         )}
//         {Object.values(cities).map((city) => (
//           <MapMarker key={city.name} longitude={city.lng} latitude={city.lat}>
//             <MarkerContent>
//               <div className="size-2.5 rounded-full border-2 border-white bg-blue-500" />
//               <MarkerLabel position={city === cities.london ? "top" : "bottom"}>
//                 {city.name}
//               </MarkerLabel>
//             </MarkerContent>
//           </MapMarker>
//         ))}
//       </Map>
//     </div>
//   );
// }


///////////////////////////


interface SelectedPark {
  id: number;
  name: string;
  status: string;
  coordinates: [number, number];
  label: "Landmark",
  rating: number,
  reviews: number,
  hours: string,
  image: string,
  lng: number,
  lat: number,
}

function ParkMarkersLayer({
  parkPoints
}:{
  parkPoints: GeoJSON.FeatureCollection
}) {
  const { map, isLoaded } = useMap();
  const id = useId();
  const sourceId = `markers-source-${id}`;
  const layerId = `markers-layer-${id}`;
  const [selectedPoint, setSelectedPoint] = useState<SelectedPark | null>(
    null,
  );

  useEffect(() => {
    if (!map || !isLoaded) return;

    map.addSource(sourceId, {
      type: "geojson",
      data: parkPoints,
    });

    map.addLayer({
      id: layerId,
      type: "circle",
      source: sourceId,
      paint: {
        "circle-radius": 6,
        "circle-color": "#fcad03",
        "circle-stroke-width": 2,
        "circle-stroke-color": "#ffffff",
        // add more paint properties here to customize the appearance of the markers
      },
    });

    const handleClick = (
      e: MapMouseEvent & {
        features?: MapGeoJSONFeature[];
      },
    ) => {
      if (!e.features?.length) return;

      const feature = e.features[0];
      const coords = (feature.geometry as GeoJSON.Point).coordinates as [
        number,
        number,
      ];

      setSelectedPoint({
        id: feature.properties?.id,
        name: feature.properties?.name,
        status: feature.properties?.status,
        coordinates: coords,
        label: feature.properties?.label,
        rating: feature.properties?.rating,
        reviews: feature.properties?.reviews,
        hours: feature.properties?.hours,
        image: feature.properties?.image,
        lng: feature.properties?.lng,
        lat: feature.properties?.lat,
      });
    };

    const handleMouseEnter = () => {
      map.getCanvas().style.cursor = "pointer";
    };

    const handleMouseLeave = () => {
      map.getCanvas().style.cursor = "";
    };

    map.on("click", layerId, handleClick);
    map.on("mouseenter", layerId, handleMouseEnter);
    map.on("mouseleave", layerId, handleMouseLeave);

    return () => {
      map.off("click", layerId, handleClick);
      map.off("mouseenter", layerId, handleMouseEnter);
      map.off("mouseleave", layerId, handleMouseLeave);

      try {
        if (map.getLayer(layerId)) map.removeLayer(layerId);
        if (map.getSource(sourceId)) map.removeSource(sourceId);
      } catch {
        // ignore cleanup errors
      }
    };
  }, [map, isLoaded, sourceId, layerId]);

  return (
    <>
      {selectedPoint && (
        <MapPopup
          longitude={selectedPoint.coordinates[0]}
          latitude={selectedPoint.coordinates[1]}
          onClose={() => setSelectedPoint(null)}
          closeOnClick={false}
          focusAfterOpen={false}
          offset={10}
          closeButton
          className="w-62 p-0"
        >
          {/* <div className="min-w-24">
            <p className="font-medium">{selectedPoint.name}</p>
            <p className="text-muted-foreground text-sm">
              {selectedPoint.category}
            </p>
          </div> */}
          <div className="relative h-32 overflow-hidden rounded-t-md">
            <img
              // fill
              src={selectedPoint.image}
              alt={selectedPoint.name}
              className="object-cover"
            />
          </div>
          <div className="space-y-2 p-3">
            <div>
              {/* <p className="text-muted-foreground pb-0.5 text-[11px] font-medium tracking-wide uppercase">
                {selectedPoint.status}
              </p> */}
              <Badge className="pb-0.5 my-2" variant={selectedPoint.status === "Open"? "success-light": "secondary"} size="xs">
                  {selectedPoint.status}
              </Badge>
              <h3 className="text-foreground leading-tight font-semibold">
                {selectedPoint.name}
              </h3>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                <span className="font-medium">{selectedPoint.rating}</span>
                <span className="text-muted-foreground">
                  ({selectedPoint.reviews.toLocaleString()})
                </span>
              </div>
            </div>
            <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
              <Clock className="size-3.5" />
              <span>{selectedPoint.hours}</span>
            </div>
            <div className="flex gap-2 pt-1">
              <Button 
                size="sm" 
                className="flex-1 bg-[#fcad03] hover:bg-[#a88420]"
                render={<a href={`/park/${selectedPoint.id}`} />}
              >
                View
              </Button>
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" className="flex-1">
                <Navigation className="size-3.5" />
                Directions
              </Button>
              <Button size="icon-sm" variant="outline">
                <ExternalLink className="size-3.5" />
              </Button>
            </div>
          </div>
        </MapPopup>
      )}
    </>
  );
}


export function ParksMap({
  parkPoints,
  mapCenter,
  userPoint
}:{
  parkPoints: GeoJSON.FeatureCollection
  mapCenter: {latitude: number; longitude: number;}
  userPoint: {latitude: number; longitude: number;}
}) {
  const mapRef = useRef<MapRef>(null);

  useEffect(()=>{
    mapRef.current?.flyTo({ center: [mapCenter.longitude, mapCenter.latitude], zoom: 14.2 });
  }, [mapCenter])

  return (
    <div className="h-full w-full">
      {/* <Map center={[-73.98, 40.74]} zoom={11}>
        {places.map((place) => (
          <MapMarker key={place.id} longitude={place.lng} latitude={place.lat}>
            <MarkerContent>
              // <div className="size-5 cursor-pointer rounded-full border-2 border-white bg-rose-500 shadow-lg transition-transform hover:scale-110" />
              <SquareLetterPIcon
                // className="fill-blue stroke-white dark:fill-blue"
                className="stroke-[#1c30c7] dark:stroke-white"
                size={28}
              />
              <MarkerLabel position="bottom">{place.label}</MarkerLabel>
            </MarkerContent>
            <MarkerPopup className="w-62 p-0">
              <div className="relative h-32 overflow-hidden rounded-t-md">
                <Image
                  fill
                  src={place.image}
                  alt={place.name}
                  className="object-cover"
                />
              </div>
              <div className="space-y-2 p-3">
                <div>
                  <p className="text-muted-foreground pb-0.5 text-[11px] font-medium tracking-wide uppercase">
                    {place.status}
                  </p>
                  <Badge className="pb-0.5 my-2" variant={place.status === "Open"? "success-light": "secondary"} size="xs">
                      {place.status}
                  </Badge>
                  <h3 className="text-foreground leading-tight font-semibold">
                    {place.name}
                  </h3>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-medium">{place.rating}</span>
                    <span className="text-muted-foreground">
                      ({place.reviews.toLocaleString()})
                    </span>
                  </div>
                </div>
                <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                  <Clock className="size-3.5" />
                  <span>{place.hours}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <Button size="sm" className="flex-1">
                    <Navigation className="size-3.5" />
                    Directions
                  </Button>
                  <Button size="icon-sm" variant="outline">
                    <ExternalLink className="size-3.5" />
                  </Button>
                </div>
              </div>
            </MarkerPopup>
          </MapMarker>
        ))}
      </Map> */}
      <Map ref={mapRef} center={[mapCenter.longitude, mapCenter.latitude]} zoom={14.2} attributionControl={false}>
        <ParkMarkersLayer parkPoints={parkPoints} />
        {(userPoint.latitude && userPoint.longitude) && (
          <MapMarker
            longitude={userPoint.longitude}
            latitude={userPoint.latitude}
          >
            <MarkerContent>
              <div className="ring-background grid shadow-md ring-2 size-6 place-items-center rounded-full bg-emerald-500 before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-emerald-400 before:opacity-75 before:duration-1500 after:absolute after:inset-0 after:animate-ping after:rounded-full after:bg-emerald-400 after:opacity-40 after:delay-500 after:duration-1500">
                <Car className="size-3 text-white" />
              </div>
            </MarkerContent>
          </MapMarker>
        )}
      </Map>
    </div>
  );
}

///////////////////////

type RoutePosition = {
  latitude: number
  longitude: number
}

export function ReservationRouteMap({
  currentPosition,
  park
}:{
  currentPosition: RoutePosition
  park: Park
}) {
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // const start = { name: "Amsterdam", lng: 4.9041, lat: 52.3676 };
  // const end = { name: "Rotterdam", lng: 4.4777, lat: 51.9244 };

  // One color for every route: the selected one separates itself by weight and
  // opacity, not hue. Shared by the lines and the list, so a swatch always
  // matches its route.
  const routeColor = "#3b82f6";
  const inactiveOpacity = 0.35;

  console.log("currentPosition", currentPosition)

  interface RouteData {
    coordinates: [number, number][];
    duration: number; // seconds
    distance: number; // meters
  }

  function formatDuration(seconds: number): string {
    const mins = Math.round(seconds / 60);
    if (mins < 60) return `${mins} min`;
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    return `${hours}h ${remainingMins}m`;
  }

  function formatDistance(meters: number): string {
    if (meters < 1000) return `${Math.round(meters)} m`;
    return `${(meters / 1000).toFixed(1)} km`;
  }

  function formatTime(time: string): string {
    const [h, m] = time.split(":").map(Number);

    if (
      !Number.isInteger(h) || !Number.isInteger(m) ||
      h < 0 || h > 23 || m < 0 || m > 59
    ) {
      throw new Error(`Invalid time: "${time}"`);
    }

    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12; // 0 -> 12, 13 -> 1
    return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")}${period}`;
  }

  function formatTimeRange(start: string, end: string): string {
    return `${formatTime(start)} to ${formatTime(end)}`;
  }

  useEffect(() => {
    async function fetchRoutes() {
      setIsLoading(true)
      try {
        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${currentPosition.longitude},${currentPosition.latitude};${park.longitude},${park.latitude}?overview=full&geometries=geojson&alternatives=true`,
        );
        const data = await response.json();

        if (data.routes?.length > 0) {
          const routeData: RouteData[] = data.routes.map(
            (route: {
              geometry: { coordinates: [number, number][] };
              duration: number;
              distance: number;
            }) => ({
              coordinates: route.geometry.coordinates,
              duration: route.duration,
              distance: route.distance,
            }),
          );
          setRoutes(routeData);
        }
      } catch (error) {
        console.error("Failed to fetch routes:", error);
      } finally {
        setIsLoading(false);
      }
    }
    if(currentPosition.longitude && currentPosition.latitude){
      fetchRoutes();
    }
  }, [currentPosition]);

  let mapCenter: LngLatLike = [currentPosition.longitude, currentPosition.latitude]
  if(!(currentPosition.longitude && currentPosition.latitude)){
    mapCenter = [park.longitude, park.latitude]
  }

  let image
  if(park.images){
    image = park.images[0] && getFileURL(park.images[0].file_name)
  }

  let reviews_count
  if(park.reviews){
    reviews_count = park.reviews.length.toLocaleString()
  }

  return (
    <div className="relative h-[500px] w-full">
      <Map center={mapCenter} zoom={15} loading={isLoading} attributionControl={false}>
        {routes.map((route, index) => (
          <MapRoute
            key={index}
            coordinates={route.coordinates}
            active={index === selectedIndex}
            color={routeColor}
            width={5}
            opacity={inactiveOpacity}
            activeWidth={6}
            activeOpacity={1}
            onClick={() => setSelectedIndex(index)}
          />
        ))}

        {Boolean(currentPosition.longitude && currentPosition.latitude) && (
          <MapMarker longitude={currentPosition.longitude} latitude={currentPosition.latitude}>
            <MarkerContent>
              {/* <div className="border-foreground bg-background size-3.5 rounded-full border-2 shadow-md" /> */}
              <div className="ring-background grid shadow-md ring-2 size-6 place-items-center rounded-full bg-emerald-500 before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-emerald-400 before:opacity-75 before:duration-1500 after:absolute after:inset-0 after:animate-ping after:rounded-full after:bg-emerald-400 after:opacity-40 after:delay-500 after:duration-1500">
                <Car className="size-3 text-white" />
              </div>
            </MarkerContent>
          </MapMarker>
        )}

        <MapMarker longitude={park.longitude} latitude={park.latitude}>
          <MarkerContent>
            {/* <div className="bg-foreground ring-background size-3.5 rounded-full shadow-md ring-2" /> */}
            <div className="ring-background grid shadow-md ring-2 size-6 place-items-center rounded-full bg-blue-500 before:absolute before:inset-0 before:animate-ping before:rounded-full before:bg-emerald-400 before:opacity-75 before:duration-1500 after:absolute after:inset-0 after:animate-ping after:rounded-full after:bg-emerald-400 after:opacity-40 after:delay-500 after:duration-1500">
              <SquareLetterPIcon className="size-3 text-white" />
            </div>
          </MarkerContent>
        
          <MarkerPopup
            //longitude={park.longitude}
            //latitude={park.latitude}
            // onClose={() => setSelectedPoint(null)}
            closeOnClick={false}
            focusAfterOpen={false}
            offset={10}
            closeButton
            className="w-62 p-0"
          >
            {/* <div className="min-w-24">
              <p className="font-medium">{selectedPoint.name}</p>
              <p className="text-muted-foreground text-sm">
                {selectedPoint.category}
              </p>
            </div> */}
            <div className="relative h-32 overflow-hidden rounded-t-md">
              <img
                // fill
                src={image}
                alt={park.park_name}
                className="object-cover"
              />
            </div>
            <div className="space-y-2 p-3">
              <div>
                {/* <p className="text-muted-foreground pb-0.5 text-[11px] font-medium tracking-wide uppercase">
                  {selectedPoint.status}
                </p> */}
                <Badge className="pb-0.5 my-2" variant={park.status === "Open"? "success-light": "secondary"} size="xs">
                    {park.status}
                </Badge>
                <h3 className="text-foreground leading-tight font-semibold">
                  {park.park_name}
                </h3>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{park.rating}</span>
                  {Boolean(reviews_count) && (
                    <span className="text-muted-foreground">
                      ({reviews_count})
                    </span>
                  )}
                </div>
              </div>
              <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                <Clock className="size-3.5" />
                <span>{(park.opening_time && park.closing_time)? formatTimeRange(park.opening_time, park.closing_time): "Open 24 hours"}</span>
              </div>
              <div className="flex gap-2 pt-1">
                <Button 
                  size="sm" 
                  className="flex-1 bg-[#fcad03] hover:bg-[#a88420]"
                  render={<a href={`/park/${park.id}`} />}
                >
                  View
                </Button>
              </div>
              <div className="flex gap-2 pt-1">
                <Button size="sm" className="flex-1">
                  <Navigation className="size-3.5" />
                  Directions
                </Button>
                <Button size="icon-sm" variant="outline">
                  <ExternalLink className="size-3.5" />
                </Button>
              </div>
            </div>
          </MarkerPopup>
        </MapMarker>
      </Map>

      {routes.length > 0 && (
        <div
          role="radiogroup"
          aria-label="Route options"
          className="bg-background/95 border-border/50 absolute top-3 left-3 w-48 space-y-0.5 rounded-lg border p-1 shadow-lg backdrop-blur-md"
        >
          {routes.map((route, index) => {
            const isActive = index === selectedIndex;

            return (
              <button
                key={index}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors",
                  isActive ? "bg-muted" : "hover:bg-muted/50",
                )}
              >
                <span
                  className="h-4 w-0.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: routeColor,
                    opacity: isActive ? 1 : inactiveOpacity,
                  }}
                />
                <span
                  className={cn(
                    "text-sm font-medium tabular-nums",
                    !isActive && "text-muted-foreground",
                  )}
                >
                  {formatDuration(route.duration)}
                </span>
                <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                  {formatDistance(route.distance)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}