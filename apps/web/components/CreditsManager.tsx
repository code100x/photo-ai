"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";

interface Credits {
  total: number;
  used: number;
  remaining: number;
}

class CreditsManager {
  private static instance: CreditsManager;
  private credits: Credits = { total: 0, used: 0, remaining: 0 };
  private listeners: Array<(credits: Credits) => void> = [];

  private constructor() {}

  static getInstance(): CreditsManager {
    if (!CreditsManager.instance) {
      CreditsManager.instance = new CreditsManager();
    }
    return CreditsManager.instance;
  }

  async doFetch(): Promise<Credits> {
    try {
      const response = await fetch('/api/credits', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch credits: ${response.status}`);
      }

      const data = await response.json();
      this.credits = data;
      this.notifyListeners();
      return this.credits;
    } catch (error) {
      console.error('CreditsManager.doFetch error:', error);
      // Return default credits on error
      this.credits = { total: 100, used: 0, remaining: 100 };
      this.notifyListeners();
      return this.credits;
    }
  }

  async fetchCreditsInternal(): Promise<Credits> {
    return this.doFetch();
  }

  async useCredits(amount: number): Promise<boolean> {
    try {
      const response = await fetch('/api/credits/use', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ amount }),
      });

      if (!response.ok) {
        throw new Error(`Failed to use credits: ${response.status}`);
      }

      const data = await response.json();
      this.credits = data;
      this.notifyListeners();
      return true;
    } catch (error) {
      console.error('CreditsManager.useCredits error:', error);
      return false;
    }
  }

  getCredits(): Credits {
    return this.credits;
  }

  subscribe(listener: (credits: Credits) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.credits));
  }
}

export const useCredits = () => {
  const { isSignedIn } = useAuth();
  const [credits, setCredits] = useState<Credits>({ total: 0, used: 0, remaining: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const creditsManager = CreditsManager.getInstance();

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    const fetchCredits = async () => {
      try {
        setLoading(true);
        setError(null);
        await creditsManager.fetchCreditsInternal();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch credits');
      } finally {
        setLoading(false);
      }
    };

    // Subscribe to credits updates
    const unsubscribe = creditsManager.subscribe(setCredits);

    // Initial fetch
    fetchCredits();

    return unsubscribe;
  }, [isSignedIn]);

  const useCredits = async (amount: number): Promise<boolean> => {
    if (!isSignedIn) return false;
    return await creditsManager.useCredits(amount);
  };

  const refreshCredits = async (): Promise<void> => {
    if (!isSignedIn) return;
    try {
      setError(null);
      await creditsManager.fetchCreditsInternal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh credits');
    }
  };

  return {
    credits,
    loading,
    error,
    useCredits,
    refreshCredits,
    hasCredits: credits.remaining > 0,
  };
};

export { CreditsManager };
export default CreditsManager;