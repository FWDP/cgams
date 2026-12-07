"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDemo, reset, getDemoState } from "./store";
import {
  presentationPlans,
  presentationScenarios,
  type PresentationContext,
  type PresentationMode,
} from "./presentation-plan";

type Session = { context: PresentationContext; done: number[] };
const initial = '{"context":{},"done":[]}';
const sessionEvent = "cgams-presentation-session";
const subscribe = (notify: () => void) => {
  window.addEventListener(sessionEvent, notify);
  return () => window.removeEventListener(sessionEvent, notify);
};
const serverSnapshot = () => initial;

export function ResetDemoData({ onReset }: { onReset?: () => void }) {
  const [restored, setRestored] = useState(false);
  return (
    <>
      <button
        className="danger"
        onClick={() => {
          if (
            !confirm(
              "Restore the original synthetic demo data in this browser? Local demo changes will be cleared.",
            )
          )
            return;
          reset();
          for (const key of Object.keys(sessionStorage))
            if (key.startsWith("cgams-presentation-"))
              sessionStorage.removeItem(key);
          window.dispatchEvent(new Event(sessionEvent));
          onReset?.();
          setRestored(true);
        }}
      >
        Reset demo data
      </button>
      {restored && (
        <span className="demo-reset-status" role="status">
          Demo dataset restored.
        </span>
      )}
    </>
  );
}

export function presentationStart(mode: PresentationMode, scenario = 0) {
  const steps = presentationPlans[mode];
  return (
    "/?present=" +
    mode +
    "&ps=" +
    Math.max(
      0,
      steps.findIndex((step) => step.scenario === scenario),
    )
  );
}

export default function Presentation() {
  const query = useSearchParams();
  const mode = query.get("present");
  if (
    mode !== "full" &&
    mode !== "quick" &&
    mode !== "stakeholder" &&
    mode !== "commercial"
  )
    return query.get("presentation") === "complete" ? (
      <div className="presentation-complete" role="status">
        CGAMS presentation complete.
      </div>
    ) : null;
  const id = query.get("session") ?? "";
  return (
    <Toolbar
      key={mode + id}
      mode={mode}
      id={id}
      index={Number(query.get("ps") ?? "0")}
    />
  );
}

