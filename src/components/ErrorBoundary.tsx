import { Component, type ReactNode } from "react";

interface Props  { children: ReactNode; }
interface State  { hasError: boolean; message: string; }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(err: Error): State {
    return { hasError: true, message: err.message };
  }

  componentDidCatch(err: Error, info: { componentStack: string }) {
    console.error("[ClarityAir] Unhandled error:", err, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen bg-[#080c10] text-slate-100 flex flex-col items-center justify-center gap-6 p-8">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-3xl">
          ⚠
        </div>
        <div className="text-center max-w-md">
          <h1 className="font-display text-xl font-bold text-red-400 mb-2">
            Something went wrong
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed">
            The dashboard encountered an unexpected error. Please try refreshing the page.
          </p>
          {this.state.message && (
            <pre className="mt-4 text-xs text-left bg-slate-900 border border-slate-800 rounded-xl p-4 text-red-300 overflow-auto max-h-40">
              {this.state.message}
            </pre>
          )}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-semibold hover:bg-cyan-500/20 transition-colors"
        >
          Reload Dashboard
        </button>
      </div>
    );
  }
}
