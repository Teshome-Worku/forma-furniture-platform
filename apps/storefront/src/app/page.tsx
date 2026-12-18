import { FormaWordmark } from "@forma/ui";
import { brandColors } from "@forma/brand";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-warm-ivory text-charcoal">
      <FormaWordmark className="font-heading text-5xl" style={{ color: brandColors.walnut }} />
    </main>
  );
}
