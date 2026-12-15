"use client";

import { useEffect } from "react";
import { recordRecentCalculatorId } from "@/lib/storage/browser-storage";

interface RecordVisitProps {
  calculatorId: string;
}

export function RecordVisit({ calculatorId }: RecordVisitProps) {
  useEffect(() => {
    recordRecentCalculatorId(calculatorId);
  }, [calculatorId]);

  return null;
}
