
type Vehicle = {
    id?: string
    vehicle_model: string
    vehicle_type: string
    vehicle_color: string
}

interface User {
    id?: string
    first_name?: string
    last_name?: string
    full_name?: string
    image?: string
    email?: string
    phone?: string
    vehicle?: Vehicle
}

type Review = {
  rating: number
  comment: string
}

interface Park {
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

interface Reservation {
  id: string
  park: Park
  access_code: string
  start_time: string
  end_time: string
  status: "Pending" | "Parked" | "Reserved" | "Completed" | "Expired"
  vehicle: {
    license_number: string,
    vehicle_model: string,
    vehicle_color: string,
    vehicle_type: string
  }
}

export type {Park, Reservation, Review, User}