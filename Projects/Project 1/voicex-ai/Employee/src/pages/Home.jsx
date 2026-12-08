import EmployeeList from '../Components/EmployeeList'

function Home({ employees, onDelete }) {
  return <EmployeeList employees={employees} onDelete={onDelete} />
}

export default Home
