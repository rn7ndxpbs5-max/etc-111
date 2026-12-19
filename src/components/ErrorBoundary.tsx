import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Unexpected rendering error.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-slate-200 p-8">
            <p className="text-sm font-medium text-[#174A8B] mb-2">ETC</p>
            <h1 className="text-2xl font-semibold text-[#0B1F3A] mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              An unexpected error occurred while displaying this page. You can reload the application to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-medium hover:bg-[#174A8B] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
