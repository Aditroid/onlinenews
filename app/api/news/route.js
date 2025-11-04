import { NextResponse } from 'next/server';

// Revalidate the data every hour (3600 seconds)
export const revalidate = 3600;

export async function GET(request) {
  try {
    // 1. Get the category from the query parameters
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'general';
    
    // 2. Validate the category
    const validCategories = ['general', 'business', 'entertainment', 'health', 'science', 'sports', 'technology'];
    if (!validCategories.includes(category)) {
      return NextResponse.json(
        { error: 'Invalid category' },
        { status: 400 }
      );
    }

    // 3. Get the API key from environment variables
    const API_KEY = process.env.NEWS_API_KEY;
    
    if (!API_KEY) {
      console.error('API key is missing');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // 4. Build the NewsAPI URL
    const apiUrl = `https://newsapi.org/v2/top-headlines?country=us&category=${encodeURIComponent(category)}&pageSize=100&apiKey=${API_KEY}`;
    
    // 5. Make the request to NewsAPI with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    try {
      const response = await fetch(apiUrl, {
        signal: controller.signal,
        next: { revalidate: 3600 }, // Cache for 1 hour
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('NewsAPI Error:', errorData);
        throw new Error('Failed to fetch news');
      }

      const data = await response.json();
      
      // 6. Format and return the response
      return NextResponse.json({
        status: 'success',
        totalResults: data.totalResults,
        articles: data.articles || []
      });

    } catch (fetchError) {
      clearTimeout(timeoutId);
      console.error('Fetch Error:', fetchError);
      throw new Error('Failed to connect to news service');
    }

  } catch (error) {
    console.error('Server Error:', error);
    return NextResponse.json(
      { 
        status: 'error',
        message: error.message || 'An unexpected error occurred',
        code: error.code
      },
      { status: error.status || 500 }
    );
  }
}