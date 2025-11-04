import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Test if environment variables are loading
    const apiKey = process.env.NEWS_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is not configured on the server.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Test successful!',
      apiKeyConfigured: !!apiKey,
      // Don't expose the actual API key in the response
      apiKeyLength: apiKey ? apiKey.length : 0
    });
  } catch (error) {
    console.error('Test endpoint error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
