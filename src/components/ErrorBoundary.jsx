import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error(error) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="grid min-h-screen place-items-center bg-pond p-8 text-center text-white">
        <div>
          <h1 className="text-4xl font-extrabold">Something went wrong</h1>
          <p className="mx-auto mt-3 max-w-md text-white/85">Please reload the page. If it keeps happening, call 09034296519 or message us on WhatsApp.</p>
          <button onClick={() => window.location.reload()} className="mt-6 min-h-12 rounded-full bg-amber px-7 font-semibold text-pond">Reload page</button>
        </div>
      </div>
    )
  }
}
