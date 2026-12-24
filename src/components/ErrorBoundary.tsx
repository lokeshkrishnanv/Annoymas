import { Component, type ReactNode } from 'react';

interface State {
  error: Error | null;
}

/* The jammed press: last line of defence when a render throws. Deliberately independent of the engine. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-screen place-items-center bg-night p-6">
        <div className="paper-ruled w-full max-w-md bg-ivory p-8 text-center text-cocoa" style={{ boxShadow: 'var(--shadow-paper)' }}>
          <p className="font-fell-sc text-lg text-brick">Stop press</p>
          <h1 className="font-fell text-display-l mt-2 text-cocoa">The press has jammed for real.</h1>
          <p className="font-sans mt-3 text-base">Reload the page.</p>
          <button
            type="button"
            className="font-wood rounded-plate mt-6 min-h-11 bg-red px-6 py-3 text-lg text-ivory"
            style={{ boxShadow: 'var(--shadow-press)' }}
            onClick={() => window.location.reload()}
          >
            RELOAD
          </button>
        </div>
      </div>
    );
  }
}
