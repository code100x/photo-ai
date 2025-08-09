"use client";

import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { BACKEND_URL } from "@/app/config";

export const AuthDebug = () => {
  const { user, getToken } = useAuth();
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [testResult, setTestResult] = useState<string>("");

  const testToken = async () => {
    try {
      const token = await getToken();
      console.log("Token:", token);
      
      if (token) {
        // Test the token with analytics endpoint
        const response = await fetch(`${BACKEND_URL}/api/analytics/user?period=30d`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const result = await response.text();
        setTestResult(`Status: ${response.status}, Response: ${result}`);
        
        // Try to decode token (just for debugging - don't do this in production)
        if (token.includes('.')) {
          const parts = token.split('.');
          if (parts.length === 3 && parts[1]) {
            try {
              const payload = JSON.parse(atob(parts[1]));
              setTokenInfo(payload);
            } catch (e) {
              console.error('Failed to decode token:', e);
            }
          }
        }
      } else {
        setTestResult("No token available");
      }
    } catch (error) {
      console.error("Token test error:", error);
      setTestResult(`Error: ${error}`);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-muted/50 space-y-4">
      <h3 className="text-lg font-semibold">Authentication Debug</h3>
      
      <div>
        <strong>User:</strong> {user ? `${user.firstName} ${user.lastName} (${user.id})` : 'Not authenticated'}
      </div>
      
      <button
        onClick={testToken}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Test Token
      </button>
      
      {testResult && (
        <div className="p-3 bg-gray-100 rounded">
          <strong>Test Result:</strong>
          <pre className="text-sm whitespace-pre-wrap">{testResult}</pre>
        </div>
      )}
      
      {tokenInfo && (
        <div className="p-3 bg-yellow-100 rounded">
          <strong>Token Info:</strong>
          <pre className="text-sm">{JSON.stringify(tokenInfo, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};
