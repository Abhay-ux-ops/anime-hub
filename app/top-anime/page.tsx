"use client"

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function TopAnime() {
  const [animeList, setAnimeList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  // NEW: Pagination State
  const [page, setPage] = useState(1)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)

  useEffect(() => {
    const fetchTopAnime = async () => {
      // If it's the first page, show the big spinner. Otherwise, show the small button spinner.
      if (page === 1) setLoading(true)
      else setLoadingMore(true)

      try {
        // Notice we added &page=${page} to the API URL!
        const response = await fetch(`https://api.jikan.moe/v4/top/anime?limit=24&page=${page}`)
        const data = await response.json()
        
        if (page === 1) {
          setAnimeList(data.data)
        } else {
          // The Magic: Take the previous list, and add the new data to the end of it
          setAnimeList((prev) => [...prev, ...data.data])
        }

        // Jikan tells us if there is another page available. If false, we hide the button.
        setHasMore(data.pagination.has_next_page)
        
        setLoading(false)
        setLoadingMore(false)
      } catch (error) {
        console.error("Failed to fetch anime", error)
        setLoading(false)
        setLoadingMore(false)
      }
    }
    
    fetchTopAnime()
  }, [page]) // This tells Next.js: "Re-run this code every time the 'page' number changes!"

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      setPage((prev) => prev + 1) // Increases the page by 1, triggering the useEffect above
    }
  }

  return (
    <main className="min-h-screen p-8 md:p-20 bg-slate-950">
      <h1 className="text-4xl md:text-5xl font-black mb-12 text-white border-l-4 border-purple-500 pl-6">
        Global Leaderboard
      </h1>

      {loading && page === 1 ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 mb-12">
            {animeList.map((anime, index) => (
              <Link href={`/anime/${anime.mal_id}`} key={`${anime.mal_id}-${index}`}>
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  // Math trick: (index % 24) ensures new pages animate instantly instead of waiting
                  transition={{ delay: (index % 24) * 0.05 }} 
                  className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-purple-500/50 hover:shadow-[0_0_30px_rgba(168,85,247,0.2)] transition-all cursor-pointer group relative h-full flex flex-col"
                >
                  <div className="absolute top-4 left-4 z-10 bg-black/80 backdrop-blur-sm text-white font-black px-3 py-1 rounded-lg border border-white/10">
                    #{index + 1}
                  </div>
                  <div className="relative aspect-[3/4] w-full overflow-hidden">
                    <img 
                      src={anime.images.webp.large_image_url} 
                      alt={anime.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80"></div>
                  </div>
                  <div className="p-5 absolute bottom-0 inset-x-0">
                    <h2 className="text-lg font-bold text-white line-clamp-1 drop-shadow-md">{anime.title}</h2>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-purple-400 font-bold text-sm">⭐ {anime.score}</span>
                      <span className="text-slate-300 text-xs uppercase font-bold tracking-wider">{anime.episodes ? `${anime.episodes} EPS` : 'Airing'}</span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>

          {/* NEW: Dynamic Load More Button */}
          {hasMore && (
            <div className="flex justify-center mt-8">
              <button 
                onClick={loadMore}
                disabled={loadingMore}
                className="bg-slate-900 border border-slate-700 hover:border-purple-500 text-white font-bold py-4 px-10 rounded-xl transition-all shadow-lg hover:shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 group"
              >
                {loadingMore ? (
                  <>
                    <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    <span>Accessing Jikan Database...</span>
                  </>
                ) : (
                  <>
                    <span>Load Next 24 Ranks</span>
                    <span className="text-purple-500 group-hover:translate-y-1 transition-transform">↓</span>
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )
}