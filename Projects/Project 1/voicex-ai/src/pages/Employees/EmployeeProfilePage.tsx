import { ArrowLeft, Mail } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { useApp } from '../../context/AppContext';

export function EmployeeProfilePage() {
  const { id } = useParams();
  const { employees, dispatchedEmails } = useApp();

  const employee = employees.find((e) => String(e.id) === String(id));

  if (!employee) {
    return (
      <div className="rounded-2xl border border-[#e6eaf1] bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-lg font-bold text-[#172b4d] dark:text-slate-100">
          Employee not found
        </h1>
        <Link
          to="/employees"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2878d0] px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Employees
        </Link>
      </div>
    );
  }

  const receivedEmails = dispatchedEmails.filter((mail) =>
    mail.recipients.some((r) => r.employeeId === employee.id)
  );

  return (
    <div className="space-y-5">
      <Link
        to="/employees"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2878d0] hover:underline"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Employee directory
      </Link>

      <div className="rounded-2xl border border-[#e6eaf1] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e6eaf1] pb-5 dark:border-slate-800">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#2878d0] uppercase">
              Employee #{employee.id}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#172b4d] dark:text-slate-100">
              {employee.name}
            </h1>
            <p className="mt-0.5 text-sm font-semibold text-[#2878d0]">
              {employee.designation} · {employee.department}
            </p>
          </div>
          <Badge variant="info">{employee.location}</Badge>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#e6eaf1] bg-[#f8fafd] p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[#8591a5]">Email</p>
            <p className="mt-1 font-semibold text-[#172b4d] dark:text-slate-100">
              {employee.email}
            </p>
          </div>
          <div className="rounded-xl border border-[#e6eaf1] bg-[#f8fafd] p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[#8591a5]">Phone</p>
            <p className="mt-1 font-semibold text-[#172b4d] dark:text-slate-100">
              {employee.phone}
            </p>
          </div>
          <div className="rounded-xl border border-[#e6eaf1] bg-[#f8fafd] p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[#8591a5]">Joining Date</p>
            <p className="mt-1 font-semibold text-[#172b4d] dark:text-slate-100">
              {employee.joiningDate}
            </p>
          </div>
          <div className="rounded-xl border border-[#e6eaf1] bg-[#f8fafd] p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="text-[#8591a5]">Monthly Salary</p>
            <p className="mt-1 font-semibold text-[#172b4d] dark:text-slate-100">
              INR {employee.salary.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Emails & Meeting Invites Received via Voice Assistant */}
      <div className="rounded-2xl border border-[#e6eaf1] bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <Mail className="h-4 w-4 text-[#2878d0]" />
          <h2 className="text-base font-bold text-[#172b4d] dark:text-slate-100">
            Emails &amp; Meeting Invites Received ({receivedEmails.length})
          </h2>
        </div>

        {receivedEmails.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#d7dfeb] p-6 text-center text-xs text-[#718099] dark:border-slate-800">
            No voice-triggered emails received yet. Go to Voice Assistant and say "Fix a meeting tomorrow at 11 AM and mail all employees".
          </p>
        ) : (
          <div className="space-y-3">
            {receivedEmails.map((mail) => (
              <div
                key={mail.id}
                className="rounded-xl border border-[#e6eaf1] bg-[#f8fafd] p-4 text-xs dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#172b4d] dark:text-slate-100">
                    {mail.subject}
                  </span>
                  <Badge variant="success">{mail.status}</Badge>
                </div>
                <p className="mt-2 whitespace-pre-line text-[#435570] dark:text-slate-300">
                  {mail.body}
                </p>
                <p className="mt-2 text-[11px] text-[#8591a5]">
                  Sent at {mail.sentAt} · Triggered by "{mail.triggerCommand}"
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
