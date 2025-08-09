"use client";

import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Always render the same structure to avoid hydration mismatch
  // Use opacity to hide content during loading instead of conditional rendering
  const isDark = mounted ? theme === "dark" : false;
  const isLoading = !mounted;

  return (
    <div 
      className="flex items-center gap-3 bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-2 border-2 border-gray-200 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all duration-200"
      suppressHydrationWarning
    >
      <Sun 
        className={`h-5 w-5 transition-colors duration-200 ${
          isLoading 
            ? "text-gray-400" 
            : !isDark 
            ? "text-yellow-500" 
            : "text-gray-400"
        }`} 
        suppressHydrationWarning
      />
      <Switch
        className="data-[state=checked]:bg-blue-600 data-[state=unchecked]:bg-gray-300 dark:data-[state=unchecked]:bg-gray-600 scale-110"
        checked={isDark}
        disabled={isLoading}
        onCheckedChange={() => !isLoading && setTheme(isDark ? "light" : "dark")}
        suppressHydrationWarning
      />
      <Moon 
        className={`h-5 w-5 transition-colors duration-200 ${
          isLoading 
            ? "text-gray-400" 
            : isDark 
            ? "text-blue-400" 
            : "text-gray-400"
        }`} 
        suppressHydrationWarning
      />
    </div>
  );
}
