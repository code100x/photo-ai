"use client";

import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { Button } from "./ui/button";
import { Credits } from "./navbar/Credits";
import Link from "next/link";
import { motion } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";
import { ChevronDown, Menu } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "./ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function Appbar() {
  return (
    <div className="bg-black">
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="fixed top-0 z-[100] w-full p-2"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 backdrop-blur-xl rounded-2xl bg-background/50 border border-neutral-300 dark:border-neutral-900 shadow-lg"
        >
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/"
                className="flex items-center space-x-1 transition-opacity hover:opacity-90"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6"
                >
                  <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
                </svg>
                <span className="hidden font-bold font-mono text-xl sm:inline-block">
                  Photo<span className="text-pink-500">AI</span>Generator
                </span>
              </Link>
            </motion.div>

            {/* Auth & Pricing */}
            <div className="flex items-center md:gap-4 gap-2">
              <SignedIn>
                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition"
                    asChild
                  >
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition"
                      >
                        Features <ChevronDown className="h-4 w-4 ml-1" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent 
                      align="end" 
                      className="w-56 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 shadow-xl rounded-xl p-2"
                      sideOffset={8}
                    >
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/editor" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          Photo Editor
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/video" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                          Image to Video
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/text-to-video" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                          Text to Video
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/videos" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          My Videos
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/gallery" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-violet-500 rounded-full"></span>
                          Video History
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/templates" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          Templates
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/files" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                          File Manager
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/ideas" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                          Photo Ideas
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/analytics" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                          Analytics
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/billing" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                          Billing
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className="rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200 p-3">
                        <Link href="/admin" className="flex items-center gap-3 font-medium">
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          Admin
                        </Link>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition"
                    asChild
                  >
                    <Link href="/purchases">My Purchases</Link>
                  </Button>
                </div>
                
                {/* Mobile Navigation */}
                <div className="lg:hidden">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <Menu className="h-4 w-4" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-64">
                      <div className="flex flex-col gap-4 mt-8">
                        <Link href="/dashboard" className="text-lg font-medium">Dashboard</Link>
                        <Link href="/editor" className="text-sm text-muted-foreground hover:text-foreground">Photo Editor</Link>
                        <Link href="/video" className="text-sm text-muted-foreground hover:text-foreground">Image to Video</Link>
                        <Link href="/text-to-video" className="text-sm text-muted-foreground hover:text-foreground">Text to Video</Link>
                        <Link href="/videos" className="text-sm text-muted-foreground hover:text-foreground">My Videos</Link>
                        <Link href="/templates" className="text-sm text-muted-foreground hover:text-foreground">Templates</Link>
                        <Link href="/files" className="text-sm text-muted-foreground hover:text-foreground">File Manager</Link>
                        <Link href="/gallery" className="text-sm text-muted-foreground hover:text-foreground">Gallery</Link>
                        <Link href="/ideas" className="text-sm text-muted-foreground hover:text-foreground">Photo Ideas</Link>
                        <Link href="/analytics" className="text-sm text-muted-foreground hover:text-foreground">Analytics</Link>
                        <Link href="/billing" className="text-sm text-muted-foreground hover:text-foreground">Billing</Link>
                        <Link href="/admin" className="text-sm text-muted-foreground hover:text-foreground">Admin</Link>
                        <Link href="/purchases" className="text-sm text-muted-foreground hover:text-foreground">My Purchases</Link>
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
                
                <Credits />
                <UserButton
                  afterSignOutUrl="/"
                  appearance={{
                    elements: {
                      avatarBox:
                        "h-8 w-8 rounded-full ring-2 ring-primary/10 transition-all hover:ring-primary/30",
                      userButtonPopover: "right-0 mt-2",
                    },
                  }}
                />
              </SignedIn>
              <SignedOut>
                <Button
                  variant="ghost"
                  size="sm"
                  className="dark:text-neutral-300 hover:bg-neutral-200 dark:hover:bg-neutral-800 transition"
                  asChild
                >
                  <Link href="/pricing">Pricing</Link>
                </Button>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant="default"
                    size="sm"
                    className="relative overflow-hidden bg-gradient-to-r from-neutral-800 to-neutral-900 text-white dark:from-neutral-700 dark:to-neutral-800 border border-neutral-600 dark:border-neutral-700 rounded-lg shadow-md shadow-neutral-800/20 dark:shadow-black/30 px-4 py-2 font-medium tracking-wide transition-all duration-300 ease-in-out hover:shadow-lg hover:scale-[1.02] hover:from-neutral-700 hover:to-neutral-900 dark:hover:from-neutral-600 dark:hover:to-neutral-750"
                    asChild
                  >
                    <SignInButton mode="modal">
                      <span className="cursor-pointer">Sign In</span>
                    </SignInButton>
                  </Button>
                </motion.div>
              </SignedOut>
              <ThemeToggle />
            </div>
          </div>
        </motion.div>
      </motion.header>
    </div>
  );
}
