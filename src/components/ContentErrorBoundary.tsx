import { Component } from 'react'
import type { ReactNode } from 'react'

interface ContentErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
}

interface ContentErrorBoundaryState {
  failed: boolean
}

export class ContentErrorBoundary extends Component<
  ContentErrorBoundaryProps,
  ContentErrorBoundaryState
> {
  override state: ContentErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ContentErrorBoundaryState {
    return { failed: true }
  }

  override componentDidCatch(error: unknown): void {
    console.error(error)
  }

  override render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
