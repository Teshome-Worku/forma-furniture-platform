import type { Metadata } from "next";
import { BagView } from "./bag-view";

export const metadata: Metadata = {
  title: "Shopping Bag | FORMA",
  description: "Review your selected FORMA furniture pieces.",
};

export default function BagPage() {
  return <BagView />;
}
