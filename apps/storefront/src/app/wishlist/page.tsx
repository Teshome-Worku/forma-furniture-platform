import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = {
  title: "Wishlist | FORMA",
  description: "Your saved FORMA furniture pieces.",
};

export default function WishlistPage() {
  return <WishlistView />;
}
