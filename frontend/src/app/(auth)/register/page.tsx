import Link from "next/link";
import RegisterForm from "@/components/auth/RegisterForm";
import AuthPageLayout from "@/components/auth/AuthPageLayout";

export default function RegisterPage() {
  return (
    <AuthPageLayout
      imageSrc="/images/register.webp"
      footer={
        <>
          Déjà un compte ?{" "}
          <Link href="/login" className="text-abricot-link underline">
            Se connecter
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthPageLayout>
  );
}