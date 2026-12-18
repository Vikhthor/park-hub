"use client"

import { useCallback, useEffect, useState } from "react"
import { 
  ReservationRouteMap, 
  RouteMap, 
  RouteProgressMap,
  ParksMap
} from "@/components/map-route"
import { useAuth } from "@/components/auth-provider"
import { useWatchLocation } from "@/hooks/use-location"
import { getFileURL } from "@/hooks/use-file-upload"
import { Park, Reservation, Review } from "@/lib/types"

interface IData {
  id: string
  park_name: string
  description: string
  address: string
  city: string
  state: string
  country: string
  opening_time: string
  closing_time: string
  penalty_fee_limit: number
  latitude: number
  longitude: number
  status: string
  email: string
  phone: string
  minimum_reservation_period: number
  maximum_reservation_period: number
  is_active: boolean
  rating: number
  grace_period: number
  total_capacity: number
  available_slots: number
  grace_period_unit_type: string
  supported_vehicle_types: string
  rate: number
  unit_type: string
  overstay_penalty_rate: number
  overstay_penalty_unit_type: string
  amenities: string
  brand_icon: string
  images: {
    id: string
    file_url: string
    file_type: string
    file_name: string
  }[]
  reviews: Review[]
}

type Location = {
  latitude: number
  longitude: number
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

function generateMapPoints(parks: IData[], coordinate: Location): GeoJSON.FeatureCollection {
  const center = { lng: coordinate?.longitude, lat: coordinate?.latitude };
  const features: GeoJSON.Feature[] = [];

  parks.map((park)=>{
    features.push({
      type: "Feature" as const,
      properties: {
        id: park.id,
        name: park.park_name,
        status: park.status,
        rating: park.rating,
        reviews: park.reviews.length,
        hours: (park.opening_time && park.closing_time)? formatTimeRange(park.opening_time, park.closing_time): "Open 24 hours",
        image: park.images[0]? getFileURL(park.images[0].file_name): "https://static.vecteezy.com/system/resources/previews/029/933/959/large_2x/parking-left-sign-isolated-on-white-background-parking-sign-left-direction-vector.jpg",
        lng: park.longitude,
        lat: park.latitude,
      },
      geometry: {
        type: "Point" as const,
        coordinates: [park.longitude, park.latitude],
      },
    });
  })

  return {
    type: "FeatureCollection" as const,
    features,
  };
}

interface LocationState {
  coordinates: { latitude: number; longitude: number } | null;
  error: string | null;
}

export function ParkMap({
  parks,
  currentGeolocation,
  currentReservation
}:{
  parks: IData[]
  currentGeolocation?: Location
  currentReservation?: Reservation
}) {
  const [userLocation, setUserLocation] = useState<Location>(currentGeolocation || {
    latitude: 0,
    longitude: 0
  })
  const [centerLocation, setCenterLocation] = useState<Location>(currentGeolocation || {
    latitude: 0,
    longitude: 0
  })
  const currentLocation = useWatchLocation(currentReservation? true: false)

  const getUserLocation = useCallback(()=>{
    if(!userLocation.latitude || currentLocation.coordinates?.latitude){
      if(currentLocation.coordinates){
        setUserLocation({
          latitude: currentLocation.coordinates?.latitude,
          longitude: currentLocation.coordinates?.longitude
        })
        setCenterLocation({
          latitude: currentLocation.coordinates?.latitude,
          longitude: currentLocation.coordinates?.longitude
        })
      }
      else if(currentGeolocation){
        setUserLocation(currentGeolocation)
        setCenterLocation(currentGeolocation)
      }
      else if(parks[0]){
        setCenterLocation({
          latitude: parks[0].latitude,
          longitude: parks[0].longitude
        })
      }
    }
    return userLocation
  },[parks, currentGeolocation])

  useEffect(()=>{
    getUserLocation()
  }, [parks, currentGeolocation])

  const parkPoints = generateMapPoints(parks, userLocation)
  return (
    <div className="flex w-full min-h-[300px] flex-col gap-3">
       {currentReservation? (
        <ReservationRouteMap 
          currentPosition={userLocation}
          park={currentReservation.park}
        />
       ):(
        <ParksMap parkPoints={parkPoints} mapCenter={centerLocation} userPoint={userLocation}/>
       )}
    </div>
  )
}