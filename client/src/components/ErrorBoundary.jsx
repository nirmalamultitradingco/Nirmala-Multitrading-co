/**
 * @file ErrorBoundary.jsx
 * @description React Error Boundary catching unexpected render crashes and presenting a branded reload/home recovery screen.
 */
import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error, info) {
    if (typeof console !== 'undefined' && console.error) {
      console.error('NMC UI ErrorBoundary caught:', error, info?.componentStack);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f7f4ec] text-[#16241c] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl border border-[#e3decf] bg-white p-8 text-center shadow-xl">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-white p-2 shadow-md ring-2 ring-[#c6912e]/40">
              <img
                src="/NMC logo.png"
                alt="Nirmala Multi Trading Co."
                className="h-full w-full object-contain"
              />
            </div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#c6912e]">
              Nirmala Multi Trading Co.
            </p>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-[#16382b]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#16241c]/70 leading-relaxed">
              We hit a temporary hiccup while displaying this page. Reloading usually resolves it right away.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="rounded-full bg-[#16382b] px-5 py-2.5 text-xs font-bold text-[#f7f4ec] shadow transition hover:bg-[#1e4d3b]"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="rounded-full border border-[#16382b]/25 px-5 py-2.5 text-xs font-bold text-[#16382b] transition hover:bg-[#16382b]/5"
              >
                Go to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
