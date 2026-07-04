import { formatMoney, netSalary, type SalaryStructure } from '../../lib/demoStore';

interface Props {
  salary: SalaryStructure;
}

export default function PayrollCard({ salary }: Props) {
  return (
    <div className="payroll-grid">
      <div className="payroll-item">
        <span className="payroll-label">Basic</span>
        <strong>{formatMoney(salary.basic)}</strong>
      </div>
      <div className="payroll-item">
        <span className="payroll-label">HRA</span>
        <strong>{formatMoney(salary.hra)}</strong>
      </div>
      <div className="payroll-item">
        <span className="payroll-label">Allowances</span>
        <strong>{formatMoney(salary.allowances)}</strong>
      </div>
      <div className="payroll-item">
        <span className="payroll-label">Deductions</span>
        <strong className="deduction">-{formatMoney(salary.deductions)}</strong>
      </div>
      <div className="payroll-item net">
        <span className="payroll-label">Net Monthly Pay</span>
        <strong>{formatMoney(netSalary(salary))}</strong>
      </div>
    </div>
  );
}
