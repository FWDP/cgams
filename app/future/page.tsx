import Link from "next/link";
import { Brand, Notice, Pill } from "../ui";

const integrations = [
  [
    "Quantum Chain",
    "Potential verifiable records and credential verification using exploratory blockchain infrastructure.",
  ],
  [
    "Stellar",
    "Potential tokenized rewards and sponsored benefit distribution using exploratory digital asset capabilities.",
  ],
  [
    "Ganap Pay",
    "Potential sponsorship payments, merchant settlement and digital payment integration.",
  ],
  [
    "Native mobile applications",
    "Potential Android and iOS applications with future push notification capabilities.",
  ],
];
export default function FuturePage() {
  return (
    <>
      <header className="sitebar">
        <div className="wrap row spread">
          <Brand />
          <Link className="button" href="/">
            Return to Demo Hub
          </Link>
        </div>
      </header>
      <main className="wrap v2-workspace stack">
        <h1>Future integrations</h1>
        <p>
          Exploratory initiatives for discussion. Partnerships and approvals
          have yet to be established.
        </p>
        <section className="v2-grid" data-present="roadmap">
          {integrations.map(([title, details]) => (
            <article className="panel stack" key={title}>
              <Pill>Future Roadmap — Not Yet Integrated</Pill>
              <h2>{title}</h2>
              <p>{details}</p>
            </article>
          ))}
        </section>
      </main>
      <Notice />
    </>
  );
}
