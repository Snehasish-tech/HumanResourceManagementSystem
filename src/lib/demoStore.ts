// Central in-memory demo data store for the HRMS (no backend).
// Persists to sessionStorage so changes reflect immediately across pages.
import { useSyncExternalStore } from 'react';

export type LeaveType = 'Paid' | 'Sick' | 'Unpaid';
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';
export type AttendanceStatus = 'Present' | 'Absent' | 'Half-day' | 'Leave';

export interface SalaryStructure {
  basic: number;
  hra: number;
  allowances: number;
  deductions: number;
}

export interface EmployeeDoc {
  name: string;
  type: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  jobPosition: string;
  department: string;
  employeeCode: string;
  joinDate: string;
  salary: SalaryStructure;
  documents: EmployeeDoc[];
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn: string | null; // ISO
  checkOut: string | null; // ISO
  status: AttendanceStatus;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  from: string; // YYYY-MM-DD
  to: string; // YYYY-MM-DD
  remarks: string;
  status: LeaveStatus;
  adminComment: string;
  appliedOn: string; // YYYY-MM-DD
}

export interface StoreState {
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaves: LeaveRequest[];
}

// ---------- date helpers ----------

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

function pastWeekdays(count: number): string[] {
  const days: string[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() - 1);
  while (days.length < count) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) days.push(toISODate(new Date(cursor)));
    cursor.setDate(cursor.getDate() - 1);
  }
  return days;
}

function atTime(dateISO: string, h: number, min: number): string {
  const d = new Date(`${dateISO}T00:00:00`);
  d.setHours(h, min, 0, 0);
  return d.toISOString();
}

export function netSalary(s: SalaryStructure): number {
  return s.basic + s.hra + s.allowances - s.deductions;
}

// ---------- seed data ----------