function Toolbar({
  mode,
  id,
  index: requested,
}: {
  mode: PresentationMode;
  id: string;
  index: number;
}) {
  const router = useRouter();
  const state = useDemo();
  const steps = presentationPlans[mode];
  const index = Number.isInteger(requested) && steps[requested] ? requested : 0;
  const step = steps[index];
  const key = "cgams-presentation-" + id;
  const stored = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key) ?? initial,
    serverSnapshot,
  );
  const session: Session = JSON.parse(stored);
  const bar = useRef<HTMLElement>(null);
  function destination(
    position: number,
    context: PresentationContext,
    sessionId = id,
  ) {
    const path = steps[position].route(context, state);
    return (
      path +
      (path.includes("?") ? "&" : "?") +
      new URLSearchParams({
        present: mode,
        ps: String(position),
        session: sessionId,
      })
    );
  }
  function go(position: number) {
    if (position >= steps.length) {
      router.push("/?presentation=complete");
      return;
    }
    router.push(destination(position, session.context));
  }
  const startUrl = id ? "" : destination(index, {}, "");
  useEffect(() => {
    if (startUrl) router.replace(startUrl + crypto.randomUUID());
  }, [router, startUrl]);

  useEffect(() => {
    if (!id) return;
    const onAction = (raw: Event) => {
      const { name, value } = (
        raw as CustomEvent<{ name: string; value?: string }>
      ).detail;
      if (name !== step.event) return;
      const saved: Session = JSON.parse(sessionStorage.getItem(key) ?? initial);
      if (saved.done.includes(index)) return;
      if (name === "invitation-created") saved.context.invitation = value;
      if (name === "roster-submitted") saved.context.submission = value;
      if (
        name === "roster-accepted" &&
        value !== (saved.context.submission ?? "DEMO-RST-002")
      )
        return;
      if (
        name.startsWith("review-") &&
        value !== (saved.context.invitation ?? "DEMO-REVIEW")
      )
        return;
      if (
        name === "application-submitted" &&
        value !== (saved.context.invitation ?? "DEMO-2026")
      )
        return;
      if (name === "roster-accepted") saved.context.submission = value;
      saved.done.push(index);
      sessionStorage.setItem(key, JSON.stringify(saved));
      window.dispatchEvent(new Event(sessionEvent));
      // The transaction has just committed. Subsequent record lookups use the live store on its destination.
      const following = steps[index + 1];
      if (following) {
        const route = following.route(saved.context, getDemoState());
        router.push(
          route +
            (route.includes("?") ? "&" : "?") +
            new URLSearchParams({
              present: mode,
              ps: String(index + 1),
              session: id,
            }),
        );
      }
    };
    window.addEventListener("cgams-presentation-action", onAction);
    return () =>
      window.removeEventListener("cgams-presentation-action", onAction);
  }, [id, key, index, mode, router, step.event, steps]);

  const done = session.done.includes(index);
  useEffect(() => {
    if (!id) return;
    let selected: HTMLElement | undefined;
    const resize = new ResizeObserver(() => {
      document.documentElement.style.setProperty(
        "--presentation-offset",
        (bar.current?.offsetHeight ?? 0) + "px",
      );
    });
    if (bar.current) resize.observe(bar.current);
    const highlight = () => {
      const candidates = document.querySelectorAll<HTMLElement>(
        done ? "main h1" : step.target,
      );
      const next = [...candidates]
        .reverse()
        .find(
          (el) => el.getClientRects().length > 0 && !el.closest("[hidden]"),
        );
      if (next === selected) return;
      selected?.classList.remove("presentation-target");
      selected = next;
      if (next) {
        next.classList.add("presentation-target");
        next.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
      if (bar.current) bar.current.dataset.targetReady = String(Boolean(next));
    };
    const observer = new MutationObserver(highlight);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-present", "disabled", "open"],
    });
    highlight();
    return () => {
      observer.disconnect();
      resize.disconnect();
      selected?.classList.remove("presentation-target");
      document.documentElement.style.removeProperty("--presentation-offset");
    };
  }, [id, step.target, done, index]);
  if (!id) return null;

  return (
    <section
      className="presentation-bar"
      ref={bar}
      aria-label="Presentation toolbar"
    >
      <div className="presentation-inner">
        <div className="presentation-status">
          <strong>{presentationScenarios[step.scenario]}</strong>
          <span>
            Step {index + 1} of {steps.length}
          </span>
          <progress
            aria-label="Presentation progress"
            value={index + 1}
            max={steps.length}
          />
          <button className="plain" onClick={() => router.push("/")}>
            Exit presentation
          </button>
        </div>
        <div className="presentation-instruction" aria-live="polite">
          <strong>{step.title}</strong> ·{" "}
          {done ? "Completed. Select Next to continue." : step.action}
          {step.role && (
            <small>Viewing as {step.role} · Simulated access</small>
          )}
          <p className="presentation-recovery">
            If the highlighted control is missing, use{" "}
            <button
              className="plain text-link"
              onClick={() =>
                router.push(
                  destination(index, session.context) +
                    "&retry=" +
                    crypto.randomUUID(),
                )
              }
            >
              Open step screen
            </button>
            , or Skip. Use Reset demo data from the landing page to restore
            sample records.
          </p>
        </div>
        <div className="presentation-controls">
          <button className="plain" onClick={() => router.push("/#scenarios")}>
            Return to Demo Hub
          </button>
          <button disabled={index === 0} onClick={() => go(index - 1)}>
            Previous
          </button>
          <button
            className="primary"
            disabled={Boolean(step.event && !done)}
            onClick={() => go(index + 1)}
          >
            {index === steps.length - 1 ? "Finish presentation" : "Next"}
          </button>
          <button onClick={() => go(index + 1)}>Skip</button>
          <select
            aria-label="Jump to scenario"
            value={step.scenario}
            onChange={(e) =>
              go(steps.findIndex((s) => s.scenario === +e.target.value))
            }
          >
            {presentationScenarios.map(
              (name, i) =>
                steps.some((s) => s.scenario === i) && (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ),
            )}
          </select>
          <button
            onClick={() => {
              const saved: Session = JSON.parse(
                sessionStorage.getItem(key) ?? initial,
              );
              saved.done = saved.done.filter(
                (position) => steps[position].scenario !== step.scenario,
              );
              if (step.scenario === 1) delete saved.context.submission;
              if (step.scenario === 2) delete saved.context.invitation;
              sessionStorage.setItem(key, JSON.stringify(saved));
              window.dispatchEvent(new Event(sessionEvent));
              router.push(
                destination(
                  steps.findIndex((s) => s.scenario === step.scenario),
                  saved.context,
                ) +
                  "&retry=" +
                  crypto.randomUUID(),
              );
            }}
          >
            Restart scenario
          </button>
          <details>
            <summary>About this step</summary>
            <p>{step.notes}</p>
          </details>
        </div>
      </div>
    </section>
  );
}
