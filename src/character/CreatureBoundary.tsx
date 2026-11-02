import { Component, type ReactNode } from 'react'
import type { BodyType } from '../core/types'

interface Props { body: BodyType | null; children: ReactNode }
interface State { failed: boolean }

export class CreatureBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidUpdate(prev: Props) {
    if (prev.body !== this.props.body && this.state.failed) this.setState({ failed: false })
  }

  render() {
    if (this.state.failed) {
      return (
        <img
          className="creature creature-fallback"
          src={`${import.meta.env.BASE_URL}fallback/${this.props.body ?? 'blob'}.svg`}
          alt="Your creature (simple picture)"
        />
      )
    }
    return this.props.children
  }
}
