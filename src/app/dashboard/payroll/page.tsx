import { PrincipalFinancialGuard } from '@/src/components/dashboard/PrincipalFinancialGuard';
import { PayrollPage } from '@/src/views/PayrollPage';

export default function PayrollRoutePage() {
  return (
    <PrincipalFinancialGuard associatePermission="payroll">
      <PayrollPage />
    </PrincipalFinancialGuard>
  );
}
