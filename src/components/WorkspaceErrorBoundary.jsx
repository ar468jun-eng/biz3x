import React from "react";

export default class WorkspaceErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error, info) {
    console.error("Biz3X workspace rendering error:", error, info);
  }
  render() {
    if (this.state.failed) {
      return (
        <main className="biz-dashboard-loading" role="alert">
          <section className="biz-dashboard-message">
            <strong>Your workspace hit a display error.</strong>
            <p>Your account data has not been deleted. Reload the workspace to try again. If the problem continues, contact Biz3X support.</p>
            <button type="button" onClick={() => window.location.reload()}>Reload workspace</button>
            <a href="mailto:biz3xofficial@gmail.com">Contact Biz3X support</a>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
