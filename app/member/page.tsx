import { Suspense } from "react";
import MemberApp from "../member-ui";
export default function Page() {
  return (
    <Suspense
      fallback={<main className="member-shell">Loading member app…</main>}
    >
      <MemberApp />
    </Suspense>
  );
}
