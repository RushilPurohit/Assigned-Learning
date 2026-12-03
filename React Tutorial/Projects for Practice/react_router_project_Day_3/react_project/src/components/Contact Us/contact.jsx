import { useState } from 'react'

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="site-main page-width page-content">
      <header className="page-heading">
        <div className="eyebrow"><span className="eyebrow-dot" />Contact</div>
        <h1 className="page-title">Let’s start a conversation.</h1>
        <p className="page-description">
          Have a question or feedback about the project? Use the form to preview
          the interaction.
        </p>
      </header>

      <section className="contact-layout">
        <aside className="contact-aside">
          <h2>Thanks for stopping by.</h2>
          <p>
            This page is part of a frontend demo. The form currently validates
            your input locally and does not send or store your message.
          </p>
          <span className="tag">Form demo · no message is sent</span>
        </aside>

        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="form-label" htmlFor="contact-name">Your name</label>
            <input
              className="form-control"
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Smith"
              required
            />
          </div>
          <div className="form-row">
            <label className="form-label" htmlFor="contact-email">Email address</label>
            <input
              className="form-control"
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="jane@example.com"
              required
            />
          </div>
          <div className="form-row">
            <label className="form-label" htmlFor="contact-message">Message</label>
            <textarea
              className="form-control"
              id="contact-message"
              name="message"
              placeholder="What would you like to share?"
              required
            />
          </div>
          <button className="button button-primary" type="submit">
            Preview form <span aria-hidden="true">→</span>
          </button>
          {submitted && (
            <p className="form-status" role="status">
              Thanks for trying the form. This demo does not send or save messages.
            </p>
          )}
          <p className="form-hint">All fields are required. Your message stays in this page.</p>
        </form>
      </section>
    </main>
  )
}
