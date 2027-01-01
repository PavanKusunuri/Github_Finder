export function Crash() {
  return (
    <main className="page">
      <div className="notice" role="alert">
        <p>Something broke while showing this page.</p>
        <a className="button" href="/">
          Reload the app
        </a>
      </div>
    </main>
  )
}
