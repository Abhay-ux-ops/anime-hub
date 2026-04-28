"use client"

import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('cms')
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [stats, setStats] = useState<any[]>([])

  const MASTER_EMAIL = 'ascabhay123@gmail.com' // Change this to your login email

  // CMS State
  const [heroTitle, setHeroTitle] = useState('')
  const [heroSubtitle, setHeroSubtitle] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const [cmsMessage, setCmsMessage] = useState('')

  // Auto-Add State
  const [searchName, setSearchName] = useState('')
  const [selectedTrait, setSelectedTrait] = useState('Leader')
  const [scraping, setScraping] = useState(false)

  useEffect(() => {
    const initializeAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session || session.user.email !== MASTER_EMAIL) {
        window.location.href = '/'
        return;
      }
      setIsAuthorized(true)
      
      const { data: cms } = await supabase.from('site_content').select('*').eq('id', 'homepage').single()
      if (cms) {
        setHeroTitle(cms.hero_title); setHeroSubtitle(cms.hero_subtitle); setAnnouncement(cms.announcement);
      }

      const { data: watchData } = await supabase.from('watchlists').select('title')
      if (watchData) {
        const counts = watchData.reduce((acc: any, curr: any) => {
          acc[curr.title] = (acc[curr.title] || 0) + 1;
          return acc;
        }, {});
        const sortedStats = Object.entries(counts).sort((a: any, b: any) => b[1] - a[1]).slice(0, 10);
        setStats(sortedStats)
      }
    }
    initializeAdmin()
  }, [])

  const handleAutoAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setScraping(true)
    try {
      // 1. Search Jikan for the character
      const res = await fetch(`https://api.jikan.moe/v4/characters?q=${searchName}&limit=1`)
      const json = await res.json()
      const char = json.data[0]

      if (!char) throw new Error("Character not found!")

      // 2. Save to the 'characters' table for the Personality Matcher
      const { error } = await supabase.from('characters').insert([{
        name: char.name,
        anime: char.about?.split('\n')[0] || "Unknown Anime", // Attempt to guess anime from bio
        personality_type: selectedTrait,
        image_url: char.images.webp.image_url,
        description: char.about?.substring(0, 300) || "No description available."
      }])

      if (error) alert(error.message)
      else {
        alert(`${char.name} successfully deployed to Personality Matcher!`)
        setSearchName('')
      }
    } catch (err: any) {
      alert(err.message)
    }
    setScraping(false)
  }

  const handleCmsSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await supabase.from('site_content').update({ hero_title: heroTitle, hero_subtitle: heroSubtitle, announcement: announcement }).eq('id', 'homepage')
    setCmsMessage('Updated successfully!')
  }

  if (!isAuthorized) return <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white font-black">Verifying Clearance...</div>

  return (
    <div className="min-h-screen bg-slate-950 p-10 flex flex-col items-center pt-20 text-white">
      <div className="flex gap-4 mb-8">
        <button onClick={() => setActiveTab('cms')} className={`px-6 py-2 rounded-lg font-bold ${activeTab === 'cms' ? 'bg-purple-600' : 'bg-slate-800'}`}>CMS</button>
        <button onClick={() => setActiveTab('auto-add')} className={`px-6 py-2 rounded-lg font-bold ${activeTab === 'auto-add' ? 'bg-purple-600' : 'bg-slate-800'}`}>Deploy Character</button>
        <button onClick={() => setActiveTab('analytics')} className={`px-6 py-2 rounded-lg font-bold ${activeTab === 'analytics' ? 'bg-purple-600' : 'bg-slate-800'}`}>Analytics</button>
      </div>

      {activeTab === 'cms' && (
        <form onSubmit={handleCmsSubmit} className="w-full max-w-2xl bg-slate-900 p-8 rounded-2xl border border-slate-700 flex flex-col gap-4 shadow-2xl">
          <h2 className="text-2xl font-black italic">HOMEPAGE CONTENT</h2>
          <input type="text" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className="bg-slate-950 p-4 rounded-xl border border-slate-800" placeholder="Hero Title" />
          <textarea value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} className="bg-slate-950 p-4 rounded-xl border border-slate-800" placeholder="Subtitle" />
          <button className="bg-purple-600 p-4 rounded-xl font-black uppercase italic">Apply Live Update</button>
          {cmsMessage && <p className="text-green-400 font-bold">{cmsMessage}</p>}
        </form>
      )}

      {activeTab === 'auto-add' && (
        <form onSubmit={handleAutoAdd} className="w-full max-w-2xl bg-slate-900 p-8 rounded-2xl border border-pink-500/30 flex flex-col gap-6 shadow-2xl shadow-pink-500/10">
          <div>
            <h2 className="text-2xl font-black italic">AUTO-SCRAPER: MATCHER DB</h2>
            <p className="text-slate-500 text-sm mb-4">Add characters to the Personality Test instantly.</p>
          </div>
          
          <input 
            type="text" 
            value={searchName} 
            onChange={(e) => setSearchName(e.target.value)} 
            className="bg-slate-950 p-4 rounded-xl border border-slate-800 focus:border-pink-500 outline-none" 
            placeholder="Type Character Name (e.g. Levi Ackerman)" 
            required
          />

          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 uppercase">Assigned Archetype</label>
            <select 
                value={selectedTrait} 
                onChange={(e) => setSelectedTrait(e.target.value)}
                className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-pink-400 font-bold"
            >
              <option value="Leader">Leader</option>
              <option value="Strategist">Strategist</option>
              <option value="Protector">Protector</option>
              <option value="Rebel">Rebel</option>
            </select>
          </div>

          <button 
            type="submit" 
            disabled={scraping}
            className="bg-gradient-to-r from-pink-600 to-purple-600 p-5 rounded-xl font-black uppercase italic hover:opacity-90 disabled:opacity-50"
          >
            {scraping ? 'SCRAPING JIKAN DATABASE...' : 'INJECT INTO MATCHER'}
          </button>
        </form>
      )}

      {activeTab === 'analytics' && (
        <div className="w-full max-w-2xl bg-slate-900 p-8 rounded-2xl border border-slate-700">
          <h2 className="text-2xl font-black mb-6">WATCHLIST METRICS</h2>
          <div className="space-y-4">
            {stats.map(([title, count]: any, i) => (
              <div key={i} className="flex justify-between bg-slate-950 p-4 rounded-xl border border-slate-800">
                <span className="font-bold">{title}</span>
                <span className="text-purple-400 font-black">{count} SAVES</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}