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
import { ResetDemoData, presentationStart } from "./presentation";
import { presentationScenarios, stakeholderEntries } from "./presentation-plan";
import { Emblem } from "./branding";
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
              <p>
                Experience CGAMS through a guided, interactive demonstration of
                its core capabilities.
              </p>
              <div className="row presentation-entry">
                <Link
                  className="button presentation-primary"
                  href={presentationStart("stakeholder")}
                >
                  <Play size={16} /> Start Stakeholder Demo
                </Link>
                <Link className="button ghost" href={presentationStart("full")}>
                  <Play size={16} /> Start Full Presentation
                </Link>
                <Link
                  className="button ghost"
                  href={presentationStart("quick")}
                >
                  Quick Presentation · 5 min
                </Link>
              </div>
              <div className="row presentation-entry-links">
                <Link href="/admin">Explore Management Portal</Link>
                <Link href="/member">Explore Mobile Member App</Link>
                <a href="#scenarios">Choose a Demo Scenario</a>
                <ResetDemoData />
              </div>
            </div>
            <div className="hero-insignia" aria-hidden="true">
              <Emblem size={250} fallback={<Compass strokeWidth={0.45} />} />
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
              <span>Stakeholder-listed districts</span>
            </div>
            <div>
              <ShieldCheck />
              <strong>Browser-local</strong>
              <span>Shared synthetic demo data</span>
            </div>
          </div>
          <section className="landing-section" id="scenarios">
            <div className="eyebrow">WALKTHROUGHS</div>
            <h2>Choose a Demo Scenario</h2>
            <div className="persona-grid scenario-picker">
              {stakeholderEntries.map((entry) => (
                <Link
                  className="persona scenario-entry"
                  key={entry.label}
                  href={presentationStart(
                    entry.scenario === 9 ? "commercial" : "stakeholder",
                    entry.scenario,
                  )}
                >
                  <div>
                    <strong>{entry.label}</strong>
                    <small>
                      {entry.role} · {entry.description}
                    </small>
                  </div>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
            <h3>Full presentation · about 15–20 minutes</h3>
            <div className="persona-grid scenario-picker">
              {presentationScenarios.map((title, index) => (
                <Link
                  className="persona"
                  key={title}
                  href={presentationStart("full", index)}
                >
                  <strong>{title}</strong>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          </section>
          <section className="landing-section">
            <h2>Individual module tutorials</h2>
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
          <details id="roles" className="advanced-roles landing-section">
            <summary>Advanced exploration · Explore CGAMS by role</summary>
            <div className="persona-grid">
              {personas.map(([title, href, Icon]) => (
                <Link className="persona" key={title} href={href}>
                  <Icon size={19} />
                  <strong>{title}</strong>
                  <ArrowRight size={16} />
                </Link>
              ))}
            </div>
          </details>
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
