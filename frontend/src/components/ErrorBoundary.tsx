import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: ""
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-black/40 rounded-3xl border border-red-500/20">
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle className="text-red-500" size={40} />
          </div>
          <h2 className="text-2xl font-black mb-3">Module Offline</h2>
          <p className="text-muted max-w-md mb-8">
            An unexpected error occurred in this module. The rest of the HoloMed system is still functioning.
            <br/><br/>
            <span className="text-xs text-red-300 font-mono bg-red-500/10 px-2 py-1 rounded">
              {this.state.errorMessage}
            </span>
          </p>
          <button
            className="flex items-center gap-2 px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-500 border border-red-500/50 rounded-xl font-bold transition-all"
            onClick={() => this.setState({ hasError: false, errorMessage: "" })}
          >
            <RotateCcw size={18} /> Reload Module
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
