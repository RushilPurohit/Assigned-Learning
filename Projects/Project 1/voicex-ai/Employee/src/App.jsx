import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './Components/Navbar'
import employeesData from './data/employees'
import AddEmployee from './pages/AddEmployee'
import EmployeeProfile from './pages/EmployeeProfile'
import Home from './pages/Home'
import './App.css'

function App() {
  const [employees, setEmployees] = useState(employeesData)

  const addEmployee = (employee) => {
    setEmployees((currentEmployees) => [
      ...currentEmployees,
      { ...employee, id: Math.max(100, ...currentEmployees.map(({ id }) => Number(id))) + 1 },
    ])
  }

  const updateEmployee = (updatedEmployee) => {
    setEmployees((currentEmployees) =>
      currentEmployees.map((employee) =>
        String(employee.id) === String(updatedEmployee.id) ? updatedEmployee : employee,
      ),
    )
  }

  const deleteEmployee = (employeeId) => {
    setEmployees((currentEmployees) =>
      currentEmployees.filter((employee) => String(employee.id) !== String(employeeId)),
    )
  }

  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={<Home employees={employees} onDelete={deleteEmployee} />}
          />
          <Route
            path="/employees"
            element={<Home employees={employees} onDelete={deleteEmployee} />}
          />
          <Route
            path="/employees/:id"
            element={<EmployeeProfile employees={employees} />}
          />
          <Route
            path="/add-employee"
            element={<AddEmployee onSave={addEmployee} />}
          />
          <Route
            path="/employees/:id/edit"
            element={
              <AddEmployee
                employees={employees}
                onSave={updateEmployee}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
