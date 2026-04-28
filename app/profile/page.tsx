"use client"

import { useEffect, useState } from 'react'
import { supabase } from '../../supabaseClient'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function ProfilePage() {
  const [userEmail, setUserEmail] = useState<string | undefined>('Loading...')
  const [profilePic, setProfilePic] = useState<string | null>(null)
  const [savedCharacter, setSavedCharacter] = useState<any>(null)
  const [watchlist, setWatchlist] = useState<any[]>([])
  const [gachaCollection, setGachaCollection] = useState<any[]>([])
  const [recommendations, setRecommendations] = useState<any[]>([]) // Rec Engine State
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getUserData()
  }, [])

  const getUserData = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      window.location.href = '/auth'
    } else {
      setUserEmail(session.user.email)
      
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()
        
      if (profileData) {
        setSavedCharacter(profileData.matched_character)
        setProfilePic(profileData.profile_pic_url)
      }

      const { data: watchData } = await supabase.from('watchlists').select('*').eq('user_id', session.user.id).order('id', { ascending: false })
      if (watchData) {
        setWatchlist(watchData)
        // --- RECOMMENDATION ENGINE LOGIC ---
        if (watchData.length > 0) {
          try {
            const res = await fetch(`https://api.jikan.moe/v4/anime/${watchData[0].anime_id}`);
            const json = await res.json();
            const genreId = json.data.genres[0]?.mal_id;
            if (genreId) {
              const recRes = await fetch(`https://api.jikan.moe/v4/anime?genres=${genreId}&limit=5&order_by=score&sort=desc`);
              const recJson = await recRes.json();
              setRecommendations(recJson.data);
            }
          } catch (e) { console.error(e) }
        }
      }

      const { data: gachaData } = await supabase.from('gacha_collection').select('*').eq('user_id', session.user.id).order('pulled_at', { ascending: false })
      if (gachaData) setGachaCollection(gachaData)
      
      setLoading(false)
    }
  }

  const handleEquipAvatar = async (url: string) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      await supabase.from('user_profiles').update({ profile_pic_url: url }).eq('id', session.user.id)
      setProfilePic(url)
      window.location.reload()
    }
  }

  if (loading) return <div className="min-h-screen bg-slate-950 flex justify-center items-center"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <main className="min-h-screen p-8 md:p-20 bg-slate-950 pb-24 text-white">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl mb-8 flex flex-col md:flex-row items-center gap-8 shadow-xl">
          <div className="relative">
            {profilePic ? (
              <img src={profilePic} className="w-24 h-24 rounded-full object-cover border-4 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.4)]" />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 border-4 border-slate-900 shadow-[0_0_20px_rgba(168,85,247,0.4)]"></div>
            )}
          </div>
          <div>
            <h1 className="text-sm text-purple-400 font-bold tracking-widest uppercase mb-1 text-center md:text-left">Operative Profile</h1>
            <h2 className="text-2xl md:text-3xl font-black text-white">{userEmail}</h2>
          </div>
        </div>

        {/* Watchlist & Soul Match */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl h-[350px] flex flex-col">
            <h3 className="text-xl font-bold mb-4">Watchlist ({watchlist.length})</h3>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {watchlist.map(anime => (
                <Link href={`/anime/${anime.anime_id}`} key={anime.id} className="flex items-center gap-4 bg-slate-800/30 p-3 rounded-xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                  <img src={anime.image_url} className="w-10 h-14 object-cover rounded" />
                  <h4 className="text-sm font-bold truncate">{anime.title}</h4>
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 h-[350px] flex flex-col justify-center items-center text-center">
            {savedCharacter ? (
              <>
                <img src={savedCharacter.image_url} className="w-32 h-32 rounded-full object-cover border-4 border-purple-500 mb-4" />
                <h3 className="text-2xl font-black">{savedCharacter.name}</h3>
                <p className="text-purple-400 text-sm">{savedCharacter.anime}</p>
              </>
            ) : <p className="text-slate-500">No Soul Match yet.</p>}
          </div>
        </div>

        {/* RECO ENGINE UI */}
        {recommendations.length > 0 && (
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl mb-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><span className="text-purple-500">✨</span> Because of your Watchlist</h3>
            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {recommendations.map(rec => (
                <Link href={`/anime/${rec.mal_id}`} key={rec.mal_id} className="flex-shrink-0 w-32 group">
                  <img src={rec.images.webp.image_url} className="w-full h-44 object-cover rounded-xl border border-slate-700 group-hover:border-purple-500 transition-all" />
                  <p className="text-white text-[10px] font-bold mt-2 truncate">{rec.title}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Gacha Collection */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-xl">
          <h3 className="text-2xl font-black mb-8">Summoned Operatives</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {gachaCollection.map(char => (
              <div key={char.id} onClick={() => handleEquipAvatar(char.image_url)} className="group relative bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-purple-500 transition-all cursor-pointer">
                <img src={char.image_url} className="w-full aspect-[3/4] object-cover" />
                <div className="p-2 bg-slate-900 text-center font-bold text-[10px] truncate">{char.character_name}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </main>
  )
}