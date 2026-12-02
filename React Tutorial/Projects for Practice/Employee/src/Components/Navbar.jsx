import React from "react";
import logo from "./Navbar.png";
import "./Navbar.css"

function Navbar() 
{
    return(
        <nav className="navbar">

            <div className="navbar-logo">
                <img src={logo} alt="EmployeeHub logo" />
                <h2>EmployeeHub</h2>
            </div>

            <ul className="navbar-links">
                <li>
                    <a href="/">Home</a>
                </li>
                <li>
                    <a href="/">Employees</a>
                </li>
                <li>
                    <a href="/">Add Employee</a>
                </li>
                </ul>

                <div className="navbar-profile">
                    <div className="profile-icon">A</div>
                    <span>Admin</span>
                </div>

                </nav>
    );
}

export default Navbar;