import { PrincipalFinancialGuard } from '@/src/components/dashboard/PrincipalFinancialGuard';
import { PayrollPage } from '@/src/views/PayrollPage';

export default function SalariesRoutePage() {
  return (
    <PrincipalFinancialGuard associatePermission="payroll">
      <PayrollPage />
    </PrincipalFinancialGuard>
  );
}
