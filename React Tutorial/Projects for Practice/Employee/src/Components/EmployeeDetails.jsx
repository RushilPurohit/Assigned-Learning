import './EmployeeDetails.css'

function EmployeeDetails({ employee }) {
  const details = [
    ['Email address', employee.email],
    ['Phone number', employee.phone],
    ['Department', employee.department],
    ['Designation', employee.designation],
    ['Location', employee.location],
    ['Joining date', employee.joiningDate],
    ['Monthly salary', `₹${Number(employee.salary).toLocaleString('en-IN')}`],
  ]

  return (
    <article className="employee-profile-card">
      <div className="profile-identity">
        <div className="profile-avatar" aria-hidden="true">
          {employee.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
        </div>
        <div>
          <h2>{employee.name}</h2>
          <p>{employee.designation}</p>
        </div>
        <span className="profile-employee-id">Employee ID: {employee.id}</span>
      </div>
      <dl className="profile-details">
        {details.map(([label, value]) => (
          <div className="profile-detail-row" key={label}>
            <dt>{label}</dt>
            <dd>{value || 'Not provided'}</dd>
          </div>
        ))}
      </dl>
    </article>
  )
}

export default EmployeeDetails
