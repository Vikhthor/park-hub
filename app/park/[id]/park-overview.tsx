'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { 
  Heart, 
  Star,
  CarFrontIcon,
  BusFrontIcon,
  MotorbikeIcon,
  TicketIcon,
  ThumbsUp, 
  MessageCircle, 
  Calendar,
  ArrowRight,
  Accessibility,
  Wifi,
  ShieldCheck,
  Lightbulb,
  Cctv,
  EvCharger,
  Pencil,
  ShoppingCart,
  WrenchOff,
  X,
} from 'lucide-react'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel'
import { Badge } from "@/components/reui/badge"
import { Rating } from "@/components/reui/rating"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
import { Card, CardContent } from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useParams } from "next/navigation";
import request from "@/lib/requests"
import { getFileURL } from "@/hooks/use-file-upload"
import { getCurrencyByCode } from '@/lib/country-util'

type Review = {
  id: string
  rating: number
  comment: string
  created_at: string
  created_by: {
    full_name: string
    image: string
  }
}

export interface Park {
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
  currency: string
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

// export const parkData: Park = {
//   id: 'high-tops-black',
//   name: 'Lagos City Park 1',
//   address: "404 Not found",
//   description: 'Running sneakers with thin elastic laces.',
//   status: "Open",
//   price: 450,
//   price_unit: "hour",
//   currency: '₦',
//   rating: 4,
//   available_slots: 10,
//   total_slots: 15,
//   images: [
//     {
//       id: 1,
//       src: 'https://african.land/oc-content/plugins/blog/img/blog/1096.jpg',
//       alt: 'Black technical knit fabric high-tops - View 1',
//     },
//     {
//       id: 2,
//       src: 'https://businesspost.ng/wp-content/uploads/2021/12/Car-Park-Facility.jpg',
//       alt: 'Black technical knit fabric high-tops - View 2',
//     },
//     {
//       id: 3,
//       src: 'https://services.travo.ng/wp-content/uploads/2026/07/iStock-1406358305.jpg',
//       alt: 'Black technical knit fabric high-tops - View 3',
//     },
//     {
//       id: 4,
//       src: 'https://global.ariseplay.com/amg/www.arise.tv/uploads/2021/11/MMA2-Parking.jpg',
//       alt: 'Black technical knit fabric high-tops - View 4',
//     },
//   ],
//   vehicle_types: ["car", "bus"],
//   sizes: [37, 38, 39, 40, 41],
//   colors: [
//     { name: 'White', value: '#FFFFFF' },
//     { name: 'Black', value: '#000000' },
//     { name: 'Gray', value: '#6B7280' },
//   ],
// }

export function ParkOverview() {
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(false)
  const [parkData, setParkData] = useState<Park>()
  const [selectedImage, setSelectedImage] = useState(0)
  const [supportVehicles, setSupportedVehicles] = useState<string[]>([])
  const [selectedType, setSelectedType] = useState<string>("")
  // const [selectedColor, setSelectedColor] = useState(parkData?.colors[0])
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [carouselApi, setCarouselApi] = useState<CarouselApi>()

  const loadData = useCallback(() => {
    setIsLoading(true)
    request.get(`/v1/parks/${id}`).then((resp)=>{
      setIsLoading(false)
      const vehicle_types = JSON.parse(resp.supported_vehicle_types)
      if(vehicle_types[0]){
        setSelectedType(vehicle_types[0])
      }
      setSupportedVehicles(vehicle_types)
      setParkData(resp)
    }).catch((err)=>{})
  }, []);

  useEffect(()=>{
    loadData()
  }, [])

  useEffect(() => {
    if (!carouselApi) return

    // Set carousel to the selected image
    carouselApi.scrollTo(selectedImage)

    // Update selected image when carousel changes
    const handleSelect = () => {
      const currentIndex = carouselApi.selectedScrollSnap()
      setSelectedImage(currentIndex)
    }

    carouselApi.on('select', handleSelect)
    return () => {
      carouselApi.off('select', handleSelect)
    }
  }, [carouselApi, selectedImage])

  let currencyData = getCurrencyByCode(parkData?.currency || 'NGN')
  let currencySymbol = parkData?.currency || 'NGN'
  if(currencyData){
    currencySymbol = currencyData.currency_symbol || currencySymbol
  }

  return (
    <div>
      {/* Product Details */}
      <section className='@container mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='grid grid-cols-1 gap-6 py-4 lg:grid-cols-2 lg:gap-8 lg:py-6 xl:grid-cols-3 xl:gap-12 xl:py-12'>
          {/* Product Info */}
          <div className='flex flex-col justify-between gap-6 lg:gap-8'>
            <div className='flex flex-col gap-2 lg:gap-4'>
              {/* <span className='text-sm font-semibold tracking-wide uppercase'>{parkData?.brand} —</span> */}
              <h2 className='text-xl font-bold tracking-tight text-balance lg:text-3xl'>{parkData?.park_name}</h2>
              <Badge variant={parkData?.status === "Open"? "success-light": "secondary"} size="lg">
                {parkData?.status}
              </Badge>
              <p className='text-muted-foreground text-balance'>{parkData?.address}</p>
              <p className='text-2xl font-bold tracking-tight'>
                {currencySymbol}{parkData?.rate} <span className="text-muted-foreground">/ {parkData?.unit_type}</span>
              </p>
            </div>

            {/* Thumbnails */}
            <div className='flex flex-wrap gap-4'>
              {parkData?.images.map((image, index) => (
                <div
                  key={image.id}
                  onMouseEnter={() => setSelectedImage(index)}
                  className={cn(
                    'ring-offset-background size-16 cursor-pointer overflow-hidden rounded-sm ring-offset-2 transition-all lg:size-18',
                    selectedImage === index && 'ring-foreground ring-2',
                  )}
                >
                  <img src={getFileURL(image.file_name)} alt={image.file_name} className='size-full object-cover' />
                </div>
              ))}
            </div>
          </div>

          {/* Main Image */}
          <div className='row-span-2 row-start-1 '>
            <Carousel setApi={setCarouselApi} className='w-full'>
              <CarouselContent>
                {parkData?.images.map(image => (
                  <CarouselItem key={image.id}>
                    <img src={getFileURL(image.file_name)} alt={image.file_name} className='w-full h-90 rounded-lg object-cover' />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          </div>

          {/* Product Attributes */}
          <div className='flex flex-col gap-6 lg:gap-10'>
            {/* Size Selection */}
            <div className='flex flex-col gap-2'>
              {/* <h3 className='font-bold'>Sizes</h3> */}
              <h3 className='font-bold'>Vehicle Type</h3>
              <div className='flex flex-wrap gap-3'>
                {/* {parkData?.sizes.map(size => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? 'default' : 'outline'}
                    onClick={() => setSelectedSize(size)}
                    className="h-9 px-4 py-2 size-12 cursor-pointer rounded-full p-0"
                  >
                    {size}
                  </Button>
                ))} */}
                <ToggleGroup defaultValue={[selectedType]} variant="outline">
                  {supportVehicles?.map(vehicleType => {
                    return (
                      <ToggleGroupItem 
                        value={vehicleType}
                        aria-label={vehicleType.charAt(0).toUpperCase() + vehicleType.slice(1)}
                        onClick={() => setSelectedType(vehicleType)}
                        disabled={selectedType === vehicleType}
                      >
                        {vehicleType === "Car"? (
                          <>
                            <CarFrontIcon />
                            Car
                          </>
                        ): vehicleType === "Motorcycle"? (
                          <>
                            <MotorbikeIcon/>
                            Motorbike
                          </>
                        ):(
                          <>
                            <BusFrontIcon />
                            Bus
                          </>
                        )}
                        
                      </ToggleGroupItem>
                    )
                  })}
                </ToggleGroup>
              </div>
            </div>

            {/* Color Selection */}
            <div className='flex flex-col gap-2'>
              <h3 className='font-bold'>Capacity</h3>
              <div className='flex gap-3'>
                {parkData?.total_capacity} slots ({parkData?.available_slots} left)
                {/* {parkData?.colors.map(color => (
                  <Button
                    key={color.name}
                    onClick={() => setSelectedColor(color)}
                    className={cn('h-9 px-4 py-2',
                      'ring-offset-background size-8 cursor-pointer rounded-full ring-offset-2 transition-all',
                      selectedColor.name === color.name && 'ring-foreground ring-2',
                      selectedColor.name !== color.name &&
                        ['Black', 'White'].includes(color.name) &&
                        'outline-muted outline-solid',
                    )}
                    style={{ backgroundColor: color.value }}
                    aria-label={`Select ${color.name} color`}
                  />
                ))} */}
              </div>
            </div>

            {/* Rating */}
            <div className='flex flex-col gap-2'>
              <h3 className='font-bold'>Rating</h3>
              <div className='flex gap-1'>
                {/* {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className='text-foreground size-5'
                    fill={i < parkData?.rating ? 'currentColor' : 'none'}
                  />
                ))} */}
                <Rating rating={parkData?.rating || 0} showValue={true} />
              </div>
            </div>

            {/* Action Buttons */}
            <div className='flex gap-4'>
              <Button 
                className="h-10 px-8 flex-1 cursor-pointer rounded-sm bg-[#fcad03] hover:bg-[#a88420]" 
                size='lg'
                render={(<a href={`/checkout?park-id=${parkData?.id}`}/>)}
              >
                <TicketIcon aria-hidden="true" />
                Make Reservation
              </Button>
              {/* <Button
                variant='outline'
                size='icon'
                className="size-9 rounded-full cursor-pointer"
                onClick={() => setIsWishlisted(!isWishlisted)}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <ProductOverview1ReactionToggle active={isWishlisted} icon={Heart} iconClassName='size-5' activeColorClassName='text-primary' />
              </Button> */}
            </div>
          </div>
        </div>

        <div className='justify-center'>
          <OverviewTabs parkData={parkData}/>
        </div>
      </section>
    </div>
  )
}

export default ParkOverview

interface Amenity {
  id: string
  name: string
  icon: 'Cctv' | 'ShieldCheck' | 'Accessibility' | 'EvCharger' | 'Wifi' | 'ShoppingCart' | 'WrenchOff'
}

export function OverviewTabs({parkData}:{parkData?: Park}) {

  const amenities: Amenity[] = [
    { id: '1', name: 'CCTV surveillance', icon: 'Cctv' },
    { id: '2', name: '24/7 Security', icon: 'ShieldCheck' },
    { id: '3', name: 'Accessibility Parking', icon: 'Accessibility' },
    { id: '4', name: 'EV Charging', icon: 'EvCharger' },
    { id: '5', name: 'Wifi', icon: 'Wifi' },
    { id: '6', name: 'Marketplace', icon: 'ShoppingCart' }
  ]
  const parkAmenities: Amenity[] = []
  if(parkData?.amenities){
    const supportedAmenities: string[] = JSON.parse(parkData?.amenities)
    supportedAmenities.map((amenity)=>{
      const matches = amenities.filter((item)=>{
        return item.name === amenity
      })
      if(matches[0]){
        parkAmenities.push(matches[0])
      } else {
        parkAmenities.push({ 
          id: amenity, 
          name: amenity,
          icon: 'WrenchOff' 
        })
      }
    })
  }


  // const parkData = [
  //   {
  //     type: "description",
  //     value: ""
  //   },
  //   {
  //     type: "opening_time",
  //     value: ""
  //   },
  //   {
  //     type: "closing_time",
  //     value: ""
  //   },
  //   {
  //     type: "minimum_reservation_duration",
  //     value: ""
  //   },
  //   {
  //     type: "maximum_reservation_duration",
  //     value: ""
  //   },
  //   {
  //     type: "notes",
  //     value: ""
  //   }
  // ]

  return (
    <div className="flex w-full flex-col gap-6">
      <Tabs defaultValue="overview">
        <TabsList variant="line" className="mb-3.5 w-full">
          <TabsTrigger value="overview" className="gap-2">
            Overview
            {/* <Badge variant="primary-light" size="sm">
              12
            </Badge> */}
          </TabsTrigger>
          <TabsTrigger value="amenities" className="gap-2">
            Amenities
            {/* <Badge variant="info-light" size="sm">
              3
            </Badge> */}
          </TabsTrigger>
          <TabsTrigger value="reviews" className="gap-2">
            Reviews
          </TabsTrigger>
          {/* <TabsTrigger value="spam" className="gap-2">
            Spam
            <Badge variant="destructive-light" size="sm">
              24
            </Badge>
          </TabsTrigger> */}
        </TabsList>
        <TabsContent value="overview">
          <Card>
            <CardContent>
              {parkData? (
                <Overview parkData={parkData}/>
              ):(<span>No park description.</span>)}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="amenities">
          <Card>
            <CardContent>
              {/* <div className='grid grid-cols-1 gap-6 py-4 lg:grid-cols-2 lg:gap-8 lg:py-6 xl:grid-cols-3 xl:gap-12 xl:py-12'>
                <div className='text-muted-foreground flex items-center gap-2 text-xs'>
                  <Shield className='size-4 text-green-600' aria-hidden='true' />
                  <span>SSL encrypted checkout</span>
                </div>
                <div className='text-muted-foreground flex items-center gap-2 text-xs'>
                  <Truck className='size-4 text-blue-600' aria-hidden='true' />
                  <span>Free shipping on orders over $75</span>
                </div>
                <div className='text-muted-foreground flex items-center gap-2 text-xs'>
                  <Gift className='size-4 text-purple-600' aria-hidden='true' />
                  <span>30-day return policy</span>
                </div>
              </div> */}
              {parkAmenities.length? (
                <Amenities amenities={parkAmenities}/>
              ):(<span>No amenities specified.</span>)}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="reviews">
          <Card>
            <CardContent>
              {parkData?.reviews.length? (
                <Reviews reviews={parkData.reviews}/>
              ):(<span>No reviews yet.</span>)}
            </CardContent>
          </Card>
        </TabsContent>
        {/* <TabsContent value="spam">
          <Card>
            <CardContent>24 spam messages detected.</CardContent>
          </Card>
        </TabsContent> */}
      </Tabs>
    </div>
  )
}

/////////// Reviews Tab ////////////

interface ParkData {
  pageTitle: string
  pageDescription: string
  formTitle: string
  formDescription: string
  nameLabel: string
  emailLabel: string
  reviewLabel: string
  namePlaceholder: string
  emailPlaceholder: string
  reviewPlaceholder: string
  submitButtonText: string
  submittingButtonText: string
}

export function Reviews({ reviews }: {reviews: Review[]}) {
  const [currentPage, setCurrentPage] = useState(1)
  const [isLiked, setIsLiked] = useState<Record<number, boolean>>({})
  const reviewsPerPage = 2 // Show only 2 reviews per page

  const storeData: ParkData = {
    pageTitle: 'Customer Reviews',
    pageDescription: 'Read what our customers have to say about their experience with our products and services.',
    formTitle: 'Submit Your Review',
    formDescription: 'Share your experience with our community',
    nameLabel: 'Name',
    emailLabel: 'Email',
    reviewLabel: 'Write Your Review',
    namePlaceholder: 'John Doe',
    emailPlaceholder: 'mail@example.com',
    reviewPlaceholder: 'Write here...',
    submitButtonText: 'Submit Review',
    submittingButtonText: 'Submitting...',
  }

  // Calculate pagination
  const totalPages = Math.ceil(reviews.length / reviewsPerPage)
  const currentReviews = useMemo<Review[]>(() => {
    const startIndex = (currentPage - 1) * reviewsPerPage
    const endIndex = startIndex + reviewsPerPage
    return reviews.slice(startIndex, endIndex)
  }, [currentPage, reviewsPerPage])

  return (
    <div className="mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold">{storeData.pageTitle}</h1>
        <p className="text-muted-foreground mx-auto mt-2 max-w-2xl">{storeData.pageDescription}</p>
      </div> */}

      <div className="gap-8">
        <div className="flex flex-col gap-6">
          <ScrollArea>
            {currentReviews.map(review => (
              <Card key={review.id} className="transition-all hover:shadow-md m-2">
                <CardContent>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <Avatar className="bg-muted size-12">
                        <AvatarImage src={getFileURL(review.created_by.image)} alt={review.created_by.full_name} />
                        <AvatarFallback>{review.created_by.full_name.substring(0, 2)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-medium">{review.created_by.full_name}</h3>
                        <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
                          <div className="flex" aria-label={`Rated ${review.rating} out of 5`}>
                            {Array(5)
                              .fill(0)
                              .map((_, i) => (
                                <Star
                                  key={i}
                                  className={cn(
                                    'size-4',
                                    i < review.rating
                                      ? 'fill-foreground text-foreground'
                                      : 'text-foreground fill-transparent'
                                  )}
                                />
                              ))}
                          </div>
                          <span>•</span>
                          <time
                            dateTime={new Date(review.created_at).toISOString().split('T')[0]}
                            className="flex items-center"
                          >
                            <Calendar className="me-1 size-3" />
                            {review.created_at}
                          </time>
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground mt-4">{review.comment}</p>
                  <div className="mt-4 flex gap-4">
                    {/* <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsLiked(prev => ({ ...prev, [review.id]: !prev[review.id] }))}
                      className="h-8 px-3 text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                      aria-label={`${isLiked[review.id] ? 'Unlike' : 'Like'} this review`}
                    >
                      <ReviewRating1ReactionToggle active={!!isLiked[review.id]} icon={ThumbsUp} iconClassName='size-4' activeColorClassName='text-primary' />
                      <span>{(review.likes ?? 0) + (isLiked[review.id] ? 1 : 0)}</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-3 text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
                      aria-label="View comments"
                    >
                      <MessageCircle className="size-4" />
                      <span>{review.comments}</span>
                    </Button> */}
                  </div>
                </CardContent>
              </Card>
            ))}
          </ScrollArea>
          {totalPages > 1 ? (
            <Pagination className="mt-6">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      onClick={() => setCurrentPage(i + 1)}
                      isActive={currentPage === i + 1}
                      className="cursor-pointer"
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          ) : null}
        </div>

        {/* <ReviewRating1ReviewForm storeData={storeData} /> */}
      </div>
    </div>
  )
}

////////// Amenity Tab ////////////

const amenityIcons = {
  Cctv,
  ShieldCheck,
  Accessibility,
  EvCharger,
  Wifi,
  ShoppingCart,
  WrenchOff
} as const

export function Amenities({ className, amenities }: { className?: string; amenities: Amenity[] }) {
  return (
    <section className={cn('relative w-full py-12 md:py-16 lg:py-20', className)}>
      <div className='relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        {/* <header className='mx-auto mb-12 max-w-5xl'>
          <div className='flex flex-col items-center justify-between gap-6 md:flex-row md:items-start md:text-start'>
            <div className='flex flex-col gap-4 items-center md:items-start text-center md:text-start'>
              <div className='inline-flex'>
                <span className='bg-secondary/80 text-secondary-foreground rounded-full px-4 py-1.5 text-sm font-medium'>
                  Course List
                </span>
              </div>
              <div className='flex flex-col gap-2'>
                <h2 className='text-foreground text-3xl font-bold tracking-tight md:text-4xl'>Popular Courses</h2>
                <p className='text-muted-foreground max-w-2xl'>
                  Explore our wide range of courses designed to help you achieve your learning goals.
                </p>
              </div>
            </div>
            <Button className="h-10 px-4 cursor-pointer whitespace-nowrap" size='lg'>
              View All Courses
              <ArrowRight />
            </Button>
          </div>
        </header> */}

        <div className='mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {amenities.map(amenity => {
            const Icon = amenityIcons[amenity.icon] ?? X
            return (
              <Card
                key={amenity.id}
                className='group relative overflow-hidden shadow-xs transition-all hover:shadow-md py-6 px-2'
              >
                <CardContent>
                  <div className='flex flex-col gap-4'>
                    <div className='bg-secondary/80 text-secondary-foreground flex size-12 items-center justify-center rounded-lg'>
                      <Icon className='size-5' strokeWidth={1.5} />
                    </div>
                    <div>
                      <h3 className='text-foreground text-lg font-semibold'>{amenity.name}</h3>
                      {/* <p className='text-muted-foreground text-sm'>{amenity.courses}</p> */}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </section>
  )
}

///////// Overview Tab ///////////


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

export function Overview({parkData}:{parkData: Park}) {
  return (
    <div className="mx-auto mb-auto w-full">
      <Accordion
        multiple={false}
        defaultValue={["details"]}
        className="space-y-2 border-none"
      >
        <AccordionItem
          key="park-info"
          value="park-info"
          className="border-border rounded-lg border bg-transparent px-4"
        >
          <AccordionTrigger className="items-center py-3 font-medium hover:no-underline">
            Park Overview
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground h-auto">
            {parkData.description || "No description"}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          key="details"
          value="details"
          className="border-border rounded-lg border bg-transparent px-4"
        >
          <AccordionTrigger className="items-center py-3 font-medium hover:no-underline">
            Additional Details
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground h-auto">
              <Accordion
                multiple={false}
                defaultValue={["sub-item-1"]}
                className="space-y-2 border-none"
              >
                  <AccordionItem
                    key="sub-item-1"
                    value="sub-item-1"
                    className="border-border rounded-lg border bg-transparent px-3"
                  >
                    <AccordionTrigger className="text-foreground items-center py-3 font-medium hover:no-underline">
                      Parking Hours
                    </AccordionTrigger>
                    <AccordionContent className="text-sm">
                      {(parkData.opening_time && parkData.closing_time)? (
                        <>
                          {`Opening Time: ${formatTime(parkData.opening_time)}. Closing Time ${formatTime(parkData.closing_time)}`}
                        </>
                      ):(
                        <>Open 24 hours</>
                      )}
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem
                    key="sub-item-2"
                    value="sub-item-2"
                    className="border-border rounded-lg border bg-transparent px-3"
                  >
                    <AccordionTrigger className="text-foreground items-center py-3 font-medium hover:no-underline">
                      Reservation Period
                    </AccordionTrigger>
                    <AccordionContent className="text-sm">
                      Minimum reservation period: <span>{parkData.minimum_reservation_period? `${parkData.minimum_reservation_period/60} hour(s)`: "1 hour"}.</span>
                      Maximum reservation period: <span>{parkData.maximum_reservation_period? `${parkData.maximum_reservation_period/60} hour(s)`: "Unlimited"}</span>
                    </AccordionContent>
                  </AccordionItem>
              </Accordion>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          key="policy"
          value="policy"
          className="border-border rounded-lg border bg-transparent px-4"
        >
          <AccordionTrigger className="items-center py-3 font-medium hover:no-underline">
            Parking Policy
          </AccordionTrigger>
          <AccordionContent className="text-muted-foreground h-auto">
              Vehicles parked at owners risk. No parking fee refund. Overstay penalty is NGN 50 per minute
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  )
}
