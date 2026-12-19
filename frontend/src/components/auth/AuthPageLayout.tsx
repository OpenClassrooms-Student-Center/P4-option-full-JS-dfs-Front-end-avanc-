import type { ReactNode } from "react";
import Image from "next/image";

type AuthPageLayoutProps = {
  children: ReactNode;
  footer: ReactNode;
  imageSrc: string;
};

export default function AuthPageLayout({
  children,
  footer,
  imageSrc,
}: AuthPageLayoutProps) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[39%_61%]">
      <section
        className="grid grid-rows-[auto_1fr_auto]
          gap-10 bg-canvas px-6 py-10 lg:py-[9vh]"
      >
        <header>
          <Image
            src="/images/logo.svg"
            alt="Abricot"
            width={253}
            height={33}
            className="mx-auto max-w-full"
          />
        </header>

        <div className="flex items-center justify-center">
          {children}
        </div>

        <footer className="text-center text-sm">
          {footer}
        </footer>
      </section>

      <div className="relative hidden lg:block">
        <Image
          src={imageSrc}
          alt=""
          fill
          sizes="(min-width: 1024px) 61vw, 0px"
          className="object-cover object-right"
        />
      </div>
    </main>
  );
}