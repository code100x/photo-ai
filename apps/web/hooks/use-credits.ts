import { BACKEND_URL } from "@/app/config";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "./useAuth";
import { creditUpdateEvent } from "@/hooks/usePayment";

// Singleton state management for credits
class CreditsManager {
  private subscribers: Set<(credits: number, loading: boolean) => void> = new Set();
  private credits: number = 0;
  private loading: boolean = true;
  private fetchPromise: Promise<void> | null = null;
  private intervalId: NodeJS.Timeout | null = null;
  private eventListenerAdded: boolean = false;

  subscribe(callback: (credits: number, loading: boolean) => void) {
    this.subscribers.add(callback);
    // Immediately notify with current state
    callback(this.credits, this.loading);
    
    return () => {
      this.subscribers.delete(callback);
      // Clean up if no more subscribers
      if (this.subscribers.size === 0) {
        this.cleanup();
      }
    };
  }

  private notifySubscribers() {
    this.subscribers.forEach(callback => callback(this.credits, this.loading));
  }

  private async fetchCreditsInternal(getToken: () => Promise<string | null>) {
    // Prevent multiple simultaneous fetches
    if (this.fetchPromise) {
      return this.fetchPromise;
    }

    this.fetchPromise = this.doFetch(getToken);
    try {
      await this.fetchPromise;
    } finally {
      this.fetchPromise = null;
    }
  }

  private async doFetch(getToken: () => Promise<string | null>) {
    try {
      this.loading = true;
      this.notifySubscribers();

      const token = await getToken();
      if (!token) return;

      const response = await fetch(`${BACKEND_URL}/payment/credits`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });

      if (response.ok) {
        const data = await response.json();
        this.credits = data.credits;
      }
    } catch (error) {
      console.error("Error fetching credits:", error);
    } finally {
      this.loading = false;
      this.notifySubscribers();
    }
  }

  async fetchCredits(getToken: () => Promise<string | null>) {
    await this.fetchCreditsInternal(getToken);
  }

  setupPeriodicFetch(getToken: () => Promise<string | null>) {
    // Only set up interval once
    if (this.intervalId) return;

    this.intervalId = setInterval(() => {
      this.fetchCreditsInternal(getToken);
    }, 60 * 1000);

    // Set up event listener only once
    if (!this.eventListenerAdded) {
      const handleCreditUpdate = (event: Event) => {
        console.log("Credit update event received");
        if (event instanceof CustomEvent && event.detail) {
          this.credits = event.detail;
          this.notifySubscribers();
        }
        // Also fetch latest from server
        this.fetchCreditsInternal(getToken);
      };

      creditUpdateEvent.addEventListener("creditUpdate", handleCreditUpdate);
      this.eventListenerAdded = true;
    }
  }

  updateCredits(credits: number) {
    this.credits = credits;
    this.notifySubscribers();
  }

  private cleanup() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    // Note: We don't remove the event listener as other instances might still need it
  }
}

// Global instance
const creditsManager = new CreditsManager();

export function useCredits() {
  const { getToken } = useAuth();
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCredits = useCallback(async () => {
    await creditsManager.fetchCredits(getToken);
  }, [getToken]);

  useEffect(() => {
    // Subscribe to credits updates
    const unsubscribe = creditsManager.subscribe((newCredits, newLoading) => {
      setCredits(newCredits);
      setLoading(newLoading);
    });

    // Initial fetch and setup periodic updates
    creditsManager.fetchCredits(getToken);
    creditsManager.setupPeriodicFetch(getToken);

    return unsubscribe;
  }, [getToken, fetchCredits]);

  return { credits, loading };
}

