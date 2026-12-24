import { Component } from 'react';
import { GlobalErrorFallback } from './GlobalErrorFallback.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleReload = this.handleReload.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload() {
    window.location.reload();
  }

  render() {
    if (this.state.hasError) {
      return <GlobalErrorFallback onReload={this.handleReload} />;
    }
    return this.props.children;
  }
}