function seed(): StoreState {
  const employees: Employee[] = [
    {
      id: '1',
      name: 'Riya Das',
      email: 'riya@hrms.demo',
      phone: '+91 98300 11223',
      address: '12 Lake Road, Kolkata, WB 700029',
      jobPosition: 'Software Engineer',
      department: 'Engineering',
      employeeCode: 'EMP-001',
      joinDate: '2023-04-10',
      salary: { basic: 45000, hra: 18000, allowances: 7000, deductions: 5200 },
      documents: [
        { name: 'Offer Letter.pdf', type: 'Offer Letter' },
        { name: 'ID Proof.pdf', type: 'Identity' },
        { name: 'PAN Card.pdf', type: 'Tax' },
      ],
    },
    {
      id: '2',
      name: 'Amit Roy',
      email: 'amit@hrms.demo',
      phone: '+91 98300 44556',
      address: '5 Park Street, Kolkata, WB 700016',
      jobPosition: 'Product Designer',
      department: 'Design',
      employeeCode: 'EMP-002',
      joinDate: '2022-11-01',
      salary: { basic: 42000, hra: 16800, allowances: 6000, deductions: 4800 },
      documents: [{ name: 'Offer Letter.pdf', type: 'Offer Letter' }],
    },
    {
      id: '3',
      name: 'Priya Sharma',
      email: 'priya@hrms.demo',
      phone: '+91 98300 77889',
      address: '88 Salt Lake Sector V, Kolkata, WB 700091',
      jobPosition: 'QA Analyst',
      department: 'Engineering',
      employeeCode: 'EMP-003',
      joinDate: '2024-01-15',
      salary: { basic: 38000, hra: 15200, allowances: 5000, deductions: 4300 },
      documents: [{ name: 'Offer Letter.pdf', type: 'Offer Letter' }],
    },
    {
      id: '4',
      name: 'Rahul Ghosh',
      email: 'rahul@hrms.demo',
      phone: '+91 98300 22334',
      address: '21 Gariahat Road, Kolkata, WB 700019',
      jobPosition: 'Sales Executive',
      department: 'Sales',
      employeeCode: 'EMP-004',
      joinDate: '2023-08-21',
      salary: { basic: 35000, hra: 14000, allowances: 9000, deductions: 4100 },
      documents: [{ name: 'Offer Letter.pdf', type: 'Offer Letter' }],
    },
    {
      id: '5',
      name: 'Sneha Bose',
      email: 'sneha@hrms.demo',
      phone: '+91 98300 55667',
      address: '3 Ballygunge Place, Kolkata, WB 700019',
      jobPosition: 'HR Associate',
      department: 'Human Resources',
      employeeCode: 'EMP-005',
      joinDate: '2022-06-06',
      salary: { basic: 36000, hra: 14400, allowances: 5500, deductions: 4200 },
      documents: [{ name: 'Offer Letter.pdf', type: 'Offer Letter' }],
    },
    {
      id: '6',
      name: 'Vikram Nair',
      email: 'vikram@hrms.demo',
      phone: '+91 98300 88990',
      address: '14 New Town, Kolkata, WB 700156',
      jobPosition: 'DevOps Engineer',
      department: 'Engineering',
      employeeCode: 'EMP-006',
      joinDate: '2023-02-14',
      salary: { basic: 48000, hra: 19200, allowances: 8000, deductions: 5600 },
      documents: [{ name: 'Offer Letter.pdf', type: 'Offer Letter' }],
    },
  ];

  const days = pastWeekdays(10);
  const attendance: AttendanceRecord[] = [];
  let seq = 1;
  for (const emp of employees) {
    days.forEach((date, index) => {
      // deterministic variety per employee/day
      const roll = (Number(emp.id) * 3 + index) % 9;
      let status: AttendanceStatus = 'Present';
      if (roll === 4) status = 'Absent';
      else if (roll === 7) status = 'Half-day';
      else if (roll === 2 && emp.id === '5') status = 'Leave';
      const present = status === 'Present' || status === 'Half-day';
      attendance.push({
        id: `att-${seq++}`,
        employeeId: emp.id,
        date,
        checkIn: present ? atTime(date, 9, 15 + (roll % 30)) : null,
        checkOut: present ? atTime(date, status === 'Half-day' ? 13 : 18, 5 + (roll % 20)) : null,
        status,
      });
    });
  }

  // today's attendance for a few employees (demo employee id '1' stays unchecked)
  const today = todayISO();
  for (const id of ['2', '4', '6']) {
    attendance.push({
      id: `att-${seq++}`,
      employeeId: id,
      date: today,
      checkIn: atTime(today, 9, 10 + Number(id)),
      checkOut: null,
      status: 'Present',
    });
  }

  const leaves: LeaveRequest[] = [
    {
      id: 'lv-1',
      employeeId: '1',
      type: 'Paid',
      from: days[6] ?? today,
      to: days[6] ?? today,
      remarks: 'Family function',
      status: 'Approved',
      adminComment: 'Approved. Enjoy!',
      appliedOn: days[8] ?? today,
    },
    {
      id: 'lv-2',
      employeeId: '1',
      type: 'Sick',
      from: today,
      to: today,
      remarks: 'Feeling unwell, need rest',
      status: 'Pending',
      adminComment: '',
      appliedOn: today,
    },
    {
      id: 'lv-3',
      employeeId: '3',
      type: 'Unpaid',
      from: days[0] ?? today,
      to: days[0] ?? today,
      remarks: 'Personal work',
      status: 'Pending',
      adminComment: '',
      appliedOn: days[1] ?? today,
    },
    {
      id: 'lv-4',
      employeeId: '5',
      type: 'Paid',
      from: days[3] ?? today,
      to: days[2] ?? today,
      remarks: 'Out of town trip',
      status: 'Rejected',
      adminComment: 'Team is short-staffed this week.',
      appliedOn: days[5] ?? today,
    },
  ];

  return { employees, attendance, leaves };
}

