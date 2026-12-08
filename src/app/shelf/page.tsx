import { Suspense } from "react";
import ShelfView from "./ShelfView";

export default function ShelfPage() {
  return (
    <Suspense>
      <ShelfView />
    </Suspense>
  );
}
