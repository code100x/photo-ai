"use client";

import { useCredits } from "./CreditsManager";
import { Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const CreditsDisplay = () => {
  const { credits, loading, error, refreshCredits, hasCredits } = useCredits();

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-white/60">
        <RefreshCw className="w-4 h-4 animate-spin" />
        <span className="text-sm">Loading...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={refreshCredits}
        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
      >
        <RefreshCw className="w-4 h-4 mr-1" />
        <span className="text-sm">Retry</span>
      </Button>
    );
  }

  return (
    <div 
      className={`flex items-center gap-2 px-3 py-1 rounded-full cursor-pointer transition-all duration-300 hover:scale-105 ${
        hasCredits 
          ? 'bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30' 
          : 'bg-gradient-to-r from-red-600/20 to-orange-600/20 border border-red-500/30'
      }`}
      onClick={refreshCredits}
    >
      <div className="relative">
        <Sparkles 
          className={`w-4 h-4 ${hasCredits ? 'text-blue-400' : 'text-red-400'}`}
        />
        {hasCredits && (
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        )}
      </div>
      
      <div className="text-sm font-medium">
        <span className={hasCredits ? 'text-white' : 'text-red-300'}>
          {credits.remaining}
        </span>
        <span className="text-white/60 ml-1">credits</span>
      </div>
      
      {!hasCredits && (
        <div className="text-xs bg-red-600 text-white px-2 py-1 rounded-full font-bold animate-pulse">
          Buy More
        </div>
      )}
    </div>
  );
};

export default CreditsDisplay;