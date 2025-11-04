"use client"; // This line is CRITICAL for the App Router

// We don't use next/head here. Metadata is handled in layout.js or this page.
import { useState, useEffect } from 'react';

// --- Configuration ---
// These are the categories NewsAPI supports.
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

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState("general"); // Default category
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // This function runs whenever the 'category' state changes.
    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // We fetch from OUR OWN backend API route.
        // This path `/api/news` will work perfectly.
        const response = await fetch(`/api/news?category=${category}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch news from server');
        }
        
        const data = await response.json();
        
        // Check if the API call inside our backend was successful
        if (data.error) {
          throw new Error(data.error);
        }

        setArticles(data.articles || []); // NewsAPI returns articles in an 'articles' array
      } catch (err) {
        setError(err.message);
        setArticles([]); // Clear articles on error
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [category]); // The dependency array ensures this runs when 'category' changes

  return (
    // Note: The <Head> component is removed. 
    // You can add metadata in your `app/layout.js` file.
    <div className="flex flex-col min-h-screen font-sans bg-gray-50">
      
      {/* --- Header --- */}
      <header className="sticky top-0 z-10 w-full bg-white shadow-md">
        <div className="container px-4 py-4 mx-auto max-w-7xl">
          <h1 className="text-3xl font-bold text-gray-800">
            Top Headlines
          </h1>
          <p className="text-gray-500">
            Displaying <span className="font-semibold text-blue-600">{category}</span> news for US.
          </p>
        </div>
      </header>
      
      {/* --- Category Navigation --- */}
      <nav className="w-full bg-gray-100 border-b border-gray-200">
         <div className="container px-4 mx-auto max-w-7xl">
           <div className="flex flex-wrap items-center gap-2 py-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`
                  px-4 py-2 text-sm font-medium rounded-full transition-all duration-200
                  ${category === cat 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-300'
                  }
                `}
              >
                {/* Capitalize first letter */}
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
           </div>
         </div>
      </nav>

      {/* --- Main Content --- */}
      <main className="grow w-full py-8">
        <div className="container px-4 mx-auto max-w-7xl">
          {loading && (
            <div className="text-center text-gray-500">
              <svg className="inline w-8 h-8 mr-2 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                  <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0492C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5424 39.6781 93.9676 39.0409Z" fill="className"/>
              </svg>
              Loading Articles...
            </div>
          )}

          {error && (
            <div className="text-center text-red-600 bg-red-100 p-4 rounded-lg">
              <strong>Error:</strong> {error}
            </div>
          )}

          {!loading && !error && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.length === 0 ? (
                <p className="col-span-3 text-center text-gray-500">
                  No articles found for this category.
                </p>
              ) : (
                articles.map((article, index) => (
                  <ArticleCard key={article.url || index} article={article} />
                ))
              )}
            </div>
          )}
        </div>
      </main>

      {/* --- Footer --- */}
      <footer className="w-full p-4 mt-8 text-center text-gray-500 bg-gray-100 border-t">
        Powered by Next.js | News from NewsAPI
      </footer>
    </div>
  );
}

// --- Article Card Component ---
function ArticleCard({ article }) {
  // Use a placeholder image if urlToImage is null
  const imageUrl = article.urlToImage || 'https://placehold.co/600x400/e2e8f0/64748b?text=News';
  
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex flex-col overflow-hidden transition-all duration-300 bg-white border border-gray-200 rounded-lg shadow-md group hover:shadow-xl hover:-translate-y-1"
    >
      {/* Article Image */}
      <div className="relative w-full h-48 overflow-hidden">
        <img
          src={imageUrl}
          alt={article.title || 'Article image'}
          // Use 'object-cover' to fill the space
          className="absolute object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
          // Add a fallback in case the image fails to load
          onError={(e) => { e.target.onerror = null; e.targe.src = 'https://placehold.co/600x400/e2e8f0/64748b?text=Image+Not+Available'; }}
        />
      </div>
      
      {/* Article Content */}
      <div className="flex flex-col grow p-5">
        <span className="mb-2 text-sm font-semibold text-blue-600">
          {article.source?.name || 'Unknown Source'}
        </span>
        <h3 className="mb-3 text-lg font-bold text-gray-800 group-hover:text-blue-700">
          {article.title || 'No Title'}
        </h3>
        <p className="grow mb-4 text-sm text-gray-600 line-clamp-3">
          {article.description || 'No description available.'}
        </p>
        <span className="text-xs text-gray-400">
          {new Date(article.publishedAt).toLocaleString()}
        </span>
      </div>
    </a>
  );
}
