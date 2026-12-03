import { useState } from 'react'
import { Link } from 'react-router-dom'
import './EmployeeForm.css'

const emptyEmployee = {
  name: '',
  email: '',
  phone: '',
  department: '',
  designation: '',
  location: '',
  joiningDate: '',
  salary: '',
}

function EmployeeForm({ employee, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => ({
    ...emptyEmployee,
    ...employee,
    salary: employee?.salary ?? '',
  }))

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((currentValues) => ({ ...currentValues, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      department: values.department.trim(),
      designation: values.designation.trim(),
      location: values.location.trim(),
      salary: Number(values.salary),
    })
  }

  return (
    <form className="employee-form" onSubmit={handleSubmit}>
      <div className="form-section-heading">
        <h2>Personal &amp; work information</h2>
        <p>Fields marked with * are required.</p>
      </div>

      <div className="form-fields">
        <label className="form-field">
          <span>Full name <b>*</b></span>
          <input name="name" value={values.name} onChange={handleChange} autoComplete="name" required />
        </label>
        <label className="form-field">
          <span>Email address <b>*</b></span>
          <input name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" required />
        </label>
        <label className="form-field">
          <span>Phone number <b>*</b></span>
          <input name="phone" type="tel" value={values.phone} onChange={handleChange} autoComplete="tel" required />
        </label>
        <label className="form-field">
          <span>Department <b>*</b></span>
          <input name="department" value={values.department} onChange={handleChange} required />
        </label>
        <label className="form-field">
          <span>Designation <b>*</b></span>
          <input name="designation" value={values.designation} onChange={handleChange} required />
        </label>
        <label className="form-field">
          <span>Location <b>*</b></span>
          <input name="location" value={values.location} onChange={handleChange} required />
        </label>
        <label className="form-field">
          <span>Joining date <b>*</b></span>
          <input name="joiningDate" type="date" value={values.joiningDate} onChange={handleChange} required />
        </label>
        <label className="form-field">
          <span>Monthly salary (INR) <b>*</b></span>
          <input name="salary" type="number" min="0" step="1" value={values.salary} onChange={handleChange} required />
        </label>
      </div>

      <div className="form-actions">
        <Link className="button button-secondary" to={employee ? `/employees/${employee.id}` : '/employees'}>
          Cancel
        </Link>
        <button className="button button-primary" type="submit">{submitLabel}</button>
      </div>
    </form>
  )
}

export default EmployeeForm
