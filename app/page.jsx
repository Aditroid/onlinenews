"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';

// --- Configuration ---
const CATEGORIES = [
  "general",
  "business",
  "entertainment",
  "health",
  "science",
  "sports",
  "technology",
];
// ---------------------

function ArticleCard({ article }) {
  const [imgSrc, setImgSrc] = useState(article.urlToImage || '/news.jpeg');
  
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
      <div className="relative h-40 sm:h-48 bg-gray-100">
        <Image
          src={imgSrc}
          alt={article.title || 'News image'}
          fill
          className="object-cover"
          onError={() => {
            setImgSrc('/news.jpeg');
          }}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          priority
        />
      </div>
      <div className="p-4">
        <h2 className="text-xl font-semibold mb-2 line-clamp-2 text-black">{article.title}</h2>
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {article.description || 'No description available.'}
        </p>
        <div className="flex justify-between items-center text-sm text-gray-500 mb-2">
          <span>{article.source?.name || 'Unknown Source'}</span>
          <span>
            {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : ''}
          </span>
        </div>
        {article.url && (
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center"
          >
            Read full story
            <svg className="w-3.5 h-3.5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState("general");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await fetch(`/api/news?category=${category}`, {
          // Add cache control if needed
          next: { revalidate: 3600 } // Revalidate every hour
        });
        
        const result = await response.json();
        
        if (!response.ok) {
          throw new Error(result.message || 'Failed to fetch news');
        }
        
        if (result.status === 'error') {
          throw new Error(result.message || 'Error fetching news');
        }
        
        // Handle the new response format
        setArticles(Array.isArray(result.articles) ? result.articles : []);
        
      } catch (err) {
        console.error('Error fetching news:', err);
        setError(err.message || 'Failed to load news. Please try again later.');
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [category]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center space-x-2 mb-3 sm:mb-0">
              <Image 
                src="/logo.png" 
                alt="QuickNews Logo" 
                width={40} 
                height={40} 
                className="rounded-full"
                priority
              />
              <h1 className="text-2xl font-bold text-gray-900">QuickNews</h1>
            </div>
            <div className="relative w-full sm:w-auto">
              <div className="flex space-x-2 overflow-x-auto pb-3 sm:pb-2 scrollbar-hide -mx-2 px-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                      category === cat
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                ))}
              </div>
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none sm:hidden"></div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
            <div className="flex">
              <div className="shrink-0">
                <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {articles.map((article, index) => (
              <ArticleCard key={article.url || index} article={article} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
