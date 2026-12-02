
import React from "react";
import "./EmployeeCard.css";

function EmployeeCard({ employee }) {
  return (
    <div className="employee-card">

      {/* Employee Avatar */}
      <div className="employee-avatar">
        {employee.name.charAt(0)}
      </div>

      {/* Employee Information */}
      <div className="employee-info">

        <h3>{employee.name}</h3>

        <p className="employee-designation">
          {employee.designation}
        </p>

        <div className="employee-details">
          <p>
            <strong>Email:</strong> {employee.email}
          </p>

          <p>
            <strong>Department:</strong> {employee.department}
          </p>

          <p>
            <strong>Location:</strong> {employee.location}
          </p>
        </div>

      </div>

      {/* Employee ID */}
      <div className="employee-footer">
        <span>ID: {employee.id}</span>

        <button className="view-btn">
          View Details
        </button>
      </div>

    </div>
  );
}

export default EmployeeCard;
