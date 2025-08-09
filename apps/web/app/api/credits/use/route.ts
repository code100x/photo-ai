import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// Mock data - replace with your actual database logic
const mockCreditsData: Record<string, { total: number; used: number; remaining: number }> = {};

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { amount } = await request.json();

    if (!mockCreditsData[userId]) {
      mockCreditsData[userId] = {
        total: 100,
        used: 0,
        remaining: 100
      };
    }

    // Check if user has enough credits
    if (mockCreditsData[userId].remaining < amount) {
      return NextResponse.json(
        { error: 'Insufficient credits' },
        { status: 400 }
      );
    }

    // Use credits
    mockCreditsData[userId].used += amount;
    mockCreditsData[userId].remaining -= amount;

    return NextResponse.json(mockCreditsData[userId]);
  } catch (error) {
    console.error('Use credits API error:', error);
    return NextResponse.json(
      { error: 'Failed to use credits' },
      { status: 500 }
    );
  }
}