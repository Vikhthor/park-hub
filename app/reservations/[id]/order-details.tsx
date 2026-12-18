"use client";

import { useState, useRef, RefObject, useEffect, useMemo, useCallback, useId } from 'react'
import Logo from "@/assets/logo/logo";
import { Badge, type BadgeProps } from "@/components/reui/badge"
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowRight,
  MoveRightIcon,
  ChevronRight,
  CircleCheck,
  RouteIcon,
  CircleHelp,
  CornerUpLeft,
  CreditCard,
  Download,
  Mail,
  Package,
  PackageCheck,
  Printer,
  RotateCcw,
  CarFrontIcon,
  MotorbikeIcon,
  BusFrontIcon,
  Truck,
  TicketIcon,
  CreditCardCheckIcon,
  SquareArrowRightEnterIcon,
  SquareArrowRightExitIcon,
  type LucideIcon,
  SquareLetterPIcon,
} from "lucide-react";
import { IconTile } from "@/components/reui/icon-tile"
import {
  differenceInMinutes
} from "date-fns"
import request from "@/lib/requests"
import { formatCurrency } from '@/lib/country-util';
import { useParams } from "next/navigation";

interface Reservation {
  id: string
  park: {
    park_name: string
    address: string
  }
  access_code: string
  spot?: string
  start_time: string
  end_time: string
  in_time: string
  out_time: string
  status: "Pending" | "Parked" | "Reserved" | "Completed" | "Expired"
  payment_status: string
  rate: number
  unit_type: string
  amount: number
  overstay_fee: number
  discount_amount?: number
  discount_code?: number
  tax_amount?: number
  amount_paid: number
  vehicle: {
    license_number: string,
    vehicle_model: string,
    vehicle_color: string,
    vehicle_type: string
  },
  transaction?: {
    created_at: string
  }
  created_at: string
  created_by: {
    full_name: string
    email: string
  }
}

export type ProgressStep = {
  label: string;
  date: string;
  icon: LucideIcon;
};

const STATUS_BADGE_VARIANT = {
  "Pending": "warning-light",
  "Parked": "info-light",
  "Reserved": "info-outline",
  "Completed": "success-light",
  "Expired": "secondary"
}

// const formatCurrency = (value: number) => `$${value.toFixed(2)}`;

// const defaultProgressSteps: JourneyStep[] = [
//   { label: "Order Placed", date: "May 18, 2026 · 9:42 AM", icon: ShoppingCart },
//   { label: "Payment Authorized", date: "May 18, 2026 · 9:42 AM", icon: CreditCard },
//   { label: "Shipped", date: "May 19, 2026 · 3:18 PM", icon: Package },
//   { label: "In Transit", date: "Expected May 20 to 22", icon: Truck },
//   { label: "Delivered", date: "Estimated May 22 to 25", icon: PackageCheck },
// ];

const defaultProgressSteps: ProgressStep[] = [
  { label: "Reserved", date: "-", icon: TicketIcon },
  { label: "Payment Confirmed", date: "-", icon: CreditCardCheckIcon },
  { label: "Check In", date: "-", icon: SquareArrowRightEnterIcon },
  { label: "Check Out", date: "-", icon: SquareArrowRightExitIcon },
];

const actionRows = [
  { label: "Find Route", icon: RouteIcon, iconClassName: "bg-blue-500/10 text-blue-500" },
  // { label: "Reorder", icon: RotateCcw, iconClassName: "bg-teal-400/10 text-teal-400" },
  // { label: "Return", icon: CornerUpLeft, iconClassName: "bg-orange-400/10 text-orange-400" },
  // { label: "Get Help", icon: CircleHelp, iconClassName: "bg-sky-400/10 text-sky-400" },
];

