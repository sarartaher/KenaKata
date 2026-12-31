import { Leaf } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4">
      <span className="flex h-12 w-12 animate-pulse items-center justify-center rounded-xl bg-accent-soft text-primary">
        <Leaf className="h-6 w-6" />
      </span>
      <p className="text-sm font-medium text-muted-foreground">Loading KrishiHaat...</p>
    </div>
  );
}
