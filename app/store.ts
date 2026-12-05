"use client";
import { useSyncExternalStore } from "react";
import { seed, type State } from "./model";
const key = "cgams-state-v1";
const initial = seed();
let snapshot = initial;
let raw: string | null | undefined;
const listeners = new Set<() => void>();
function read() {
  const value = localStorage.getItem(key);
  if (value !== raw) {
    raw = value;
    try {
      const parsed = value ? JSON.parse(value) : null;
      snapshot = parsed?.version === 1 ? parsed : initial;
    } catch {
      snapshot = initial;
    }
  }
  return snapshot;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
export function useDemo() {
  return useSyncExternalStore(subscribe, read, () => initial);
}
export function update(mutate: (state: State) => State) {
  const next = mutate(read());
  const encoded = JSON.stringify(next);
  localStorage.setItem(key, encoded);
  raw = encoded;
  snapshot = next;
  listeners.forEach((listener) => listener());
}
export function reset() {
  localStorage.removeItem(key);
  listeners.forEach((listener) => listener());
}
