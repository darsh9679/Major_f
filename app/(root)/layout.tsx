import { ReactNode } from "react";
import { redirect } from "next/navigation";

import { isAuthenticated, getCurrentUser } from "@/lib/actions/auth.action";
import Navbar from "@/components/Navbar";

const Layout = async ({ children }: { children: ReactNode }) => {
  const isUserAuthenticated = await isAuthenticated();

  console.log("Root layout - isAuthenticated:", isUserAuthenticated);

  if (!isUserAuthenticated) {
    console.log("Root layout - Redirecting to /sign-in");
    redirect("/sign-in");
  }

  const user = await getCurrentUser();

  return (
    <div className="root-layout">
      <Navbar userName={user?.name} userEmail={user?.email} />

      {children}
    </div>
  );
};

export default Layout;
