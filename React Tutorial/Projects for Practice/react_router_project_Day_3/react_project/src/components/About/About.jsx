const tools = ['React', 'Vite', 'React Router', 'Tailwind CSS']

export default function About() {
  return (
    <main className="site-main page-width page-content">
      <header className="page-heading">
        <div className="eyebrow"><span className="eyebrow-dot" />About the project</div>
        <h1 className="page-title">Simple pages. Thoughtful details.</h1>
        <p className="page-description">
          This project is a place to practice building a multi-page React
          experience: shared layouts, nested routes, responsive components,
          and data loaded from an API.
        </p>
      </header>

      <section className="content-grid" aria-label="Project details">
        <article className="content-card">
          <h2>Made to explore</h2>
          <p>
            Navigate between the home, about, contact, and GitHub pages. The
            shared header and footer keep the experience consistent while each
            route has its own content.
          </p>
        </article>
        <article className="content-card">
          <h2>The toolkit</h2>
          <p>
            The app uses a lightweight set of familiar frontend tools to
            structure the interface and handle navigation.
          </p>
          <div className="tag-list">
            {tools.map((tool) => <span className="tag" key={tool}>{tool}</span>)}
          </div>
        </article>
      </section>
    </main>
  )
}
