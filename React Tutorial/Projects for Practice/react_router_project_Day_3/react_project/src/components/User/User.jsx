import { Link, useParams } from 'react-router-dom'

export default function User() {
  const { id } = useParams()

  return (
    <main className="site-main page-width page-content">
      <section className="page-heading">
        <div className="eyebrow"><span className="eyebrow-dot" />Dynamic route</div>
        <h1 className="page-title">User profile</h1>
        <p className="page-description">
          This page reads the user identifier from the URL.
        </p>
      </section>
      <article className="content-card">
        <span className="eyebrow">Route parameter</span>
        <h2 style={{ marginTop: 16 }}>User: {id}</h2>
        <p>The value above comes from the <code>/user/:id</code> route.</p>
        <div className="button-row">
          <Link className="button button-secondary" to="/">Back home</Link>
        </div>
      </article>
    </main>
  )
}
