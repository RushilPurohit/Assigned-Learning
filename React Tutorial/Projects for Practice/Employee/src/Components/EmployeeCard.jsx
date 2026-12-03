import { Link } from 'react-router-dom'
import './EmployeeCard.css'

function EmployeeCard({ employee, onDelete }) {
  const initials = employee.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')

  const handleDelete = () => {
    if (window.confirm(`Delete ${employee.name} from the employee directory?`)) {
      onDelete(employee.id)
    }
  }

  return (
    <article className="employee-card">
      <div className="employee-card-top">
        <div className="employee-avatar" aria-hidden="true">{initials}</div>
        <span className="employee-id">ID: {employee.id}</span>
      </div>
      <div className="employee-info">
        <h2>{employee.name}</h2>
        <p className="employee-designation">{employee.designation}</p>
        <div className="employee-details">
          <p><strong>Email</strong><span>{employee.email}</span></p>
          <p><strong>Department</strong><span>{employee.department}</span></p>
          <p><strong>Location</strong><span>{employee.location}</span></p>
        </div>
      </div>
      <div className="employee-actions">
        <Link className="button button-primary" to={`/employees/${employee.id}`}>View details</Link>
        <Link className="button button-secondary" to={`/employees/${employee.id}/edit`}>Edit</Link>
        <button className="button button-danger" type="button" onClick={handleDelete}>Delete</button>
      </div>
    </article>
  )
}

export default EmployeeCard
