import { Suspense } from "react";
import CalendarView from "./CalendarView";

export default function CalendarPage() {
  return (
    <Suspense fallback={null}>
      <CalendarView />
    </Suspense>
  );
}
