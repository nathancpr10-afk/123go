import { Component, type ReactNode } from "react";
import { reportError } from "../lib/crash";

/** Évite l'écran blanc : un plantage d'affichage propose de recharger. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    reportError("render", error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-6 text-center">
        <h1 className="font-display text-2xl font-bold">Oups, quelque chose a coincé</h1>
        <p className="mt-2 text-muted">L'erreur a été signalée. Recharge la page pour continuer.</p>
        <button
          type="button"
          onClick={() => { window.location.hash = "#/"; window.location.reload(); }}
          className="mt-5 h-12 rounded-full bg-brand px-6 font-bold text-white"
        >
          Recharger
        </button>
      </div>
    );
  }
}
