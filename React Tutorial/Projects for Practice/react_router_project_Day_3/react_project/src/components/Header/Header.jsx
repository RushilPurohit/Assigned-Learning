import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/github', label: 'GitHub' },
]

export default function Header() {
  return (
    <header className="site-header">
      <nav className="nav-wrap" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="React Router Studio home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span className="brand-copy">
            <span className="brand-name">React Router Studio</span>
            <span className="brand-caption">A small web project</span>
          </span>
        </Link>

        <div className="nav-links">
          {links.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {label}
            </NavLink>
          ))}
        </div>

        <Link to="/contact" className="nav-cta">
          Say hello <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  )
}
