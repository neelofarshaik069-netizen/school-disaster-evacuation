import { Component } from 'react'

/**
 * Catches unexpected runtime rendering errors and provides a safe recovery action.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    }
  }

  handleRecover = () => {
    this.setState({ hasError: false, errorMessage: '' })
    window.location.assign('/')
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-fallback" role="alert">
          <div className="surface-card error-boundary-card">
            <span className="badge badge--danger">INTERFACE RECOVERY</span>
            <h1>Something went wrong</h1>
            <p className="muted-text">{this.state.errorMessage}</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={this.handleRecover}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
