"use client";

import dynamic from "next/dynamic";
import { PrimeReactProvider } from "primereact/api";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const Layout = dynamic(() => import("../../layout/layout"), { ssr: false });

export default function AppLayout({ children }) {
  const pathname = usePathname();

  useEffect(() => {
    const titles = {
      "/dashboard": "Dashboard",
      "/users": "Users",
      "/relation": "Relation"
    };

    const currentTitle = titles[pathname] || "Prototype App";
    document.title = `${currentTitle} | Prototype App`;
  }, [pathname]);

  return (
    <PrimeReactProvider>
      <Layout>{children}</Layout>
    </PrimeReactProvider>
  );
}
