import { PrincipalFinancialGuard } from '@/src/components/dashboard/PrincipalFinancialGuard';
import { BillingPage } from '@/src/views/BillingPage';

export default function SubscriptionRoutePage() {
  return (
    <PrincipalFinancialGuard allowAnyBilling>
      <BillingPage />
    </PrincipalFinancialGuard>
  );
}
