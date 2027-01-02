import type { Metadata } from "next";
import { BagView } from "./bag-view";

export const metadata: Metadata = {
  title: "Shopping Bag | ZED Furniture",
  description: "Review your selected ZED Furniture pieces.",
};

export default function BagPage() {
  return <BagView />;
}