/* Plain text rather than Intl, so the server and the browser agree. */
function formatDuration(minutes: number) {
    const hours = Math.floor(minutes / 60)
    const rest = minutes % 60
    if (hours === 0) return `${rest} min`
    return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

const dateToString = (dateStr: string)=>{
  // return new Date(dateStr).toLocaleDateString('en-CA', {timeZone: "Africa/Lagos"})
  const date = new Date(dateStr)
  const pad = (n: number) => String(n).padStart(2, "0");

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1); // getMonth() is 0-based
  const day = pad(date.getDate());

  const hours24 = date.getHours();
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12; // 0 -> 12, 13 -> 1
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day} ${pad(hours12)}:${minutes} ${period}`;
}

function formatDateTime24(dateStr: string): string {
  const date = new Date(dateStr)
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
    `${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

const OrderDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(false)
  const [activeStepIndex, setActiveStepIndex] = useState(0)
  const [progressSteps, setProgressSteps] = useState(defaultProgressSteps)
  const [reservationData, setReservationData] = useState<Reservation>()

  const loadData = useCallback(() => {
    setIsLoading(true)
    request.get(`/v1/reservations/${id}`).then((resp)=>{
      setIsLoading(false)
      if(resp.status === "Pending"){
        if(resp.payment_status === "Paid"){
          setActiveStepIndex(1)
        }
      } else if(resp.status === "Parked"){
        if(resp.out_time){
          setActiveStepIndex(3)
        } else if(resp.in_time){
          setActiveStepIndex(2)
        }
      }
      setReservationData(resp)
      setProgressSteps([
        { 
          label: "Reserved", 
          date: dateToString(resp.created_at), 
          icon: TicketIcon 
        },
        { 
          label: "Payment Confirmed", 
          date: resp.transaction? resp.transaction?.created_at :"-", 
          icon: CreditCardCheckIcon 
        },
        { 
          label: "Check In", 
          date: resp.in_time? resp.in_time: `Expected ${dateToString(resp.start_time)}`, 
          icon: SquareArrowRightEnterIcon 
        },
        { 
          label: "Check Out", 
          date: resp.out_time? resp.out_time: `Expected ${dateToString(resp.end_time)}`, 
          icon: SquareArrowRightExitIcon 
        },
      ])
    }).catch((err)=>{
      console.log(err)
    })
  }, []);

  useEffect(()=>{
    loadData()
  }, [])

  let badgeVariant: BadgeProps["variant"] = "default"
  if(reservationData){
    badgeVariant = STATUS_BADGE_VARIANT[reservationData.status] as BadgeProps["variant"] || "default"
  }

  return (
    <section className="w-full bg-background py-10 lg:py-16">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-3xl bg-muted p-3 sm:p-5">
          {/* header */}
          <div className="flex items-center justify-between">
            <Logo />
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm">
                <Download />
                <span className="hidden sm:inline">Download</span>
              </Button>
              <Button type="button" variant="outline" size="sm">
                <Mail />
                <span className="hidden sm:inline">Email</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Print receipt"
              >
                <Printer />
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            {/* KPI banner */}
            <div className="flex flex-col items-start gap-4 rounded-2xl bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="gap-1.5 rounded-full bg-teal-400/10 px-2 py-0.5 text-xs font-normal" variant={badgeVariant}>
                    <CircleCheck className="size-3" />
                    {reservationData?.status}
                  </Badge>
                  {reservationData && (
                    <span className="text-xs text-muted-foreground">
                      Reserved on {dateToString(reservationData?.created_at)}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-semibold text-foreground">
                  Access Code: {reservationData?.access_code}
                </p>
                <p className="text-sm text-muted-foreground">
                  A receipt was sent to{" "}
                  <span className="font-medium text-foreground">{reservationData?.created_by.email}</span>
                </p>
              </div>
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <p className="text-xs font-medium text-muted-foreground">
                  Total Paid
                </p>
                <p className="text-3xl font-semibold tracking-tight text-foreground">
                  {formatCurrency(reservationData?.amount_paid || 0, "NGN")}
                </p>
                {/* <p className="text-sm text-muted-foreground">
                  Visa · {cardLast4}
                </p> */}
              </div>
            </div>

            {/* order journey */}
            <div className="flex flex-col gap-5 rounded-2xl bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="text-base font-medium text-foreground">
                  Order Progress
                </p>
                {/* <Button type="button" variant="outline" size="sm">
                  Track Shipment
                  <ArrowRight />
                </Button> */}
              </div>

              {/* horizontal timeline - md and up */}
              <div className="hidden items-start justify-between md:flex">
                {progressSteps.map((step, index) => {
                  const isDone = index <= activeStepIndex;
                  const leftActive = index > 0 && index <= activeStepIndex;
                  const rightActive =
                    index < progressSteps.length - 1 && index < activeStepIndex;
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.label}
                      className="flex flex-1 flex-col items-center gap-3"
                    >
                      <div className="flex w-full items-center gap-3">
                        <div
                          className={`h-px flex-1 ${index === 0
                            ? "bg-transparent"
                            : leftActive
                              ? "bg-teal-400"
                              : "bg-border"
                            }`}
                        />
                        <div
                          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${isDone
                            ? "bg-teal-400 text-white"
                            : "bg-secondary text-muted-foreground"
                            }`}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div
                          className={`h-px flex-1 ${index === progressSteps.length - 1
                            ? "bg-transparent"
                            : rightActive
                              ? "bg-teal-400"
                              : "bg-border"
                            }`}
                        />
                      </div>
                      <div className="flex flex-col items-center gap-1 text-center">
                        <p className="text-sm font-medium text-foreground">
                          {step.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {step.date}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* vertical timeline - below md */}
              <div className="flex flex-col md:hidden">
                {progressSteps.map((step, index) => {
                  const isDone = index <= activeStepIndex;
                  const lineActive = index < activeStepIndex;
                  const Icon = step.icon;
                  const isLast = index === progressSteps.length - 1;
                  return (
                    <div key={step.label} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${isDone
                            ? "bg-teal-400 text-white"
                            : "bg-secondary text-muted-foreground"
                            }`}
                        >
                          <Icon className="size-4" />
                        </div>
                        {!isLast && (
                          <div
                            className={`my-1 w-px flex-1 ${lineActive ? "bg-teal-400" : "bg-border"
                              }`}
                          />
                        )}
                      </div>
                      <div className="flex flex-col gap-1 pb-6">
                        <p className="text-sm font-medium text-foreground">
                          {step.label}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {step.date}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* main content split */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
              <div className="flex flex-1 flex-col gap-3">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="flex flex-1 flex-col gap-3 rounded-2xl bg-card p-5">
                    <p className="text-sm font-medium text-muted-foreground">
                      Park
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <p className="text-sm font-medium text-foreground">
                        {reservationData?.park.park_name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {reservationData?.park.address}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 rounded-2xl bg-card p-5">
                    <p className="text-sm font-medium text-muted-foreground">
                      Duration
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {reservationData && (
                        <>
                          <p className="text-sm font-medium text-foreground">
                            {formatDuration(differenceInMinutes(new Date(reservationData?.end_time), new Date(reservationData?.start_time)))}
                          </p>

                          <p className="flex gap-2 text-xs text-muted-foreground">
                            {formatDateTime24(reservationData?.start_time)}
                            <MoveRightIcon className="size-4"/>
                            {formatDateTime24(reservationData?.end_time)}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-5 rounded-2xl bg-card p-5">
                  <div className="flex flex-col gap-0.5">
                    <p className="text-xs text-muted-foreground">
                      Order Details
                    </p>
                    {/* <p className="text-sm font-medium text-foreground">
                      {items.length} items
                    </p> */}
                  </div>

                  <div className="flex flex-col gap-3">
                    {/* {items.map((item) => ( */}
                      <div className="flex items-center gap-4">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="relative flex h-16 w-14 shrink-0 flex-col items-center justify-center gap-0.5 rounded-md border-2 text-[11px] font-medium transition-colors cursor-pointer hover:brightness-95">
                            <SquareLetterPIcon/>
                            {/* {reservationData?.vehicle.vehicle_type === "Bus"? (
                              <BusFrontIcon />
                            ): reservationData?.vehicle.vehicle_type === "Motorcycle"? (
                              <MotorbikeIcon />
                            ):(
                              <CarFrontIcon />
                            )} */}
                            <span>{reservationData?.spot}</span>
                          </div>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <p className="truncate text-sm font-medium text-foreground">
                              {reservationData?.spot? reservationData?.spot: "Regular Spot"}
                            </p>
                            {reservationData && (
                              <p className="truncate text-xs text-muted-foreground">
                                {formatDuration(differenceInMinutes(new Date(reservationData?.end_time), new Date(reservationData?.start_time)))}
                                <span>{` @${formatCurrency(reservationData?.rate, "NGN")}/${reservationData?.unit_type}`}</span>
                              </p>
                            )}
                          </div>
                        </div>
                        <p className="shrink-0 text-sm font-medium text-foreground">
                          {formatCurrency(reservationData?.amount || 0, "NGN")}
                        </p>
                      </div>
                    {/* ))} */}
                  </div>

                  <Separator />

                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium text-foreground">
                        {formatCurrency(reservationData?.amount || 0, "NGN")}
                      </span>
                    </div>
                    {/* <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium text-foreground">
                        {formatCurrency(reservationData?.amount || 0, "NGN")}
                      </span>
                    </div> */}
                    {Boolean(reservationData?.discount_amount) && (
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="text-muted-foreground">Discount</span>
                          {reservationData?.discount_code && (
                            <span className="rounded bg-blue-500/10 px-1.5 py-0.5 text-xs font-semibold text-blue-500">
                              {reservationData?.discount_code}
                            </span>
                          )}
                        </div>
                        <span className="font-medium text-blue-500">
                          -{formatCurrency(reservationData?.discount_amount || 0, "NGN")}
                        </span>
                      </div>
                    )}
                    {Boolean(reservationData?.overstay_fee) && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          Overstay Fee
                        </span>
                        <span className="font-medium text-foreground">
                          {formatCurrency(reservationData?.overstay_fee || 0, "NGN")}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Estimated Tax
                      </span>
                      <span className="font-medium text-foreground">
                        {formatCurrency(reservationData?.tax_amount || 0, "NGN")}
                      </span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between text-foreground">
                    <span className="text-sm font-medium">Total</span>
                    <span className="text-lg font-semibold">
                      {formatCurrency(reservationData?.amount_paid || 0, "NGN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 lg:w-80 lg:shrink-0">
                <div className="flex flex-col gap-3 rounded-2xl bg-card p-5">
                  <p className="text-sm font-medium text-muted-foreground">
                    Vehicle
                  </p>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 shrink-0 items-center justify-center shadow-xs">
                        {/* <CreditCard className="size-4 text-foreground" /> */}
                        <IconTile
                            aria-hidden="true"
                            className="border-primary/10 bg-primary/10 text-primary dark:border-primary/25 dark:bg-primary/15"
                        >
                          {reservationData?.vehicle.vehicle_type === "Bus"? (
                            <BusFrontIcon />
                          ): reservationData?.vehicle.vehicle_type === "Motorcycle"? (
                            <MotorbikeIcon />
                          ):(
                            <CarFrontIcon />
                          )}
                        </IconTile>
                      </div>
                      <div className="flex flex-col">
                        <p className="text-sm font-medium text-foreground">
                          {/* Visa · {cardLast4} */}
                          {reservationData?.vehicle.vehicle_model}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {reservationData?.vehicle.license_number}
                        </p>
                      </div>
                    </div>
                    {/* <p className="text-xs text-muted-foreground">
                      {paymentDate}
                    </p> */}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {actionRows.map((action) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={action.label}
                        type="button"
                        className="flex items-center justify-between rounded-xl bg-background p-4 text-left transition-colors hover:bg-background/80"
                      >
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex items-center justify-center rounded-lg p-2 ${action.iconClassName}`}
                          >
                            <Icon className="size-4" />
                          </div>
                          <span className="text-sm font-semibold text-foreground">
                            {action.label}
                          </span>
                        </div>
                        <ChevronRight className="size-4 text-muted-foreground" />
                      </button>
                    );
                  })}
                  <img className="rounded-xl" src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&format=svg&data=${reservationData?.access_code}`}/>
                </div>
              </div>
            </div>
          </div>

          {/* footer */}
          {/* <div className="flex items-center justify-center py-2">
            <p className="text-center text-xs text-muted-foreground/50">
              Tracking updates will be sent to{" "}
              <span className="font-medium">{email}.</span> Visit your{" "}
              <a href="#" className="underline underline-offset-2">
                order history
              </a>{" "}
              to manage this order.
            </p>
          </div> */}
        </div>
      </div>
    </section>
  );
};

export default OrderDetails;
