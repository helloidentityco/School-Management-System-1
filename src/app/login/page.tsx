import { Suspense } from 'react';
import { LoginPage } from '@/src/views/LoginPage';

export default function LoginRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#0023BC] text-sm font-semibold text-white">
          Loading sign-in workspace...
        </div>
      }
    >
      <LoginPage />
    </Suspense>
  );
}
