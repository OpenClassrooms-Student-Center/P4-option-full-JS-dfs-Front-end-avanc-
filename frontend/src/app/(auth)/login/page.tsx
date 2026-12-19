import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";
import AuthPageLayout from "@/components/auth/AuthPageLayout";

export default function LoginPage() {
  return (
    <AuthPageLayout
      imageSrc="/images/login.webp"
      footer={
        <>
          Pas encore de compte ?{" "}
          <Link href="/register" className="text-abricot-link underline">
            Créer un compte
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthPageLayout>
  );
}