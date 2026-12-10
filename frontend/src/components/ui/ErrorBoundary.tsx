import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
  resetKey?: string
}

interface State {
  error: Error | null
}

/** Shows a friendly screen instead of a blank page if rendering crashes. */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('MovieWrap crashed while rendering', error, info.componentStack)
  }

  componentDidUpdate(previous: Props) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) {
      this.setState({ error: null })
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
          <p className="eyebrow">Something broke</p>
          <h1 className="mt-3 text-3xl font-bold text-fg">This page hit an unexpected error.</h1>
          <p className="mt-3 max-w-md text-sm text-muted">Try reloading. If it keeps happening, go back to the home page.</p>
          <div className="mt-8 flex gap-3">
            <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
              Reload page
            </button>
            <a href="/" className="btn btn-secondary">
              Go home
            </a>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
