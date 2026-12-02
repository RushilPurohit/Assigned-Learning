
import React, { useState } from "react";

import employees from "../data/employees";

import EmployeeCard from "./EmployeeCard";
import SearchBar from "./SearchBar";

import "./EmployeeList.css";

function EmployeeList() {
    const [searchTerm, setSearchTerm] = useState("");
  return (
    <div className="employee-container">

      {/* Page Heading */}
      <div className="employee-heading">
        <div>
          <h1>Employee Directory</h1>
          <p>Manage and view all your employees.</p>
        </div>

        <span className="employee-count">
          Total Employees: {employees.length}
        </span>
      </div>

      {/* Employee Cards */}
      <div className="employee-grid">

        {employees.map((employee) => (
          <EmployeeCard
            key={employee.id}
            employee={employee}
          />
        ))}

      </div>

    </div>
  );
}

export default EmployeeList;
