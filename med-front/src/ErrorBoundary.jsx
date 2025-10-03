// src/ErrorBoundary.jsx
import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    this.setState({ error, info });
    console.error("ErrorBoundary caught:", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-red-600">Application error</h2>
          <pre className="mt-4 p-4 bg-black text-white overflow-auto" style={{whiteSpace:"pre-wrap"}}>
            {String(this.state.error && (this.state.error.stack || this.state.error))}
            {this.state.info && "\n\n" + JSON.stringify(this.state.info)}
          </pre>
          <p className="mt-4 text-sm text-gray-600">Open the browser console for more details.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
