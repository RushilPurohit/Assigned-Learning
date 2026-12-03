import { Link } from 'react-router-dom'

const destinations = [
  {
    icon: '01',
    title: 'About this project',
    description: 'A quick look at the ideas and tools behind this React Router app.',
    to: '/about',
    action: 'Explore the project',
  },
  {
    icon: '02',
    title: 'Get in touch',
    description: 'Open the contact page and try the form interaction.',
    to: '/contact',
    action: 'Visit contact',
  },
  {
    icon: '03',
    title: 'GitHub profile',
    description: 'See public profile details loaded from the GitHub API.',
    to: '/github',
    action: 'View profile',
  },
]

export default function Home() {
  return (
    <main className="site-main page-width home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A small project with room to grow
          </div>
          <h1 className="hero-title">
            Exploring the web, <span>one route at a time.</span>
          </h1>
          <p className="hero-description">
            A clean, responsive space built with React. Explore the pages,
            follow the routes, and see a little UI come together.
          </p>
          <div className="button-row">
            <Link to="/about" className="button button-primary">
              Explore the project <span aria-hidden="true">→</span>
            </Link>
            <Link to="/github" className="button button-secondary">
              GitHub profile
            </Link>
          </div>
          <div className="hero-note">
            <span className="eyebrow-dot" />
            <span><strong>Built with</strong> React, Vite &amp; React Router</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Decorative React route code sample">
          <div className="code-window">
            <div className="code-window-top">
              <span className="window-dot" />
              <span className="window-dot" />
              <span className="window-dot" />
              <span className="window-title">routes.jsx</span>
            </div>
            <div className="code-content" aria-hidden="true">
              <div className="code-row"><span className="code-number">01</span><span><span className="code-muted">const</span> <span className="code-green">routes</span> = [</span></div>
              <div className="code-row"><span className="code-number">02</span><span>  {'{'} path: <span className="code-yellow">'/'</span>,</span></div>
              <div className="code-row"><span className="code-number">03</span><span>    element: <span className="code-green">&lt;Home /&gt;</span> {'}'}</span></div>
              <div className="code-row"><span className="code-number">04</span><span>]</span></div>
              <div className="code-row"><span className="code-number">05</span><span className="code-muted">Ready when you are.</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="explore-heading">
        <div className="section-heading">
          <div>
            <div className="eyebrow">Take a look around</div>
            <h2 className="section-title" id="explore-heading">Explore the project</h2>
          </div>
          <p className="section-description">
            Each page has a purpose. Pick a route and see what’s inside.
          </p>
        </div>

        <div className="card-grid">
          {destinations.map(({ icon, title, description, to, action }) => (
            <Link className="feature-card" to={to} key={to}>
              <span className="feature-icon" aria-hidden="true">{icon}</span>
              <h3 className="feature-title">{title}</h3>
              <p className="feature-description">{description}</p>
              <span className="card-link">{action} <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
