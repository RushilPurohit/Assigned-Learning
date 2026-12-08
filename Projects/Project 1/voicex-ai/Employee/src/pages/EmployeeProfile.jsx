import { Link, useNavigate, useParams } from 'react-router-dom'
import EmployeeDetails from '../Components/EmployeeDetails'
import '../Components/EmployeeForm.css'

function EmployeeProfile({ employees }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const employee = employees.find((item) => String(item.id) === id)

  if (!employee) {
    return (
      <section className="form-page">
        <div className="empty-state" role="status">
          <h2>Employee not found</h2>
          <p>This employee may have been removed from the directory.</p>
          <button className="button button-primary" type="button" onClick={() => navigate('/employees')}>
            Back to employees
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="form-page">
      <div className="profile-page-heading">
        <Link className="back-link" to="/employees">← Back to employees</Link>
        <div className="profile-heading-row">
          <div>
            <p className="eyebrow">EMPLOYEE PROFILE</p>
            <h1>Employee details</h1>
          </div>
          <Link className="button button-secondary" to={`/employees/${employee.id}/edit`}>Edit employee</Link>
        </div>
      </div>
      <EmployeeDetails employee={employee} />
    </section>
  )
}

export default EmployeeProfile
