import type { Metadata } from "next";
import { CheckoutView } from "./checkout-view";

export const metadata: Metadata = {
  title: "Checkout | ZED Furniture",
  description: "Submit your furniture order request for showroom confirmation.",
};

export const instant = false;

export default function CheckoutPage() {
  return <CheckoutView />;
}