// ---------- store plumbing ----------

const STORE_KEY = 'hrms_demo_store_v1';

function load(): StoreState | null {
  try {
    const raw = sessionStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as StoreState) : null;
  } catch {
    return null;
  }
}

let state: StoreState = load() ?? seed();
const listeners = new Set<() => void>();

function emit() {
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors in demo mode
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getState(): StoreState {
  return state;
}

export function useDemoStore(): StoreState {
  return useSyncExternalStore(subscribe, getState);
}

// ---------- actions ----------

export function checkIn(employeeId: string) {
  const date = todayISO();
  const existing = state.attendance.find((a) => a.employeeId === employeeId && a.date === date);
  if (existing) return;
  state = {
    ...state,
    attendance: [
      ...state.attendance,
      {
        id: `att-${Date.now()}`,
        employeeId,
        date,
        checkIn: new Date().toISOString(),
        checkOut: null,
        status: 'Present',
      },
    ],
  };
  emit();
}

export function checkOut(employeeId: string) {
  const date = todayISO();
  state = {
    ...state,
    attendance: state.attendance.map((a) =>
      a.employeeId === employeeId && a.date === date && a.checkIn && !a.checkOut
        ? { ...a, checkOut: new Date().toISOString() }
        : a,
    ),
  };
  emit();
}

export function applyLeave(
  employeeId: string,
  type: LeaveType,
  from: string,
  to: string,
  remarks: string,
) {
  state = {
    ...state,
    leaves: [
      {
        id: `lv-${Date.now()}`,
        employeeId,
        type,
        from,
        to,
        remarks,
        status: 'Pending',
        adminComment: '',
        appliedOn: todayISO(),
      },
      ...state.leaves,
    ],
  };
  emit();
}

export function setLeaveStatus(leaveId: string, status: LeaveStatus, adminComment: string) {
  state = {
    ...state,
    leaves: state.leaves.map((l) => (l.id === leaveId ? { ...l, status, adminComment } : l)),
  };
  emit();
}

export function updateEmployee(id: string, patch: Partial<Omit<Employee, 'id' | 'salary'>>) {
  state = {
    ...state,
    employees: state.employees.map((e) => (e.id === id ? { ...e, ...patch } : e)),
  };
  emit();
}

export function updateSalary(id: string, salary: SalaryStructure) {
  state = {
    ...state,
    employees: state.employees.map((e) => (e.id === id ? { ...e, salary } : e)),
  };
  emit();
}

export function addEmployee(input: {
  name: string;
  email: string;
  jobPosition: string;
  department: string;
}) {
  const nextCode = `EMP-${`${state.employees.length + 1}`.padStart(3, '0')}`;
  state = {
    ...state,
    employees: [
      {
        id: `${Date.now()}`,
        name: input.name,
        email: input.email,
        phone: '',
        address: '',
        jobPosition: input.jobPosition || 'New Hire',
        department: input.department || 'General',
        employeeCode: nextCode,
        joinDate: todayISO(),
        salary: { basic: 30000, hra: 12000, allowances: 4000, deductions: 3500 },
        documents: [],
      },
      ...state.employees,
    ],
  };
  emit();
}

// ---------- derived helpers ----------

export function findEmployeeByEmail(s: StoreState, email: string | undefined | null) {
  if (!email) return undefined;
  return s.employees.find((e) => e.email === email);
}

export function todayRecord(s: StoreState, employeeId: string) {
  const date = todayISO();
  return s.attendance.find((a) => a.employeeId === employeeId && a.date === date);
}

export function formatTime(iso: string | null): string {
  if (!iso) return '--:--';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMoney(n: number): string {
  return `₹${n.toLocaleString('en-IN')}`;
}

export function isDateInLeave(leave: LeaveRequest, isoDate: string): boolean {
  return isoDate >= leave.from && isoDate <= leave.to;
}
