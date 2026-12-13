// import React, { useState } from "react";

// // Define structured states for the response
// interface LocationState {
//   loading: boolean;
//   coordinates: { latitude: number; longitude: number } | null;
//   error: string | null;
// }

// export default function App() {
//   const [location, setLocation] = useState<LocationState>({
//     loading: false,
//     coordinates: null,
//     error: null,
//   });

//   const getLocation = () => {
//     // 1. Check if the browser even supports Geolocation
//     if (!navigator.geolocation) {
//       setLocation({
//         loading: false,
//         coordinates: null,
//         error: "Geolocation is not supported by your browser.",
//       });
//       return;
//     }

//     setLocation((prev) => ({ ...prev, loading: true, error: null }));

//     // 2. Requesting current position automatically triggers the browser permission prompt
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         setLocation({
//           loading: false,
//           coordinates: {
//             latitude: position.coords.latitude,
//             longitude: position.coords.longitude,
//           },
//           error: null,
//         });
//       },
//       (error) => {
//         let errorMessage = "An unknown error occurred.";
        
//         // Handle explicit error codes
//         switch (error.code) {
//           case error.PERMISSION_DENIED:
//             errorMessage = "User denied the request for Geolocation.";
//             break;
//           case error.POSITION_UNAVAILABLE:
//             errorMessage = "Location information is unavailable.";
//             break;
//           case error.TIMEOUT:
//             errorMessage = "The request to get user location timed out.";
//             break;
//         }

//         setLocation({
//           loading: false,
//           coordinates: null,
//           error: errorMessage,
//         });
//       },
//       {
//         enableHighAccuracy: true, // Uses GPS if available on mobile devices
//         timeout: 10000,           // Wait up to 10 seconds
//         maximumAge: 0,            // Do not use cached location data
//       }
//     );
//   };

//   return (
//     <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
//       <h2>React Geolocation Example</h2>
//       <button onClick={getLocation} disabled={location.loading}>
//         {location.loading ? "Requesting Permission..." : "Get My Location"}
//       </button>

//       <div style={{ marginTop: "20px" }}>
//         {location.coordinates && (
//           <p>
//             ✅ <strong>Success!</strong> <br />
//             Latitude: {location.coordinates.latitude} <br />
//             Longitude: {location.coordinates.longitude}
//           </p>
//         )}

//         {location.error && (
//           <p style={{ color: "red" }}>
//             ❌ <strong>Error:</strong> {location.error}
//           </p>
//         )}
//       </div>
//     </div>
//   );
// }

// ///////////////
// // Proactive Status Checking (Optional)If you want to check if a user has already granted or denied permission before firing the browser dialog, you can inspect navigator.permissions using the Permissions Query Web API

// navigator.permissions.query({ name: "geolocation" }).then((result) => {
//   if (result.state === "granted") {
//     // Permission already allowed, you can fetch location automatically
//   } else if (result.state === "prompt") {
//     // Permission hasn't been asked yet
//   } else if (result.state === "denied") {
//     // User blocked permission. They will have to reset it in browser settings manually
//   }
// });

// UX Best Practice: Because you cannot re-trigger the native prompt if a user clicks "Deny", consider showing an explanatory custom modal (e.g., "We use your location to find nearby stores") right before executing getLocation(). This prevents accidental blocks.





import { useState, useEffect, useRef } from "react";

interface LocationState {
  coordinates: { latitude: number; longitude: number } | null;
  error: string | null;
}

export function useWatchLocation(isTracking: boolean) {
  const [location, setLocation] = useState<LocationState>({
    coordinates: null,
    error: null,
  });
  
  // Track the active watcher ID so we can clear it safely
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    // If tracking is disabled or geolocation isn't supported, do nothing
    if (!isTracking) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!navigator.geolocation) {
      setLocation((prev) => ({ ...prev, error: "Geolocation not supported." }));
      return;
    }

    // Start watching position
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          error: null,
        });
      },
      (error) => {
        let errorMessage = "An unknown error occurred.";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = "Location permission denied.";
        }
        setLocation((prev) => ({ ...prev, error: errorMessage }));
      },
      {
        enableHighAccuracy: true, // Forces high-power GPS mode (ideal for tracking)
        timeout: 15000,           // Maximum time allowed to wait for each update
        maximumAge: 0,            // Do not use cached updates
      }
    );

    // Cleanup: Clear the watcher if the component unmounts or tracking stops
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isTracking]);

  return location;
}

// https://www.google.com/maps/dir/?api=1&destination=LAT,LNG&travelmode=driving
// e.g https://www.google.com/maps/dir/?api=1&destination=6.5244,3.3792&travelmode=driving
