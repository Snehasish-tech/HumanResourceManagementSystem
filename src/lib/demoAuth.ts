// Simple demo authentication - no backend needed
export type DemoRole = 'admin' | 'employee';

export interface DemoUser {
  username: string;
  password: string;
  role: DemoRole;
  name: string;
  email: string;
  jobPosition: string;
  department: string;
}

export const DEMO_USERS: DemoUser[] = [
  {
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: 'Arjun Sen',
    email: 'admin@hrms.demo',
    jobPosition: 'HR Manager',
    department: 'Human Resources',
  },
  {
    username: 'employee',
    password: 'employee123',
    role: 'employee',
    name: 'Riya Das',
    email: 'riya@hrms.demo',
    jobPosition: 'Software Engineer',
    department: 'Engineering',
  },
];

const SESSION_KEY = 'hrms_demo_session';

export function signIn(username: string, password: string): DemoUser | null {
  const user = DEMO_USERS.find(
    (u) => u.username === username.trim() && u.password === password,
  );
  if (!user) return null;
  const { password: _pw, ...safe } = user;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(safe));
  return user;
}

export function getSession(): Omit<DemoUser, 'password'> | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function signOut() {
  sessionStorage.removeItem(SESSION_KEY);
}
