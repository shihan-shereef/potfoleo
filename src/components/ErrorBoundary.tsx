import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  name?: string;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Error caught by boundary [${this.props.name || 'Unknown'}]:`, error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="flex flex-col items-center justify-center p-8 text-white/30 text-[10px] museo-label uppercase tracking-widest border border-white/5 rounded-xl bg-white/5">
          <span>{this.props.name || '3D Section'} currently unavailable</span>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
