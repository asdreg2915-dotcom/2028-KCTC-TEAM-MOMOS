import { Suspense } from "react";
import GoalsView from "./GoalsView";

export default function Page() {
  return (
    <Suspense>
      <GoalsView />
    </Suspense>
  );
}
