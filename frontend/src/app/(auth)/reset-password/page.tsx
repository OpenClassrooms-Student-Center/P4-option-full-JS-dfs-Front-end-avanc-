import Link from "next/link";
import AuthPageLayout from "@/components/auth/AuthPageLayout";
import PasswordResetForm from "@/components/auth/PasswordResetForm";

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;

  const isValidToken =
    typeof token === "string" &&
    /^[a-f0-9]{64}$/.test(token);

  return (
    <AuthPageLayout
      imageSrc="/images/login.webp"
      footer={
        <Link href="/login" className="text-abricot-link underline">
          Retour à la connexion
        </Link>
      }
    >
      {isValidToken ? (
        <PasswordResetForm mode="reset" token={token} />
      ) : (
        <p role="alert" className="text-red-700">
          Le lien de réinitialisation est invalide.
          <Link
            href="/forgot-password"
            className="block underline"
          >
            Demander un nouveau lien
          </Link>
        </p>
      )}
    </AuthPageLayout>
  );
}