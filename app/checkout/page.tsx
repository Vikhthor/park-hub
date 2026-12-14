"use client"

import CheckoutForm from "./checkout";
import Navbar from "@/components/navbar"
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div>
          <Navbar/>
          <CheckoutForm/>
      </div>
    </Suspense>
  );
}