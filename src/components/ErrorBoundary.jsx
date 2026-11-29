
import React from 'react';

class ErrorBoundary extends React.Component {

  constructor(props) {
    super(props);

    this.state = {
      hasError: false
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('LifeLoop Error:', error);
    console.error('Error Details:', errorInfo);
  }

  handleRefresh = () => {
    window.location.reload();
  };

  render() {

    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-green-50 p-6">

          <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full text-center">

            <div className="text-5xl mb-4">
              ⚠️
            </div>

            <h1 className="text-2xl font-bold text-green-900 mb-3">
              Something went wrong!
            </h1>

            <p className="text-gray-600 mb-6">
              LifeLoop encountered an unexpected error.
              Please refresh the application and try again.
            </p>

            <button
              onClick={this.handleRefresh}
              className="bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Refresh Application
            </button>

          </div>

        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
