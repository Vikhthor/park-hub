"use client"

import { useState, useCallback, useEffect } from "react"
import { ParkMap } from "./map-view"
import { ParkList } from "./list-view"
import Navbar from "@/components/navbar"
import request from "@/lib/requests"
import { useAuth } from "@/components/auth-provider"

type Review = {
  rating: number
  comment: string
}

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

export default function Page() {
  const [isLoading, setIsLoading] = useState(false)
  const {currentReservation, setCurrentReservation} = useAuth()
  const [parkData, setParkData] = useState<IData[]>([])
  const [currentGeolocation, setCurrentGeolocation] = useState<Location>()
  const [currentLocationError, setCurrentLocationError] = useState({} as {errTitle?: string, errMsg?: string})
  const [distanceRadius, setDistanceradius] = useState()
  const [orderBy, setOrderBy] = useState("nearest")
  
  const useCurrentLocation = () => {
    // 1. Check if the browser even supports Geolocation
    if (!navigator.geolocation) {
      return;
    }

    // 2. Requesting current position automatically triggers the browser permission prompt
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCurrentGeolocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        })
        setCurrentLocationError({})
      },
      (error) => {
        let errorTitle = "Location Error.";
        let errorMessage = "An unknown error occurred.";
        
        // Handle explicit error codes
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorTitle = "Permission Denied"
            errorMessage = "User denied the request for Geolocation.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorTitle = "Position Unavailable"
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorTitle = "Timeout"
            errorMessage = "The request to get user location timed out.";
            break;
        }
        setCurrentLocationError({
          errTitle: errorTitle,
          errMsg: errorMessage
        })
      },
      {
        enableHighAccuracy: true, // Uses GPS if available on mobile devices
        timeout: 10000,           // Wait up to 10 seconds
        maximumAge: 0,            // Do not use cached location data
      }
    );
  };

  const loadData = useCallback(() => {
    setIsLoading(true)
    const params = {
    //   limit: pagination.pageSize,
    //   page: pagination.pageIndex + 1,
      limit: 1000,
      latitude: currentGeolocation?.latitude,
      longitude: currentGeolocation?.longitude,
      radius: distanceRadius,
      order_by: orderBy
    }
    request.get('/v1/parks', params).then((resp)=>{
      setIsLoading(false)
      if(resp){
        setParkData(resp)
      }
    }).catch((err)=>{})
  }, [currentGeolocation]);

  useEffect(()=>{
    useCurrentLocation()
  }, [])

  useEffect(()=>{
    loadData()
  }, [currentGeolocation])

  if(currentReservation){
    const endTime = new Date(currentReservation.end_time)
    if(endTime < new Date()){
      request.get(`/v1/reservations/${currentReservation.id}`).then((resp)=>{
        setIsLoading(false)
        if(resp){
          if(["Completed", "Expired"].includes(resp.status)){
            setCurrentReservation(undefined)
          }
        }
      }).catch((err)=>{})
    }
  }

  return (
    <div className="flex flex-col gap-2 h-dvh overflow-auto">
        <Navbar/>
        <div className="grid lg:grid-cols-2 min-h-0 flex-1 overflow-auto gap-1">
            <ParkMap 
              parks={parkData} 
              currentGeolocation={currentGeolocation}
              currentReservation={currentReservation}
            />
            <div className="">
                <ParkList parks={parkData} currentReservation={currentReservation} currentLocation={currentGeolocation}/>
            </div>
        </div>
    </div>
  )
}