import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { useApp } from '../../context/AppContext';
import type { Employee } from '../../types';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function EmployeesPage() {
  const {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    dispatchedEmails,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [confirmDeleteEmp, setConfirmDeleteEmp] = useState<Employee | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('IT');
  const [designation, setDesignation] = useState('');
  const [location, setLocation] = useState('Ahmedabad');
  const [joiningDate, setJoiningDate] = useState('2026-01-10');
  const [salary, setSalary] = useState(35000);

  const filteredEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter((emp) =>
      [emp.name, emp.email, emp.department, emp.designation].some((v) =>
        v.toLowerCase().includes(q)
      )
    );
  }, [employees, searchTerm]);

  const openAddModal = () => {
    setEditingEmp(null);
    setName('');
    setEmail('');
    setPhone('');
    setDepartment('IT');
    setDesignation('');
    setLocation('Ahmedabad');
    setJoiningDate(new Date().toISOString().slice(0, 10));
    setSalary(35000);
    setFormOpen(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmp(emp);
    setName(emp.name);
    setEmail(emp.email);
    setPhone(emp.phone);
    setDepartment(emp.department);
    setDesignation(emp.designation);
    setLocation(emp.location);
    setJoiningDate(emp.joiningDate);
    setSalary(emp.salary);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    if (editingEmp) {
      updateEmployee({
        id: editingEmp.id,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '9876500000',
        department: department.trim() || 'IT',
        designation: designation.trim() || 'Team Member',
        location: location.trim() || 'Ahmedabad',
        joiningDate,
        salary,
      });
    } else {
      addEmployee({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || '9876500000',
        department: department.trim() || 'IT',
        designation: designation.trim() || 'Team Member',
        location: location.trim() || 'Ahmedabad',
        joiningDate,
        salary,
      });
    }
    setFormOpen(false);
  };

  const getMailCountForEmployee = (empId: number) =>
    dispatchedEmails.filter((m) =>
      m.recipients.some((r) => r.employeeId === empId)
    ).length;

  return (
    <section className="space-y-6">
      {/* Header matching EmployeeList */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-1.5 text-[11px] font-bold tracking-[1.2px] text-[#2878d0] uppercase">
            PEOPLE &amp; TEAMS
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b4d] sm:text-3xl dark:text-slate-100">
            Employee directory
          </h1>
          <p className="mt-1 text-sm text-[#718099] dark:text-slate-400">
            Voice commands like "Fix a meeting and mail all employees" automatically target this directory.
          </p>
        </div>

        <div className="flex min-w-[150px] items-center gap-3 rounded-xl border border-[#e6eaf1] bg-white px-4 py-3 text-xs font-medium text-[#718099] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <span className="text-2xl font-bold text-[#1d2c46] dark:text-slate-100">
            {employees.length}
          </span>
          <span>Total employees</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8591a5]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, department, or designation..."
            className="h-11 w-full rounded-xl border border-[#dce5f0] bg-white pr-4 pl-10 text-sm text-[#172b4d] placeholder-[#8591a5] focus:border-[#2878d0] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2878d0] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1e65b1]"
        >
          <Plus className="h-4 w-4" />
          Add employee
        </button>
      </div>

      {/* 3-Column Employee Grid matching EmployeeCard */}
      {filteredEmployees.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredEmployees.map((emp) => {
            const mailCount = getMailCountForEmployee(emp.id);
            return (
              <article
                key={emp.id}
                className="flex flex-col rounded-[14px] border border-[#e6eaf1] bg-white p-5 shadow-[0_3px_12px_rgba(27,45,75,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(27,45,75,0.08)] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-3.5 flex items-center justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-[13px] bg-[#eaf3ff] text-sm font-bold text-[#2672c2] dark:bg-blue-950 dark:text-blue-300">
                    {getInitials(emp.name)}
                  </div>
                  <div className="flex items-center gap-2">
                    {mailCount > 0 && (
                      <Badge variant="info">{mailCount} mail(s)</Badge>
                    )}
                    <span className="text-xs font-semibold text-[#8591a5]">
                      #{emp.id}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#1d2c46] dark:text-slate-100">
                    {emp.name}
                  </h2>
                  <p className="mt-0.5 mb-4 text-xs font-semibold text-[#2878d0]">
                    {emp.designation}
                  </p>
                </div>

                <div className="grid gap-2.5 text-xs">
                  <p className="flex justify-between gap-3">
                    <strong className="font-medium text-[#8995a8]">Email</strong>
                    <span className="truncate text-right text-[#35445e] dark:text-slate-300">
                      {emp.email}
                    </span>
                  </p>
                  <p className="flex justify-between gap-3">
                    <strong className="font-medium text-[#8995a8]">Department</strong>
                    <span className="truncate text-right text-[#35445e] dark:text-slate-300">
                      {emp.department}
                    </span>
                  </p>
                  <p className="flex justify-between gap-3">
                    <strong className="font-medium text-[#8995a8]">Location</strong>
                    <span className="truncate text-right text-[#35445e] dark:text-slate-300">
                      {emp.location}
                    </span>
                  </p>
                  <p className="flex justify-between gap-3">
                    <strong className="font-medium text-[#8995a8]">Phone</strong>
                    <span className="truncate text-right text-[#35445e] dark:text-slate-300">
                      {emp.phone}
                    </span>
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  <Link
                    to={`/employees/${emp.id}`}
                    className="inline-flex min-h-[36px] flex-1 items-center justify-center rounded-[7px] bg-[#2878d0] px-3 text-xs font-semibold text-white hover:bg-[#1e65b1]"
                  >
                    View
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEditModal(emp)}
                    className="inline-flex min-h-[36px] items-center justify-center rounded-[7px] border border-[#dce5f0] bg-white px-3 text-xs font-semibold text-[#435570] hover:bg-[#f3f6fa] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteEmp(emp)}
                    className="inline-flex min-h-[36px] items-center justify-center rounded-[7px] border border-[#f0d7d7] bg-white px-3 text-xs font-semibold text-[#b44444] hover:bg-[#fff2f2] dark:border-rose-900/50 dark:bg-slate-800 dark:text-rose-300"
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[14px] border border-dashed border-[#d7dfeb] bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-bold text-[#253653] dark:text-slate-100">
            No employees found
          </h2>
          <p className="mt-1 text-xs text-[#718099]">
            Try another name, email, department, or designation.
          </p>
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="mt-4 rounded-lg border border-[#dce5f0] px-4 py-2 text-xs font-semibold text-[#435570]"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingEmp ? `Edit ${editingEmp.name}` : 'Add Employee'}
        subtitle="Changes sync immediately with the Voice Assistant email directory."
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-[#435570] dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#435570] dark:text-slate-300">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#435570] dark:text-slate-300">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#435570] dark:text-slate-300">
                Designation
              </label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Software Developer"
                className="w-full rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#435570] dark:text-slate-300">
                Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-[#435570] dark:text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border border-[#dce5f0] bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-[#dce5f0] px-4 py-2 font-semibold text-[#435570]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#2878d0] px-4 py-2 font-semibold text-white hover:bg-[#1e65b1]"
            >
              {editingEmp ? 'Save Changes' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(confirmDeleteEmp)}
        onClose={() => setConfirmDeleteEmp(null)}
        title="Delete Employee"
        subtitle={confirmDeleteEmp?.name}
        maxWidthClass="max-w-md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setConfirmDeleteEmp(null)}
              className="rounded-lg border border-[#dce5f0] px-3.5 py-1.5 text-xs font-semibold text-[#435570]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirmDeleteEmp) deleteEmployee(confirmDeleteEmp.id);
                setConfirmDeleteEmp(null);
              }}
              className="rounded-lg bg-[#b44444] px-3.5 py-1.5 text-xs font-semibold text-white"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="text-xs text-[#61708a]">
          Remove {confirmDeleteEmp?.name} from the employee directory?
        </p>
      </Modal>
    </section>
  );
}
