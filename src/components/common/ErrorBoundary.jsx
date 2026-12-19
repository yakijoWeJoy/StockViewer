import { Component } from 'react';
import { logger } from '../../services/logging/logger';

// Catches render errors anywhere below it, reports them, and shows a simple
// recovery screen instead of a blank page.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    logger.logError(error, {
      source: 'react.ErrorBoundary',
      componentStack: (info?.componentStack || '').split('\n').slice(0, 8).join('\n')
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div dir="auto" className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
          <p className="text-2xl">😕</p>
          <p className="text-lg font-semibold">משהו השתבש. Something went wrong.</p>
          <button
            className="px-4 py-2 rounded-lg bg-blue-600 text-white"
            onClick={() => window.location.reload()}
          >
            נסה שוב / Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
