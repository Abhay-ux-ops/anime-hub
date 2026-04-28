"use client"

import { useEffect, useState } from 'react'
import { supabase } from '../../supabaseClient'
import { motion, AnimatePresence } from 'framer-motion'
import Tilt from 'react-parallax-tilt'

export default function GachaSystem() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [canSummon, setCanSummon] = useState(false)
  const [timeLeft, setTimeLeft] = useState('')
  const [isSummoning, setIsSummoning] = useState(false)
  const [pulledCharacter, setPulledCharacter] = useState<any>(null)

  useEffect(() => {
    checkCooldown()
    // Update the countdown timer every second if they can't summon
    const timer = setInterval(checkCooldown, 1000)
    return () => clearInterval(timer)
  }, [])

  const checkCooldown = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    setIsLoggedIn(true)
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('last_gacha_pull')
      .eq('id', session.user.id)
      .single()

    if (!profile || !profile.last_gacha_pull) {
      setCanSummon(true)
      return
    }

    // Time Math: Check if 24 hours (86,400,000 milliseconds) have passed
    const lastPullTime = new Date(profile.last_gacha_pull).getTime()
    const currentTime = new Date().getTime()
    const timeDifference = currentTime - lastPullTime
    const twentyFourHours = 24 * 60 * 60 * 1000

    if (timeDifference >= twentyFourHours) {
      setCanSummon(true)
      setTimeLeft('')
    } else {
      setCanSummon(false)
      const remainingTime = twentyFourHours - timeDifference
      const hours = Math.floor((remainingTime / (1000 * 60 * 60)) % 24)
      const minutes = Math.floor((remainingTime / 1000 / 60) % 60)
      const seconds = Math.floor((remainingTime / 1000) % 60)
      setTimeLeft(`${hours}h ${minutes}m ${seconds}s`)
    }
  }

  const handleSummon = async () => {
    if (!canSummon) return
    setIsSummoning(true)
    setPulledCharacter(null)

    try {
      // 1. Ask Jikan API for a totally random character!
      const response = await fetch('https://api.jikan.moe/v4/random/characters')
      const result = await response.json()
      const charData = result.data

      // Try to find what anime they are from (Jikan stores this in an array)
      const animeName = charData.anime && charData.anime.length > 0 
        ? charData.anime[0].anime.title 
        : "Unknown Universe"

      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        // 2. Save this random character to the user's collection in Supabase
        await supabase.from('gacha_collection').insert([{
          user_id: session.user.id,
          character_name: charData.name,
          anime: animeName,
          image_url: charData.images.webp.image_url,
          personality_type: "Wildcard" // Since it's random, we label them as Wildcards!
        }])

        // 3. Reset their 24-hour timer in the database
        await supabase.from('user_profiles').upsert({
          id: session.user.id,
          last_gacha_pull: new Date().toISOString()
        })
      }

      // 4. Reveal the character!
      setPulledCharacter({
        name: charData.name,
        anime: animeName,
        image_url: charData.images.webp.image_url,
        about: charData.about?.substring(0, 150) + "..." || "A mysterious entity."
      })
      
      setCanSummon(false)
      checkCooldown()

    } catch (error) {
      console.error("Summoning Failed:", error)
      alert("The summoning circle broke. Try again!")
    }
    
    setIsSummoning(false)
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center p-8">
        <h2 className="text-3xl font-black text-white mb-4">Summoning Chamber Locked</h2>
        <p className="text-slate-400 mb-8">You must be logged in to access the daily Gacha system.</p>
        <button onClick={() => window.location.href = '/auth'} className="bg-purple-600 text-white font-bold py-3 px-8 rounded-xl">Login to Summon</button>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col items-center pt-20 px-4 overflow-hidden relative">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="text-center z-10 mb-12">
        <h1 className="text-4xl md:text-6xl font-black text-white mb-4 drop-shadow-lg tracking-tight">
          The Summoning Chamber
        </h1>
        <p className="text-slate-400 text-lg">Extract a random soul from the infinite database. 1 pull per day.</p>
      </div>

      <div className="z-10 w-full max-w-md flex flex-col items-center">
        {!pulledCharacter ? (
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl w-full text-center shadow-2xl relative overflow-hidden">
            
            {isSummoning ? (
              <div className="py-20 flex flex-col items-center">
                <div className="w-24 h-24 border-4 border-purple-500 border-b-transparent border-l-transparent rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 animate-pulse uppercase tracking-widest">
                  Establishing Link...
                </h3>
              </div>
            ) : (
              <div className="py-12">
                <div className="w-32 h-32 mx-auto bg-slate-950 border-4 border-slate-800 rounded-full flex items-center justify-center mb-8 shadow-inner">
                  <span className="text-4xl">🔮</span>
                </div>
                
                {canSummon ? (
                  <button 
                    onClick={handleSummon}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black text-xl py-5 rounded-xl hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:-translate-y-1 transition-all duration-300"
                  >
                    Initiate Summon
                  </button>
                ) : (
                  <div>
                    <h3 className="text-slate-500 font-bold uppercase tracking-widest mb-2 text-sm">System Cooldown</h3>
                    <div className="text-3xl font-black text-white font-mono bg-slate-950 py-4 rounded-xl border border-slate-800">
                      {timeLeft}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <AnimatePresence>
            <motion.div 
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", damping: 15 }}
              className="w-full perspective-1000"
            >
              <Tilt glareEnable={true} glareMaxOpacity={0.5} glareColor="#fff" scale={1.05} className="rounded-2xl">
                <div className="bg-slate-800 border-2 border-yellow-500/50 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(234,179,8,0.2)]">
                  <div className="bg-gradient-to-r from-yellow-600 to-yellow-400 text-black font-black text-center py-2 uppercase tracking-widest text-sm">
                    SSR Rarity Unlocked
                  </div>
                  <div className="relative aspect-[3/4] w-full">
                    <img src={pulledCharacter.image_url} alt={pulledCharacter.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 right-6">
                      <p className="text-yellow-400 font-bold tracking-widest uppercase text-xs mb-1 drop-shadow-md">{pulledCharacter.anime}</p>
                      <h2 className="text-3xl font-black text-white drop-shadow-lg leading-tight">{pulledCharacter.name}</h2>
                    </div>
                  </div>
                  <div className="p-6 bg-slate-900 border-t border-slate-800">
                    <p className="text-slate-400 text-sm leading-relaxed italic">"{pulledCharacter.about}"</p>
                  </div>
                </div>
              </Tilt>
              <button 
                onClick={() => setPulledCharacter(null)}
                className="w-full mt-6 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold py-4 rounded-xl transition-colors"
              >
                Return to Chamber
              </button>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </main>
  )
}