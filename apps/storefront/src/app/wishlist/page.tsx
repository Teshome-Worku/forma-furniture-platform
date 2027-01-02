import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = {
  title: "Wishlist | ZED Furniture",
  description: "Your saved ZED Furniture pieces.",
};

export default function WishlistPage() {
  return <WishlistView />;
}
