"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const PUBLIC_ROUTES = ["/login", "/register"];

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("lifeos_access_token");

    if (!token && !PUBLIC_ROUTES.includes(pathname)) {
      router.replace("/login");
      return;
    }

    setCheckingAuth(false);
  }, [pathname, router]);

  if (checkingAuth && !PUBLIC_ROUTES.includes(pathname)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-sm text-gray-400">
          Loading LifeOS...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}