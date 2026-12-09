"use client";

import { useEffect, useState } from "react";

/** 몇 초마다 바뀌는 지금 시각 (방이 열려 있는지 보는 데만) */
export function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
