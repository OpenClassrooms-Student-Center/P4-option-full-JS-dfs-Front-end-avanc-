import Link from "next/link";
import AuthPageLayout from "@/components/auth/AuthPageLayout";
import PasswordResetForm from "@/components/auth/PasswordResetForm";

export default function ForgotPasswordPage() {
  return (
    <AuthPageLayout
      imageSrc="/images/login.webp"
      footer={
        <Link href="/login" className="text-abricot-link underline">
          Retour à la connexion
        </Link>
      }
    >
      <PasswordResetForm mode="request" />
    </AuthPageLayout>
  );
}