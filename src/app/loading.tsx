import { Loader2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="bg-card-bg w-full min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-twitter-blue">
        <Loader2 className="animate-spin w-10 h-10" />
      </div>
    </div>
  );
}
