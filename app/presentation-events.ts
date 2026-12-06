export function presentationEvent(name: string, value?: string) {
  window.dispatchEvent(
    new CustomEvent("cgams-presentation-action", { detail: { name, value } }),
  );
}
