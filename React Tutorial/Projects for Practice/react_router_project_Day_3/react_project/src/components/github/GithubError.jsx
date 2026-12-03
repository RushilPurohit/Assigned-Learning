import { Link, useRouteError } from 'react-router-dom'

export default function GithubError() {
  const error = useRouteError()
  const message = error instanceof Error ? error.message : 'The GitHub profile could not be loaded.'

  return (
    <main className="site-main page-width not-found">
      <div className="eyebrow"><span className="eyebrow-dot" />GitHub profile</div>
      <h1>Profile unavailable</h1>
      <p>{message}</p>
      <Link className="button button-secondary" to="/github">
        Try again <span aria-hidden="true">↻</span>
      </Link>
      <a className="button button-secondary" href="https://github.com/RushilPurohit" target="_blank" rel="noreferrer">
        Open GitHub directly <span aria-hidden="true">↗</span>
      </a>
    </main>
  )
}
