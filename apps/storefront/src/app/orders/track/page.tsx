import type { Metadata } from "next";
import { TrackOrderView } from "./track-order-view";

export const metadata: Metadata = {
  title: "Track Order | FORMA",
  description: "Check the live status of your FORMA furniture order.",
};

export const instant = false;

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawOrder = params.order;
  const initialOrderNumber = Array.isArray(rawOrder)
    ? (rawOrder[0] ?? "")
    : (rawOrder ?? "");

  return <TrackOrderView initialOrderNumber={initialOrderNumber} />;
}
