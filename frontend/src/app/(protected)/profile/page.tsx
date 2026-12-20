import { getCurrentUser } from "@/lib/api";
import ProfileForm from "@/components/profile/ProfileForm";
import PasswordForm from "@/components/profile/PasswordForm";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-2xl font-bold">Mon compte</h1>

      <ProfileForm user={user} />

      <PasswordForm />
    </div>
  );
}