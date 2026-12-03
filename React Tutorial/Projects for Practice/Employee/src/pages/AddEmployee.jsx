import { useNavigate, useParams } from 'react-router-dom'
import EmployeeForm from '../Components/EmployeeForm'

function AddEmployee({ employees = [], onSave }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const employee = id
    ? employees.find((item) => String(item.id) === id)
    : undefined
  const isEditing = Boolean(id)

  const handleSave = (values) => {
    if (isEditing && !employee) return

    onSave(isEditing ? { ...values, id: employee.id } : values)
    navigate(isEditing ? `/employees/${employee.id}` : '/employees')
  }

  if (isEditing && !employee) {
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
      <div className="form-page-heading">
        <p className="eyebrow">{isEditing ? 'EMPLOYEE DETAILS' : 'PEOPLE & TEAMS'}</p>
        <h1>{isEditing ? 'Edit employee' : 'Add an employee'}</h1>
        <p>{isEditing ? 'Update this employee’s information.' : 'Add a new member to your team directory.'}</p>
      </div>
      <EmployeeForm
        key={employee?.id ?? 'new'}
        employee={employee}
        onSubmit={handleSave}
        submitLabel={isEditing ? 'Save changes' : 'Add employee'}
      />
    </section>
  )
}

export default AddEmployee
