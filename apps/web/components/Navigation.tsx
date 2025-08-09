"use client";

import { Button } from "@/components/ui/button";
import { Camera, Menu, X, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { SignInButton, SignOutButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { useState } from "react";
import CreditsDisplay from "@/components/CreditsDisplay";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Navigation = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 h-[60px] w-full text-center border-b border-gray-700 bg-black">
        <div className="flex items-center justify-between h-full px-4 max-w-[1200px] mx-auto">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => router.push('/')}
        >
          <div 
            className="w-[30px] h-[30px] mr-[7px] -mt-1 inline-block mask-image-logo"
            style={{
              background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
              animation: 'animatedgradient 6s ease infinite alternate, rotating 5s linear infinite',
              backgroundSize: '300% 300%',
              maskImage: 'url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTE2IDNMMjkgMTZMMTYgMjlMMTYgM1oiIGZpbGw9ImJsYWNrIi8+CjxwYXRoIGQ9Ik0zIDEySDEyVjIxSDNWMTJaIiBmaWxsPSJibGFjayIvPgo8L3N2Zz4K")',
              maskRepeat: 'no-repeat',
              maskSize: 'contain',
              WebkitMaskImage: 'url("data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTE2IDNMMjkgMTZMMTYgMjlMMTYgM1oiIGZpbGw9ImJsYWNrIi8+CjxwYXRoIGQ9Ik0zIDEySDEyVjIxSDNWMTJaIiBmaWxsPSJibGFjayIvPgo8L3N2Zz4K")',
              WebkitMaskRepeat: 'no-repeat',
              WebkitMaskSize: 'contain'
            }}
          />
          <span className="text-white text-xl font-mono">
            Photo AI™
          </span>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-6">
          {[
            { label: 'Pricing', path: '/pricing' },
            { label: 'FAQ', path: '/faq' },
            { label: 'Gallery', path: '/gallery' },
            { label: 'Ideas', path: '/ideas' }
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className="text-white hover:text-gray-300 transition-colors font-mono text-sm"
            >
              {item.label}
            </button>
          ))}

          <SignedIn>
            <button
              onClick={() => router.push('/billing')}
              className="text-white hover:text-gray-300 transition-colors font-mono text-sm"
            >
              Billing
            </button>
          </SignedIn>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <SignedIn>
              <CreditsDisplay />
            </SignedIn>
            
            <SignedOut>
              <SignInButton mode="modal">
                <button className="text-white hover:text-gray-300 transition-colors font-mono text-sm">
                  Log in
                </button>
              </SignInButton>
            </SignedOut>

            <SignedIn>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800">
                    <Settings className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-black border-gray-700">
                  <DropdownMenuItem 
                    onClick={() => router.push('/dashboard')}
                    className="text-white hover:bg-gray-800"
                  >
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => router.push('/billing')}
                    className="text-white hover:bg-gray-800"
                  >
                    Billing
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-white hover:bg-gray-800">
                    <SignOutButton>Sign Out</SignOutButton>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SignedIn>

            {/* Main CTA Button */}
            <SignInButton mode="modal">
              <Button 
                className="font-bold text-white border-0 px-4 py-2 rounded-xl hover:opacity-90 transition-opacity"
                style={{
                  background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
                  animation: 'animatedgradient 6s ease infinite alternate',
                  backgroundSize: '300% 300%'
                }}
              >
Create application photos
              </Button>
            </SignInButton>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden text-white hover:bg-gray-800"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-black border-t border-gray-700 relative z-50">
          <div className="px-4 py-6 space-y-4">
            {[
              { label: 'Pricing', path: '/pricing' },
              { label: 'FAQ', path: '/faq' },
              { label: 'Gallery', path: '/gallery' },
              { label: 'Ideas', path: '/ideas' }
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => {
                  router.push(item.path);
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-gray-300 font-mono py-2"
              >
                {item.label}
              </button>
            ))}

            <SignedIn>
              <div className="py-2">
                <CreditsDisplay />
              </div>
              <button
                onClick={() => {
                  router.push('/dashboard');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-gray-300 font-mono py-2"
              >
                Dashboard
              </button>
              <button
                onClick={() => {
                  router.push('/billing');
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left text-white hover:text-gray-300 font-mono py-2"
              >
                Billing
              </button>
            </SignedIn>

            <div className="pt-4 border-t border-gray-700 space-y-3">
              <SignedOut>
                <SignInButton mode="modal">
                  <Button 
                    variant="outline" 
                    className="w-full text-white border-gray-600 hover:bg-gray-800"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Log in
                  </Button>
                </SignInButton>
              </SignedOut>

              <SignedIn>
                <SignOutButton>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-white hover:bg-gray-800"
                  >
                    Sign Out
                  </Button>
                </SignOutButton>
              </SignedIn>

              <SignInButton mode="modal">
                <Button 
                  className="w-full font-bold text-white border-0 rounded-xl"
                  style={{
                    background: 'linear-gradient(60deg,#f79533,#f37055,#ef4e7b,#a166ab,#5073b8,#1098ad,#07b39b,#6fba82)',
                    animation: 'animatedgradient 6s ease infinite alternate',
                    backgroundSize: '300% 300%'
                  }}
                  onClick={() => setMobileMenuOpen(false)}
                >
  Create application photos
                </Button>
              </SignInButton>
            </div>
          </div>
        </div>
      )}

      {/* Animations */}
      <style jsx>{`
        @keyframes animatedgradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        @keyframes rotating {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </nav>
  );
};

export default Navigation;