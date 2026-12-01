/// <reference lib="webworker" />
import { computeSdf } from "@/lib/sdf";

// one job per message: the logo's RGBA bytes in, its distance field out (moved back, not copied)
self.onmessage = (e: MessageEvent<{ alpha: Uint8ClampedArray; size: number }>) => {
  const sdf = computeSdf(e.data.alpha, e.data.size);
  (self as unknown as Worker).postMessage(sdf, [sdf.buffer]);
};
