import { cookies } from "next/headers";
import { logout } from "@/actions/auth";
import { redirect } from "next/navigation";
import Button from "@/components/ui/Button";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("abricot_session")?.value;

  if (!token) {
    redirect("/login");
  }

  const response = await fetch(
    `${process.env.API_URL}/auth/profile`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    throw new Error("Impossible de récupérer le profil.");
  }

  const result = await response.json();
  const user = result.data?.user;

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <h1 className="text-2xl font-semibold">
        Tableau de bord
      </h1>

      <p className="mt-4">
        Bonjour {user.name || user.email}, bienvenue sur Abricot.co.
      </p>

      <form action={logout}>
        <Button type="submit">
          Se déconnecter
        </Button>
      </form>
    </main>
  );
}