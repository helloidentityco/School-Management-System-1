import { SubscriptionStatus } from '../../lib/types';
import { IdentityLogo } from '../brand/IdentityLogo';

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <IdentityLogo
      size={compact ? 'mark' : 'sm'}
      showProductTag={!compact}
      subtitle="EduCore SaaS"
    />
  );
}

export function SubscriptionBadge({ status }: { status: SubscriptionStatus }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200/80 whitespace-nowrap shrink-0">
        Active
      </span>
    );
  }
  if (status === 'trial') {
    return (
      <span className="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200/80 whitespace-nowrap shrink-0">
        7-Day Trial
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200/80 whitespace-nowrap shrink-0">
      Expired
    </span>
  );
}

export function CampusLevelBadge({ isMain }: { isMain: boolean }) {
  if (isMain) {
    return (
      <span className="inline-flex items-center rounded-md bg-[#EEF2FF] px-1.5 py-0.5 text-[11px] font-semibold text-[#0023BC] ring-1 ring-inset ring-[#C7D2FE] whitespace-nowrap shrink-0">
        Main
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-inset ring-[#D4D8E8] whitespace-nowrap shrink-0">
      Branch
    </span>
  );
}
