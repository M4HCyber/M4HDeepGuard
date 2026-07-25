import { Component } from "react";
import { AlertTriangle } from "lucide-react";
import Button from "./Button";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("M4HDeepGuard render error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[240px] flex flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="h-12 w-12 rounded-full bg-danger/15 flex items-center justify-center">
            <AlertTriangle className="h-6 w-6 text-danger" />
          </div>
          <div>
            <p className="font-semibold text-ink">Something went wrong</p>
            <p className="text-sm text-ink-muted mt-1">
              This section couldn't load. You can try again or refresh the page.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try again
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
