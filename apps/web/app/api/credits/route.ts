import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// Mock data - replace with your actual database logic
const mockCreditsData: Record<string, { total: number; used: number; remaining: number }> = {};

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get or create user credits
    if (!mockCreditsData[userId]) {
      mockCreditsData[userId] = {
        total: 100,
        used: 0,
        remaining: 100
      };
    }

    return NextResponse.json(mockCreditsData[userId]);
  } catch (error) {
    console.error('Credits API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch credits' },
      { status: 500 }
    );
  }
}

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

    // Add credits
    mockCreditsData[userId].total += amount;
    mockCreditsData[userId].remaining += amount;

    return NextResponse.json(mockCreditsData[userId]);
  } catch (error) {
    console.error('Add credits API error:', error);
    return NextResponse.json(
      { error: 'Failed to add credits' },
      { status: 500 }
    );
  }
}