import { PrincipalFinancialGuard } from '@/src/components/dashboard/PrincipalFinancialGuard';
import { FeeSlipsPage } from '@/src/views/FeeSlipsPage';

export default function FeeSlipsRoutePage() {
  return (
    <PrincipalFinancialGuard associatePermission="fee_slips">
      <FeeSlipsPage />
    </PrincipalFinancialGuard>
  );
}
