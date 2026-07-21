import { Component, type ErrorInfo, type ReactNode } from "react";
import styles from "./AppErrorBoundary.module.css";

type Props = {
  children: ReactNode;
};

type State = {
  error: Error | null;
};

export class AppErrorBoundary extends Component<Props, State> {
  state: State = {
    error: null,
  };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[WallDrop render]", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className={styles.page}>
        <span className={styles.mark} aria-hidden="true" />
        <h1>WallDrop needs to reload.</h1>
        <p>
          The interface hit an unexpected error. Your local wallpaper files
          were not deleted.
        </p>

        {import.meta.env.DEV && (
          <pre>{this.state.error.message}</pre>
        )}

        <button type="button" onClick={() => window.location.reload()}>
          Reload WallDrop
        </button>
      </main>
    );
  }
}
