import {
  formatDate,
  formatTime,
  type AttendanceRecord,
  type Employee,
} from '../../lib/demoStore';

interface Props {
  records: AttendanceRecord[];
  employees?: Employee[]; // pass to show the employee name column (admin view)
  limit?: number;
}

const statusClass: Record<string, string> = {
  Present: 'ok',
  'Half-day': 'warn',
  Leave: 'info',
  Absent: 'bad',
};

export default function AttendanceTable({ records, employees, limit }: Props) {
  const sorted = [...records].sort((a, b) => (a.date < b.date ? 1 : -1));
  const rows = limit ? sorted.slice(0, limit) : sorted;
  const nameOf = (id: string) => employees?.find((e) => e.id === id)?.name ?? 'Unknown';

  if (rows.length === 0) {
    return <p className="helper-copy">No attendance records yet.</p>;
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Date</th>
            {employees && <th scope="col">Employee</th>}
            <th scope="col">Check In</th>
            <th scope="col">Check Out</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{formatDate(r.date)}</td>
              {employees && <td>{nameOf(r.employeeId)}</td>}
              <td>{formatTime(r.checkIn)}</td>
              <td>{formatTime(r.checkOut)}</td>
              <td>
                <span className={`badge ${statusClass[r.status] ?? 'info'}`}>{r.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
