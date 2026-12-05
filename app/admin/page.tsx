import { Suspense } from "react";
import Admin from "../admin-ui";
export default function Page() {
  return (
    <Suspense
      fallback={<main className="workspace">Loading management portal…</main>}
    >
      <Admin />
    </Suspense>
  );
}
