import { Icons } from "@/components/icons";
import { AuthGuard } from "@/components/auth/auth-guard";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex justify-center">
            <Link href="/">
              <Icons.Logo />
            </Link>
          </div>
          {children}
        </div>
      </div>
    </AuthGuard>
  );
}
