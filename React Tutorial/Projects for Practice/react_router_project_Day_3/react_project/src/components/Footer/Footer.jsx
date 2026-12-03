import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-wrap">
        <span className="footer-brand">React Router Studio</span>
        <span>Built as a small React learning project.</span>
        <Link className="footer-link" to="/github">Find the GitHub profile ↗</Link>
      </div>
    </footer>
  )
}
