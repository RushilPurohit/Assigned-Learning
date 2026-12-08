import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import EmployeeCard from './EmployeeCard'
import SearchBar from './SearchBar'
import './EmployeeList.css'

function EmployeeList({ employees, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('')
  const filteredEmployees = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return employees

    return employees.filter((employee) =>
      [employee.name, employee.email, employee.department, employee.designation]
        .some((value) => value.toLowerCase().includes(query)),
    )
  }, [employees, searchTerm])

  return (
    <section className="employee-container">
      <div className="employee-heading">
        <div>
          <p className="eyebrow">PEOPLE &amp; TEAMS</p>
          <h1>Employee directory</h1>
          <p className="page-description">Find and manage everyone on your team.</p>
        </div>
        <div className="directory-summary">
          <span className="summary-number">{employees.length}</span>
          <span>Total employees</span>
        </div>
      </div>

      <div className="directory-toolbar">
        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        <Link className="button button-primary add-employee-button" to="/add-employee">
          <span aria-hidden="true">+</span> Add employee
        </Link>
      </div>

      {filteredEmployees.length > 0 ? (
        <div className="employee-grid">
          {filteredEmployees.map((employee) => (
            <EmployeeCard key={employee.id} employee={employee} onDelete={onDelete} />
          ))}
        </div>
      ) : (
        <div className="empty-state" role="status">
          <div className="empty-state-icon" aria-hidden="true">⌕</div>
          <h2>{employees.length ? 'No employees found' : 'Your directory is empty'}</h2>
          <p>
            {employees.length
              ? 'Try another name, email, department, or designation.'
              : 'Add an employee to start building your team directory.'}
          </p>
          {searchTerm && (
            <button className="button button-secondary" type="button" onClick={() => setSearchTerm('')}>
              Clear search
            </button>
          )}
        </div>
      )}
    </section>
  )
}

export default EmployeeList
