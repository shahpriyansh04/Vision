"use client"
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DemoBadge from './demo-badge';

function SearchPage({ query }) {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchResults = async () => {
      setResults(null);
      if (!query.trim()) return;

      setIsLoading(true);
      setError('');

      try {
        setResults(await api(`/search?keywords=${encodeURIComponent(query)}`));
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  const extractVideoId = (url) => {
    const match = url.match(/(?:https?:\/\/)?(?:www\.)?youtu(?:be\.com\/watch\?v=|\.be\/)([\w\-_]+)/);
    return match && match[1];
  };

  const LINK = "mt-2 inline-block text-sm font-medium underline decoration-input underline-offset-4 hover:decoration-foreground";
  const HEADING = "mb-1 flex flex-wrap items-center gap-2.5 font-display text-xl";

  return (
    <div className="mx-auto max-w-6xl">
      {!query.trim() && (
        <p className="text-muted-foreground">
          Load a lecture to find related videos and articles.
        </p>
      )}
      {error && <p className="text-destructive">{error}</p>}

      {/* Results Section */}
      {results && (
        <div className="space-y-9">
          {/* Videos Section */}
          <section>
            <h2 className={HEADING}>
              Video Lectures
              {results.demo.videos && <DemoBadge>Demo: search links</DemoBadge>}
            </h2>
            {results.errors.videos && (
              <p className="text-destructive">{results.errors.videos}</p>
            )}
            {!results.errors.videos && results.videos.length === 0 && (
              <p className="text-muted-foreground">Nothing found for these keywords.</p>
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(230px,100%),1fr))] gap-x-7">
              {results.videos.map((video, index) => (
                <div key={index} className="min-w-0 border-b py-4 break-words">
                  {extractVideoId(video.url) && (
                    <iframe
                      className="mb-3 aspect-video w-full"
                      src={`https://www.youtube.com/embed/${extractVideoId(video.url)}`}
                      title={video.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                  <h3 className="line-clamp-3 text-[15px] font-semibold">{video.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{video.channel}</p>
                  <a href={video.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                    {extractVideoId(video.url) ? "Watch on YouTube" : "Search on YouTube"} →
                  </a>
                </div>
              ))}
            </div>
          </section>

          {/* Articles Section */}
          <section>
            <h2 className={HEADING}>
              Research Articles
              {results.demo.articles && <DemoBadge>Demo: search links</DemoBadge>}
            </h2>
            {results.errors.articles && (
              <p className="text-destructive">{results.errors.articles}</p>
            )}
            {!results.errors.articles && results.articles.length === 0 && (
              <p className="text-muted-foreground">Nothing found for these keywords.</p>
            )}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(230px,100%),1fr))] gap-x-7">
              {results.articles.map((article, index) => (
                <a
                  key={index}
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group min-w-0 border-b py-4 break-words"
                >
                  <h3 className="line-clamp-3 text-[15px] font-semibold">{article.title}</h3>
                  <p className="mt-0.5 line-clamp-4 text-sm text-muted-foreground">{article.snippet}</p>
                  <span className={`${LINK} group-hover:decoration-foreground`}>Read Article →</span>
                </a>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <p role="status" className="animate-pulse text-muted-foreground">Searching educational resources...</p>
      )}
    </div>
  );
}

export { SearchPage };
