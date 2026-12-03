import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="site-main not-found">
      <div className="eyebrow"><span className="eyebrow-dot" />404 · Page not found</div>
      <h1>That route doesn’t exist.</h1>
      <p>Let’s get you back to a page that does.</p>
      <Link className="button button-primary" to="/">Back to home</Link>
    </main>
  )
}
