import { ShieldCheck } from 'lucide-react';
import { useTenant } from '../../context/TenantContext';

export function RoleSwitcher() {
  const { isSuperAdminSession } = useTenant();

  if (!isSuperAdminSession) return null;

  return (
    <div
      title="Super Admin has complete A-to-Z access across platform governance and every campus module"
      className="hidden xl:inline-flex items-center gap-1.5 rounded-lg bg-[#B8F00F] px-2.5 py-1.5 text-xs font-bold text-[#000000] whitespace-nowrap shrink-0"
    >
      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
      <span>
        Super Admin
        <span className="hidden min-[1400px]:inline"> · Full A-to-Z Access</span>
      </span>
    </div>
  );
}
