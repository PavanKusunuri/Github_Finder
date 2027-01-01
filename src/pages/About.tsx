import { Tile } from '../components/Tile'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function About() {
  useDocumentTitle('About')

  return (
    <>
      <div className="hero hero--left">
        <p className="eyebrow">Version 2.0</p>
        <h1>About this app</h1>
        <p className="lead">A fast way to search GitHub developers and understand what they work with.</p>
      </div>
      <div className="bento">
        <Tile title="Shortcuts" className="span-6">
          <p>
            <kbd>Ctrl</kbd> / <kbd>⌘</kbd> + <kbd>K</kbd> opens the command menu. Use the arrow keys and{' '}
            <kbd>Enter</kbd> to pick, <kbd>Esc</kbd> to close.
          </p>
        </Tile>
        <Tile title="Your data" className="span-6">
          <p>
            Saved and recently viewed profiles stay in this browser. Searches go straight to GitHub’s public API,
            which limits how many anonymous requests you can make.
          </p>
        </Tile>
      </div>
    </>
  )
}
