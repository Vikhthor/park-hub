"use client"

import { useState, useCallback, useEffect } from "react"
import { ParkMap } from "./map-view"
import { ParkList } from "./list-view"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import Navbar from "@/components/navbar"
import request from "@/lib/requests"
import { useAuth } from "@/components/auth-provider"
import { useIsMobile } from "@/hooks/use-mobile"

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
  const isMobile = useIsMobile()
  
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
        {/* <div className="grid lg:grid-cols-2 min-h-0 flex-1 overflow-auto gap-1"> */}
          <ResizablePanelGroup
            orientation={isMobile? "vertical": "horizontal"}
            className="min-h-[200px]"
          >
            <ResizablePanel defaultSize={50}>
              <ParkMap 
                parks={parkData} 
                currentGeolocation={currentGeolocation}
                currentReservation={currentReservation}
              />
            </ResizablePanel>
            <ResizableHandle className="active:bg-primary/20 before:bg-muted-foreground/20 hover:before:bg-muted-foreground/40 active:before:bg-primary transition-colors duration-200 before:pointer-events-none before:absolute before:top-1/2 before:left-1/2 before:z-10 before:h-6 before:w-1 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:transition-all before:duration-300 before:ease-[cubic-bezier(0.32,0.72,0,1)] hover:before:h-10 hover:before:w-1.5 active:before:h-20 active:before:w-1.5" />
            <ResizablePanel defaultSize={50}>
              <div className="">
                  <ParkList parks={parkData} currentReservation={currentReservation} currentLocation={currentGeolocation}/>
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        {/* </div> */}
    </div>
  )

  // return (
  //   <div className="flex flex-col gap-2 h-dvh overflow-auto">
  //       <Navbar/>
  //       <div className="grid lg:grid-cols-2 min-h-0 flex-1 overflow-auto gap-1">
  //             <ParkMap 
  //               parks={parkData} 
  //               currentGeolocation={currentGeolocation}
  //               currentReservation={currentReservation}
  //             />
  //             <div className="">
  //                 <ParkList parks={parkData} currentReservation={currentReservation} currentLocation={currentGeolocation}/>
  //             </div>
  //       </div>
  //   </div>
  // )
}