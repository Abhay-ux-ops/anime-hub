"use client"

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { supabase } from '../../../supabaseClient'

export default function AnimeDetails() {
  const params = useParams()
  const id = params.id
  const [anime, setAnime] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  // Auth & Watchlist State
  const [user, setUser] = useState<any>(null)
  const [isAdded, setIsAdded] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  // Review State
  const [reviews, setReviews] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [rating, setRating] = useState(5)
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch Anime Info
      const res = await fetch(`https://api.jikan.moe/v4/anime/${id}`)
      const json = await res.json()
      setAnime(json.data)

      // 2. Fetch User Session & Profile (for Avatar)
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const { data: profile } = await supabase.from('user_profiles').select('*').eq('id', session.user.id).single()
        setUser({ ...session.user, avatar: profile?.profile_pic_url })

        // Check Watchlist
        const { data: watch } = await supabase.from('watchlists').select('*').eq('user_id', session.user.id).eq('anime_id', id).single()
        if (watch) setIsAdded(true)
      }

      // 3. Fetch Reviews
      const { data: revs } = await supabase.from('reviews').select('*').eq('anime_id', id).order('created_at', { ascending: false })
      if (revs) setReviews(revs)

      setLoading(false)
    }
    if (id) fetchData()
  }, [id])

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return alert("Login to post a Hot Take!")
    setSubmittingReview(true)

    const { error } = await supabase.from('reviews').insert([{
      user_id: user.id,
      anime_id: parseInt(id as string),
      comment: newComment,
      rating: rating,
      user_email: user.email,
      user_avatar: user.avatar // Uses your equipped Gacha avatar!
    }])

    if (!error) {
      setNewComment('')
      // Refresh reviews
      const { data } = await supabase.from('reviews').select('*').eq('anime_id', id).order('created_at', { ascending: false })
      if (data) setReviews(data)
    }
    setSubmittingReview(false)
  }

  const handleAddToWatchlist = async () => {
    if (!user) return (window.location.href = '/auth')
    setActionLoading(true)
    await supabase.from('watchlists').insert([{ user_id: user.id, anime_id: anime.mal_id, title: anime.title, image_url: anime.images.webp.large_image_url }])
    setIsAdded(true)
    setActionLoading(false)
  }

  if (loading) return <div className="min-h-screen bg-slate-950 flex justify-center items-center"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <main className="min-h-screen bg-slate-950 pb-20">
      {/* Banner & Header (Same as before) */}
      <div className="w-full h-[40vh] relative">
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        <img src={anime.images.webp.large_image_url} className="w-full h-full object-cover opacity-30 blur-md" />
        <div className="absolute bottom-0 inset-x-0 h-32 bg-gradient-to-t from-slate-950 to-transparent z-20"></div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-32 relative z-30">
        <div className="flex flex-col md:flex-row gap-10 mb-20">
            {/* Left: Poster */}
            <div className="w-full md:w-1/3">
                <img src={anime.images.webp.large_image_url} className="w-full rounded-2xl shadow-2xl border border-slate-700" />
                <button 
                    onClick={handleAddToWatchlist}
                    disabled={isAdded}
                    className={`w-full font-black py-4 rounded-xl mt-6 transition-all ${isAdded ? 'bg-slate-800 text-slate-500' : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:scale-105'}`}
                >
                    {isAdded ? '✓ Added to Watchlist' : '+ Add to Watchlist'}
                </button>
            </div>

            {/* Right: Content */}
            <div className="w-full md:w-2/3 md:pt-32">
                <h1 className="text-5xl font-black text-white mb-4">{anime.title}</h1>
                <p className="text-slate-400 text-lg leading-relaxed bg-slate-900/50 p-6 rounded-2xl border border-slate-800">{anime.synopsis}</p>
            </div>
        </div>

        {/* --- THE HOT TAKES BOARD --- */}
        <div className="mt-20 border-t border-slate-800 pt-10">
          <h2 className="text-3xl font-black text-white mb-10 flex items-center gap-4">
            <span className="text-pink-500">#</span> User Hot Takes
          </h2>

          {/* Form */}
          {user ? (
            <form onSubmit={handleReviewSubmit} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 mb-12 shadow-xl">
              <div className="flex items-center gap-4 mb-4">
                <img src={user.avatar || 'https://via.placeholder.com/50'} className="w-10 h-10 rounded-full border border-purple-500" />
                <span className="text-slate-300 font-bold">{user.email}</span>
                <select value={rating} onChange={(e) => setRating(parseInt(e.target.value))} className="ml-auto bg-slate-800 text-yellow-400 font-bold p-2 rounded-lg outline-none">
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </div>
              <textarea 
                value={newComment} onChange={(e) => setNewComment(e.target.value)}
                placeholder="What's your hot take on this anime?"
                className="w-full bg-slate-950 text-white p-4 rounded-xl border border-slate-800 focus:border-pink-500 outline-none h-24 mb-4"
                required
              />
              <button disabled={submittingReview} type="submit" className="bg-pink-600 hover:bg-pink-500 text-white font-bold py-3 px-8 rounded-xl transition-all">
                {submittingReview ? 'Syncing...' : 'Deploy Review'}
              </button>
            </form>
          ) : (
            <div className="bg-slate-900 p-8 rounded-2xl text-center border border-dashed border-slate-800 mb-12">
              <p className="text-slate-500 mb-4 font-bold uppercase tracking-widest text-sm">Authentication Required to Post</p>
              <Link href="/auth" className="text-purple-400 hover:text-white underline font-black">Login to join the conversation</Link>
            </div>
          )}

          {/* Review List */}
          <div className="space-y-6">
            {reviews.length > 0 ? reviews.map((rev) => (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={rev.id} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl flex gap-6">
                <img src={rev.user_avatar || 'https://via.placeholder.com/50'} className="w-14 h-14 rounded-full border-2 border-slate-700 object-cover flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-white font-bold">{rev.user_email.split('@')[0]}</h4>
                    <span className="text-yellow-500 font-black">{'★'.repeat(rev.rating)}</span>
                  </div>
                  <p className="text-slate-300 italic">"{rev.comment}"</p>
                  <p className="text-slate-600 text-[10px] uppercase mt-4 tracking-widest">{new Date(rev.created_at).toLocaleDateString()}</p>
                </div>
              </motion.div>
            )) : (
              <p className="text-slate-600 text-center py-10 italic">No hot takes yet. Be the first to deploy one.</p>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}