import { Component, type ReactNode } from 'react'

/**
 * Contains a decorative or enhanced component: if it throws (no WebGL, a lost
 * GPU context, a driver bug), render the fallback instead of taking the whole
 * page down with it.
 */
export class EffectBoundary extends Component<
  { fallback?: ReactNode; onError?: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError?.()
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
