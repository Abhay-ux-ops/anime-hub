"use client"

import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import { motion } from 'framer-motion'
import Link from 'next/link'

export default function Home() {
  const [cms, setCms] = useState({
    hero_title: 'ANIME//HUB SYSTEM',
    hero_subtitle: 'The ultimate database and operative synchronization platform.',
    announcement: 'System Online. Welcome Operative.'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCms = async () => {
      const { data } = await supabase.from('site_content').select('*').eq('id', 'homepage').single()
      if (data) {
        setCms({
          hero_title: data.hero_title || 'ANIME//HUB SYSTEM',
          hero_subtitle: data.hero_subtitle || 'The ultimate database and operative synchronization platform.',
          announcement: data.announcement || 'System Online. Welcome Operative.'
        })
      }
      setLoading(false)
    }
    fetchCms()
  }, [])

  if (loading) return <div className="min-h-screen bg-slate-950 flex justify-center items-center"><div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div></div>

  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden pb-32 pt-20">
      
      {/* Background Glow Elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-red-600/10 rounded-full blur-[150px] pointer-events-none"></div>

      {/* Admin CMS Announcement Bar */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-12 bg-slate-900/50 backdrop-blur-md border border-slate-800 px-6 py-2 rounded-full shadow-lg relative z-10 flex items-center gap-3"
      >
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
        <span className="text-sm font-bold tracking-widest uppercase text-slate-300">{cms.announcement}</span>
      </motion.div>

      {/* Admin CMS Hero Text */}
      <div className="text-center z-10 mb-20 max-w-4xl">
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          className="text-5xl md:text-8xl font-black mb-6 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-500 to-red-500"
        >
          {cms.hero_title}
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          className="text-lg md:text-2xl text-slate-400 font-medium"
        >
          {cms.hero_subtitle}
        </motion.p>
      </div>

      {/* THE 4-PILLAR FEATURE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-7xl relative z-10">
        
        {/* 1. Top Anime */}
        <Link href="/top-anime">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="group h-full bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-purple-500 hover:bg-purple-900/20 transition-all cursor-pointer shadow-xl hover:-translate-y-2"
          >
            <div className="w-16 h-16 bg-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center text-3xl mb-6 border border-purple-500/30 group-hover:scale-110 transition-transform">
              📺
            </div>
            <h2 className="text-2xl font-black mb-2">Global Database</h2>
            <p className="text-slate-400 text-sm leading-relaxed">Browse the top-rated anime, discover new favorites, and build your personal operative watchlist.</p>
          </motion.div>
        </Link>

        {/* 2. Soul Matcher */}
        <Link href="/matcher">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="group h-full bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-pink-500 hover:bg-pink-900/20 transition-all cursor-pointer shadow-xl hover:-translate-y-2"
          >
            <div className="w-16 h-16 bg-pink-500/20 text-pink-400 rounded-2xl flex items-center justify-center text-3xl mb-6 border border-pink-500/30 group-hover:scale-110 transition-transform">
              🧬
            </div>
            <h2 className="text-2xl font-black mb-2">Soul Resonance</h2>
            <p className="text-slate-400 text-sm leading-relaxed">Take the psychological assessment to lock in your official anime character archetype match.</p>
          </motion.div>
        </Link>

        {/* 3. Daily Gacha */}
        <Link href="/gacha">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="group h-full bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-yellow-500 hover:bg-yellow-900/20 transition-all cursor-pointer shadow-xl hover:-translate-y-2"
          >
            <div className="w-16 h-16 bg-yellow-500/20 text-yellow-400 rounded-2xl flex items-center justify-center text-3xl mb-6 border border-yellow-500/30 group-hover:scale-110 transition-transform">
              🔮
            </div>
            <h2 className="text-2xl font-black mb-2">Summoning Pool</h2>
            <p className="text-slate-400 text-sm leading-relaxed">Access the daily gacha system. Pull random SSR operatives to build out your digital collection binder.</p>
          </motion.div>
        </Link>

        {/* 4. Combat Sim */}
        <Link href="/battle">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="group h-full bg-slate-900/80 backdrop-blur-sm border border-slate-800 p-8 rounded-3xl hover:border-red-500 hover:bg-red-900/20 transition-all cursor-pointer shadow-xl hover:-translate-y-2 relative overflow-hidden"
          >
            {/* "NEW" Tag */}
            <div className="absolute top-6 right-6 bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full animate-pulse">
              NEW
            </div>
            <div className="w-16 h-16 bg-red-500/20 text-red-400 rounded-2xl flex items-center justify-center text-3xl mb-6 border border-red-500/30 group-hover:scale-110 transition-transform">
              ⚔️
            </div>
            <h2 className="text-2xl font-black mb-2">Combat Sim</h2>
            <p className="text-slate-400 text-sm leading-relaxed">Deploy your summoned operatives against rogue entities in the turn-based tactical simulation engine.</p>
          </motion.div>
        </Link>

      </div>
    </main>
  )
}