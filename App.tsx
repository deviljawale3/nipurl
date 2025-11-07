import React, { useState, useEffect, useRef } from 'react';
import { ShortenedUrl } from './types';
import { generateShortUrlSlug } from './services/geminiService';
import UrlInputForm from './components/UrlInputForm';
import UrlHistory from './components/UrlHistory';
import { NipLogo } from './components/icons';

const STORAGE_KEY = 'nip-url-shortener-history';

const App: React.FC = () => {
  const [shortenedUrls, setShortenedUrls] = useState<ShortenedUrl[]>(() => {
    try {
      const storedUrls = window.localStorage.getItem(STORAGE_KEY);
      return storedUrls ? JSON.parse(storedUrls) : [];
    } catch (error) {
      console.error("Error reading from localStorage", error);
      return [];
    }
  });
  const [url, setUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(shortenedUrls));
    } catch (error) {
      console.error("Error writing to localStorage", error);
    }
  }, [shortenedUrls]);

  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl);
    if (error) {
      setError(null);
    }
  };

  const setAndFocusError = (message: string) => {
    setError(message);
    inputRef.current?.focus();
  };

  const handleShortenUrl = async () => {
    setIsLoading(true);
    setError(null);

    // Add client-side validation before calling the API
    try {
      new URL(url);
    } catch (_) {
      setAndFocusError("Please enter a valid URL including the protocol (e.g., https://example.com).");
      setIsLoading(false);
      return;
    }

    try {
      const result = await generateShortUrlSlug(url);
      if (result.isValidUrl && result.shortSlug) {
        const newShortenedUrl: ShortenedUrl = {
          id: crypto.randomUUID(),
          originalUrl: url,
          shortUrl: `nip.url/${result.shortSlug}`,
        };
        setShortenedUrls(prev => [newShortenedUrl, ...prev]);
        setUrl(''); // Clear input on success
      } else {
        setAndFocusError(result.errorMessage || "The provided text is not a valid URL.");
      }
    } catch (err) {
      setAndFocusError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setShortenedUrls([]);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-3xl mx-auto flex flex-col items-center gap-12 sm:gap-16">
        <header className="text-center animate-fade-in">
          <div className="flex justify-center items-center gap-4 mb-4">
            <NipLogo className="w-12 h-12" />
            <h1 className="text-4xl sm:text-5xl font-bold font-serif tracking-tight text-white">
              Nip URL Shortener
            </h1>
          </div>
          <p className="text-lg text-mid-text">
            Create short, memorable links with the power of AI.
          </p>
        </header>

        <div className="w-full p-6 sm:p-8 glass-panel rounded-2xl shadow-aura-glow animate-fade-in [animation-delay:150ms]">
          <UrlInputForm 
            ref={inputRef}
            url={url}
            onUrlChange={handleUrlChange}
            onSubmit={handleShortenUrl} 
            isLoading={isLoading} 
            error={error} 
          />
        </div>

        <div className="w-full animate-fade-in [animation-delay:300ms]">
            <UrlHistory urls={shortenedUrls} onClear={handleClearHistory} />
        </div>

      </main>
      <footer className="w-full max-w-3xl mx-auto text-center py-6 mt-auto">
        <p className="text-sm text-mid-text/70">Powered by Google Gemini & React</p>
      </footer>
    </div>
  );
};

export default App;