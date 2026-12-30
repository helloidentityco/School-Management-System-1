import { PrincipalFinancialGuard } from '@/src/components/dashboard/PrincipalFinancialGuard';
import { BillingPage } from '@/src/views/BillingPage';

export default function BillingRoutePage() {
  return (
    <PrincipalFinancialGuard allowAnyBilling>
      <BillingPage />
    </PrincipalFinancialGuard>
  );
}
