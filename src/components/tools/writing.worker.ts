import { writingStats } from "@/calculators/education/writing";

self.onmessage = (event: MessageEvent<string>) => {
  self.postMessage(writingStats(event.data));
};
