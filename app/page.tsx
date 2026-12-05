"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Layers3,
  Play,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { Brand, Guide, Notice, personas, scenarios } from "./ui";
export default function Home() {
  const [guide, setGuide] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  return (
    <>
      <header className="sitebar">
        <div className="wrap row spread">
          <Brand />
          <div className="row">
            <a className="quiet" href="#scenarios">
              Demo scenarios
            </a>
            <Link className="button" href="/admin">
              Management portal <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap hero-inner">
            <div>
              <div className="eyebrow">
                <Compass size={16} /> INTERACTIVE CONCEPT DEMONSTRATION
              </div>
              <h1>
                Coast Guard Auxiliary
                <br />
                Management System
              </h1>
              <p>
                A centralized workspace for managing auxiliary personnel,
                organizations, training, and resources across illustrative
                districts nationwide.
              </p>
              <div className="row">
                <button
                  className="primary"
                  onClick={() => {
                    setStep(0);
                    setGuide(0);
                  }}
                >
                  <Play size={16} /> Start guided demo
                </button>
                <a className="button ghost" href="#roles">
                  Explore by role <ArrowRight size={16} />
                </a>
              </div>
            </div>
            <div className="hero-insignia" aria-hidden="true">
              <Compass strokeWidth={0.45} />
            </div>
          </div>
        </section>
        <div className="wrap">
          <div className="facts">
            <div>
              <UsersRound />
              <strong>5,000</strong>
              <span>Fictional membership records</span>
            </div>
            <div>
              <Layers3 />
              <strong>17</strong>
              <span>Illustrative auxiliary districts</span>
            </div>
            <div>
              <ShieldCheck />
              <strong>Browser-local</strong>
              <span>Shared synthetic demo data</span>
            </div>
          </div>
          <section id="roles" className="landing-section">
            <div className="eyebrow">SIMULATED ACCESS</div>
            <h2>Explore CGAMS by role</h2>
            <div className="persona-grid">
              {personas.map(([title, href, Icon]) => (
                <Link className="persona" key={title} href={href}>
                  <Icon size={19} />
                  <strong>{title}</strong>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          </section>
          <section className="landing-section" id="scenarios">
            <div className="eyebrow">WALKTHROUGHS</div>
            <h2>Guided demo scenarios</h2>
            <div className="persona-grid">
              {scenarios.map(({ title, icon: Icon }, i) => (
                <button
                  className="persona"
                  key={title}
                  onClick={() => {
                    setStep(0);
                    setGuide(i);
                  }}
                >
                  <Icon size={19} />
                  <strong>{title}</strong>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
      <Notice />
      {guide !== null && (
        <Guide
          index={guide}
          step={step}
          close={() => setGuide(null)}
          set={setStep}
        />
      )}
    </>
  );
}
