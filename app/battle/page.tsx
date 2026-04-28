"use client"
import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../supabaseClient'
import { motion } from 'framer-motion'

export default function BattleSim() {
  const [myCollection, setMyCollection] = useState<any[]>([])
  const [playerUnit, setPlayerUnit] = useState<any>(null)
  const [enemyUnit, setEnemyUnit] = useState<any>(null)
  
  const [battleLog, setBattleLog] = useState<string[]>([])
  const [isFighting, setIsFighting] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)
  
  // Auto-scroll the battle log to the bottom
  const logEndRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [battleLog])

  useEffect(() => {
    fetchCollection()
  }, [])

  const fetchCollection = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      const { data } = await supabase.from('gacha_collection').select('*').eq('user_id', session.user.id)
      if (data) setMyCollection(data)
    }
  }

  // 1. Select your operative and give them a baseline of 500 HP
  const handleSelectUnit = (index: number) => {
    const char = myCollection[index]
    if (char) {
      setPlayerUnit({ ...char, maxHp: 500, currentHp: 500 })
      setWinner(null)
      setBattleLog(["Unit selected. Awaiting enemy scan..."])
      findOpponent()
    }
  }

  // 2. Fetch a random enemy from Jikan and generate random stats to match your DB
  const findOpponent = async () => {
    try {
      const res = await fetch('https://api.jikan.moe/v4/random/characters')
      const json = await res.json()
      
      setEnemyUnit({
        name: json.data.name,
        image_url: json.data.images.webp.image_url,
        maxHp: 500,
        currentHp: 500,
        attack: Math.floor(Math.random() * 50) + 50, // 50 to 100
        defense: Math.floor(Math.random() * 40) + 40, // 40 to 80
        speed: Math.floor(Math.random() * 30) + 30    // 30 to 60
      })
      setBattleLog(prev => [...prev, "WARNING: Hostile entity detected."])
    } catch (err) {
      console.error(err)
    }
  }

  // 3. The React Game Engine (Calculate instantly, playback slowly)
  const startBattle = () => {
    if (!playerUnit || !enemyUnit) return
    setIsFighting(true)
    setWinner(null)
    setBattleLog(["Initiating combat sequence..."])

    let pHP = 500
    let eHP = 500
    const events: any[] = []

    // Speed Check
    let isPlayerTurn = playerUnit.speed >= enemyUnit.speed
    events.push({
      log: isPlayerTurn ? `>> SPEED ADVANTAGE: ${playerUnit.character_name} moves first!` : `>> OUTSPED: ${enemyUnit.name} strikes first!`,
      pHP, eHP
    })

    // The calculation loop
    while(pHP > 0 && eHP > 0) {
      if(isPlayerTurn) {
        // Damage = Attack * Random Multiplier - Enemy Defense
        const rawDmg = Math.floor(playerUnit.attack * (1 + Math.random() * 0.5) - (enemyUnit.defense * 0.5))
        const dmg = Math.max(15, rawDmg) // Minimum 15 damage so battles don't take forever
        eHP -= dmg
        events.push({ log: `${playerUnit.character_name} lands a hit for ${dmg} DMG!`, pHP, eHP: Math.max(0, eHP) })
      } else {
        const rawDmg = Math.floor(enemyUnit.attack * (1 + Math.random() * 0.5) - (playerUnit.defense * 0.5))
        const dmg = Math.max(15, rawDmg)
        pHP -= dmg
        events.push({ log: `${enemyUnit.name} counterattacks for ${dmg} DMG!`, pHP: Math.max(0, pHP), eHP })
      }
      isPlayerTurn = !isPlayerTurn
    }

    // Determine outcome
    if (pHP > 0) {
      events.push({ log: `VICTORY! ${enemyUnit.name} was neutralized.`, pHP, eHP: 0, winner: 'player' })
    } else {
      events.push({ log: `DEFEAT! ${playerUnit.character_name} was wiped out.`, pHP: 0, eHP, winner: 'enemy' })
    }

    // 4. The Playback Timer
    let step = 0
    const playbackInterval = setInterval(() => {
      if (step < events.length) {
        const currentEvent = events[step]
        setBattleLog(prev => [...prev, currentEvent.log])
        setPlayerUnit((prev: any) => ({ ...prev, currentHp: currentEvent.pHP }))
        setEnemyUnit((prev: any) => ({ ...prev, currentHp: currentEvent.eHP }))
        
        if (currentEvent.winner) setWinner(currentEvent.winner)
        step++
      } else {
        clearInterval(playbackInterval)
        setIsFighting(false)
      }
    }, 1200) // 1.2 seconds between each move
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 md:p-10 text-white pt-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-red-500">
            Combat Simulator
          </h1>
          <p className="text-slate-400 mt-2 uppercase tracking-widest text-sm font-bold">Tactical Engagement Zone</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-center">
          
          {/* LEFT: Player Unit */}
          <div className="bg-slate-900 p-6 rounded-3xl border-2 border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.1)] relative overflow-hidden">
            <h3 className="text-blue-400 font-black mb-4 uppercase tracking-widest text-center">Your Operative</h3>
            
            {playerUnit ? (
              <>
                <div className="relative">
                  <img src={playerUnit.image_url} className="w-full aspect-[3/4] object-cover rounded-2xl mb-4 border-2 border-blue-500 shadow-lg" />
                  {/* Player HP Bar */}
                  <div className="absolute bottom-4 inset-x-4 bg-slate-950 p-2 rounded-lg border border-slate-700">
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-blue-400">INTEGRITY</span>
                      <span>{playerUnit.currentHp} / {playerUnit.maxHp}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        animate={{ width: `${(playerUnit.currentHp / playerUnit.maxHp) * 100}%` }}
                        className="h-full bg-blue-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold uppercase mb-4">
                  <div className="bg-slate-950 py-2 rounded border border-slate-800"><span className="text-slate-500 block text-[10px]">ATK</span>{playerUnit.attack}</div>
                  <div className="bg-slate-950 py-2 rounded border border-slate-800"><span className="text-slate-500 block text-[10px]">DEF</span>{playerUnit.defense}</div>
                  <div className="bg-slate-950 py-2 rounded border border-slate-800"><span className="text-slate-500 block text-[10px]">SPD</span>{playerUnit.speed}</div>
                </div>
              </>
            ) : (
              <div className="w-full aspect-[3/4] bg-slate-950 rounded-2xl mb-4 border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-600 font-bold uppercase tracking-widest">
                Select Unit
              </div>
            )}

            <select 
              disabled={isFighting}
              onChange={(e) => handleSelectUnit(parseInt(e.target.value))} 
              className="w-full bg-slate-950 p-4 rounded-xl outline-none border border-slate-800 font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              <option value="-1">Deploy from Collection...</option>
              {myCollection.map((c, i) => <option key={c.id} value={i}>{c.character_name}</option>)}
            </select>
          </div>

          {/* CENTER: The Battle Console */}
          <div className="flex flex-col h-full justify-center">
            
            <button 
              onClick={startBattle} 
              disabled={isFighting || !playerUnit || !enemyUnit || winner !== null}
              className={`w-full font-black py-6 rounded-2xl text-3xl italic uppercase tracking-tighter transition-all shadow-2xl mb-8
                ${isFighting ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 
                  winner ? 'bg-slate-800 text-slate-500 opacity-50' :
                  'bg-red-600 hover:bg-red-500 text-white shadow-red-500/20 hover:scale-105 active:scale-95'}`}
            >
              {isFighting ? "ENGAGED" : winner ? "MATCH OVER" : "ENGAGE"}
            </button>

            {/* Combat Log */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 h-64 overflow-y-auto font-mono text-sm relative shadow-inner">
              <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-slate-950 to-transparent z-10 pointer-events-none"></div>
              
              {battleLog.length === 0 ? (
                <p className="text-slate-600 text-center mt-20">Awaiting deployment...</p>
              ) : (
                <div className="space-y-3 pb-4">
                  {battleLog.map((log, i) => (
                    <motion.p 
                      initial={{ opacity: 0, x: -10 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      key={i}
                      className={`${
                        log.includes('VICTORY') ? 'text-green-400 font-bold text-lg' : 
                        log.includes('DEFEAT') ? 'text-red-500 font-bold text-lg' : 
                        log.includes('DMG') ? 'text-yellow-400' : 'text-slate-400'
                      }`}
                    >
                      &gt; {log}
                    </motion.p>
                  ))}
                  <div ref={logEndRef} />
                </div>
              )}
            </div>

            {winner && (
              <button onClick={() => findOpponent()} className="mt-4 bg-slate-800 hover:bg-slate-700 font-bold py-3 rounded-xl border border-slate-600 transition-colors">
                Scan for New Target
              </button>
            )}
          </div>

          {/* RIGHT: Enemy Unit */}
          <div className="bg-slate-900 p-6 rounded-3xl border-2 border-red-500/30 shadow-[0_0_30px_rgba(220,38,38,0.1)] relative overflow-hidden">
            <h3 className="text-red-400 font-black mb-4 uppercase tracking-widest text-center">Rogue Entity</h3>
            
            {enemyUnit ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="relative">
                  <img src={enemyUnit.image_url} className="w-full aspect-[3/4] object-cover rounded-2xl mb-4 border-2 border-red-500 shadow-lg" />
                  {/* Enemy HP Bar */}
                  <div className="absolute bottom-4 inset-x-4 bg-slate-950 p-2 rounded-lg border border-slate-700">
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="text-red-400">INTEGRITY</span>
                      <span>{enemyUnit.currentHp} / {enemyUnit.maxHp}</span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        animate={{ width: `${(enemyUnit.currentHp / enemyUnit.maxHp) * 100}%` }}
                        className="h-full bg-red-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold uppercase">
                  <div className="bg-slate-950 py-2 rounded border border-slate-800"><span className="text-slate-500 block text-[10px]">ATK</span>{enemyUnit.attack}</div>
                  <div className="bg-slate-950 py-2 rounded border border-slate-800"><span className="text-slate-500 block text-[10px]">DEF</span>{enemyUnit.defense}</div>
                  <div className="bg-slate-950 py-2 rounded border border-slate-800"><span className="text-slate-500 block text-[10px]">SPD</span>{enemyUnit.speed}</div>
                </div>
              </motion.div>
            ) : (
              <div className="w-full aspect-[3/4] bg-slate-950 rounded-2xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-600 font-bold uppercase tracking-widest">
                Scanning Sector...
              </div>
            )}
          </div>

        </div>
      </div>
    </main>
  )
}