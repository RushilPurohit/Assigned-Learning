import { NavLink, Link } from 'react-router-dom'
import logo from './Navbar.png'
import './Navbar.css'

function Navbar() {
  return (
    <header className="navbar">
      <Link className="navbar-logo" to="/" aria-label="EmployeeHub home">
        <img src={logo} alt="" />
        <span>Employee<span className="brand-accent">Hub</span></span>
      </Link>

      <nav aria-label="Main navigation">
        <ul className="navbar-links">
          <li>
            <NavLink to="/" end>Home</NavLink>
          </li>
          <li>
            <NavLink to="/employees">Employees</NavLink>
          </li>
          <li>
            <NavLink to="/add-employee">Add Employee</NavLink>
          </li>
        </ul>
      </nav>

      <div className="navbar-profile">
        <div className="profile-icon" aria-hidden="true">A</div>
        <span>Admin</span>
      </div>
    </header>
  )
}

export default Navbar
