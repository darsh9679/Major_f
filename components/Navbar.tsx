"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "@/lib/actions/auth.action";
import { toast } from "sonner";
import { Menu, X, Home, FileText, User, FileCheck, Code } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavbarProps {
  userName?: string;
  userEmail?: string;
}

const Navbar = ({ userName, userEmail }: NavbarProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("Logged out successfully");
      router.push("/sign-in");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout. Please try again.");
    }
  };

  const navLinks = [
    { href: "/", label: "Home", icon: Home },
    { href: "/interview", label: "Generate Interview", icon: FileText },
    { href: "/resume-analyzer", label: "AI Resume Analyzer", icon: FileCheck },
    { href: "/code-interview", label: "AI Code Interview", icon: Code },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-input bg-dark-300/95 backdrop-blur supports-[backdrop-filter]:bg-dark-300/80">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image src="/logo.svg" alt="PrepWise Logo" width={38} height={32} />
            <h2 className="text-primary-100 font-semibold">PrepWise</h2>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:gap-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive(link.href)
                      ? "text-primary-200 bg-primary-200/10"
                      : "text-light-100 hover:text-primary-200 hover:bg-dark-200"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}

            {/* Profile Dropdown - Desktop */}
            <div className="relative">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-light-100 hover:text-primary-200 hover:bg-dark-200 transition-colors"
              >
                <User className="h-4 w-4" />
                <span className="hidden lg:inline">
                  {userName || "Profile"}
                </span>
                <span className="lg:hidden">Profile</span>
              </button>

              {isProfileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-lg bg-dark-200 border border-input shadow-lg z-50">
                    <div className="p-4 border-b border-input">
                      <p className="text-sm font-semibold text-light-100">
                        {userName || "User"}
                      </p>
                      <p className="text-xs text-light-400 truncate">
                        {userEmail || ""}
                      </p>
                    </div>
                    <div className="p-2">
                      <Button
                        onClick={handleLogout}
                        className="w-full justify-start bg-destructive-100 hover:bg-destructive-200 text-white"
                      >
                        Logout
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-light-100 hover:text-primary-200 hover:bg-dark-200 transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-input py-4">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                      isActive(link.href)
                        ? "text-primary-200 bg-primary-200/10"
                        : "text-light-100 hover:text-primary-200 hover:bg-dark-200"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {link.label}
                  </Link>
                );
              })}

              {/* Profile Section - Mobile */}
              <div className="px-4 py-3 border-t border-input mt-2">
                <div className="mb-3">
                  <p className="text-sm font-semibold text-light-100">
                    {userName || "User"}
                  </p>
                  <p className="text-xs text-light-400 truncate">
                    {userEmail || ""}
                  </p>
                </div>
                <Button
                  onClick={handleLogout}
                  className="w-full justify-center bg-destructive-100 hover:bg-destructive-200 text-white"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
