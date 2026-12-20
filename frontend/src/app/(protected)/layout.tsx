import type { ReactNode } from "react";
import AppHeader from "@/components/layout/AppHeader";
import { getCurrentUser } from "@/lib/api";

type ProtectedLayoutProps = {
  children: ReactNode;
};

export default async function ProtectedLayout({
  children,
}: ProtectedLayoutProps) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader user={user} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-6 py-10"
      >
        {children}
      </main>

      <footer className="border-t border-outline px-6 py-5 text-sm text-muted">
        <div className="mx-auto max-w-7xl">
          © Abricot.co
        </div>
      </footer>
    </div>
  );
}