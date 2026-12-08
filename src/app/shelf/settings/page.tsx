import { Suspense } from "react";
import SettingsView from "./SettingsView";

export default function Page() {
  return (
    <Suspense>
      <SettingsView />
    </Suspense>
  );
}
