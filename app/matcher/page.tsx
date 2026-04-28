"use client"

import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import { motion, AnimatePresence } from 'framer-motion'
import Tilt from 'react-parallax-tilt'

// --- Custom Typewriter Component ---
const TypewriterText = ({ text }: { text: string }) => {
  const [displayedText, setDisplayedText] = useState('')

  useEffect(() => {
    setDisplayedText('') // Reset when text changes
    let i = 0
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i))
        i++
      } else {
        clearInterval(typingInterval)
      }
    }, 25) // Speed of typing in milliseconds
    return () => clearInterval(typingInterval)
  }, [text])

  return (
    <span>
      {displayedText}
      <span className="animate-pulse inline-block w-2 h-5 bg-pink-500 ml-1 translate-y-1"></span>
    </span>
  )
}

// --- Quiz Data ---
const questions = [
  {
    question: "You are surrounded by enemies. What is your first move?",
    answers: [
      { text: "Charge in and overwhelm them with raw power!", trait: "Leader" },
      { text: "Analyze their formation for a weak point.", trait: "Strategist" },
      { text: "Form a defensive line to shield my friends.", trait: "Protector" },
      { text: "Use a dirty trick to escape and counterattack.", trait: "Rebel" }
    ]
  },
  {
    question: "What is your biggest flaw?",
    answers: [
      { text: "I act before I think.", trait: "Leader" },
      { text: "I overthink and hesitate.", trait: "Strategist" },
      { text: "I put others before myself to a fault.", trait: "Protector" },
      { text: "I have authority issues.", trait: "Rebel" }
    ]
  },
  {
    question: "Why do you fight?",
    answers: [
      { text: "To be the absolute best.", trait: "Leader" },
      { text: "To uncover the truth of this world.", trait: "Strategist" },
      { text: "To keep my loved ones safe.", trait: "Protector" },
      { text: "Because nobody tells me what to do.", trait: "Rebel" }
    ]
  }
]

export default function Matcher() {
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [scores, setScores] = useState({ Leader: 0, Strategist: 0, Protector: 0, Rebel: 0 })
  const [showResult, setShowResult] = useState(false)
  const [matchedCharacter, setMatchedCharacter] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleAnswer = async (selectedTrait: keyof typeof scores) => {
    const newScores = { ...scores, [selectedTrait]: scores[selectedTrait] + 1 }
    setScores(newScores)

    const nextQuestion = currentQuestion + 1
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion)
    } else {
      setLoading(true)
      setShowResult(true)
      
      const dominantTrait = Object.keys(newScores).reduce((a, b) => 
        newScores[a as keyof typeof scores] > newScores[b as keyof typeof scores] ? a : b
      )

      const { data, error } = await supabase
        .from('characters')
        .select('*')
        .eq('personality_type', dominantTrait)
      
      if (data && data.length > 0) {
        const randomIndex = Math.floor(Math.random() * data.length)
        const finalCharacter = data[randomIndex]
        setMatchedCharacter(finalCharacter)

        // --- NEW: SAVE TO DATABASE IF LOGGED IN ---
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          await supabase.from('user_profiles').upsert({
            id: session.user.id,
            matched_character: finalCharacter
          })
        }
        // ------------------------------------------
      }
      setLoading(false)
    }
  }

  const progress = ((currentQuestion) / questions.length) * 100;

  return (
    <main className="min-h-screen flex items-center justify-center p-4 md:p-10 bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 text-slate-100 overflow-hidden selection:bg-purple-500 selection:text-white">
      
      <div className="bg-white/5 backdrop-blur-2xl border border-white/10 p-8 md:p-12 rounded-3xl shadow-[0_0_80px_rgba(168,85,247,0.15)] max-w-4xl w-full relative z-10">
        
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-pink-600/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="relative z-10">
          {!showResult ? (
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-black mb-10 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 tracking-tight drop-shadow-sm">
                Soul Resonance Test
              </h1>
              
              <div className="min-h-[300px]"> 
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentQuestion}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                  >
                    <h2 className="text-2xl md:text-3xl font-semibold leading-relaxed text-white drop-shadow-md mb-8">
                      {questions[currentQuestion].question}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                      {questions[currentQuestion].answers.map((answer, index) => (
                        <button 
                          key={index}
                          onClick={() => handleAnswer(answer.trait as keyof typeof scores)}
                          className="group relative bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-400/50 p-6 rounded-2xl transition-all duration-300 text-lg font-medium text-left shadow-lg hover:shadow-purple-500/20 overflow-hidden"
                        >
                          <span className="relative z-10 text-slate-300 group-hover:text-white transition-colors">
                            {answer.text}
                          </span>
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/0 via-purple-600/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 -translate-x-full group-hover:translate-x-full"></div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Progress Bar */}
              <div className="mt-12">
                <div className="w-full bg-white/5 rounded-full h-2 mb-3 overflow-hidden shadow-inner">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_15px_rgba(168,85,247,0.8)]"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <p className="text-xs text-purple-300/60 font-black tracking-[0.2em] uppercase">
                  Phase {currentQuestion + 1} // {questions.length}
                </p>
              </div>
            </div>
          ) : (
            <div>
              {loading ? (
                <motion.div 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                  className="text-center py-24"
                >
                  <div className="relative w-24 h-24 mx-auto mb-8">
                    <div className="absolute inset-0 border-t-4 border-purple-500 border-solid rounded-full animate-spin"></div>
                    <div className="absolute inset-2 border-r-4 border-pink-500 border-solid rounded-full animate-[spin_1.5s_linear_infinite_reverse]"></div>
                  </div>
                  <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 tracking-widest uppercase animate-pulse">Syncing...</h2>
                </motion.div>
              ) : matchedCharacter ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="flex flex-col md:flex-row gap-12 items-center md:items-start"
                >
                  {/* 3D Tilt Trading Card */}
                  <div className="w-full md:w-5/12 perspective-1000">
                    <Tilt 
                      glareEnable={true} 
                      glareMaxOpacity={0.4} 
                      glareColor="#a855f7" 
                      glarePosition="all" 
                      scale={1.02} 
                      transitionSpeed={2000}
                      className="rounded-2xl"
                    >
                      <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border-2 border-white/10 group cursor-pointer bg-slate-800">
                        {matchedCharacter.image_url && (
                          <img 
                            src={matchedCharacter.image_url} 
                            alt={matchedCharacter.name} 
                            className="w-full h-full object-cover" 
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
                        <div className="absolute bottom-6 left-6 right-6">
                          <p className="text-purple-400 font-bold tracking-widest uppercase text-xs mb-1 drop-shadow-md">Class: {matchedCharacter.personality_type}</p>
                          <h2 className="text-3xl font-black text-white drop-shadow-lg leading-tight">{matchedCharacter.name}</h2>
                        </div>
                      </div>
                    </Tilt>
                  </div>

                  <div className="w-full md:w-7/12 flex flex-col h-full justify-center pt-4">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 font-bold tracking-widest uppercase text-xs mb-6 w-max shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                      </span>
                      100% Synchronization
                    </div>
                    
                    <h3 className="text-2xl font-medium text-slate-300 mb-8 pb-6 border-b border-white/10">
                      Universe: <span className="text-white font-bold">{matchedCharacter.anime}</span>
                    </h3>
                    
                    <div className="bg-black/30 p-6 md:p-8 rounded-2xl border border-white/5 mb-10 shadow-inner backdrop-blur-md min-h-[200px]">
                      <h4 className="text-xs font-black tracking-widest uppercase text-pink-400 mb-4 flex items-center gap-2">
                        Terminal Output
                      </h4>
                      <p className="text-slate-200 text-lg leading-relaxed font-medium">
                        <TypewriterText text={matchedCharacter.description} />
                      </p>
                    </div>
                    
                    <button 
                      onClick={() => window.location.reload()}
                      className="w-full relative overflow-hidden group bg-white/5 border border-purple-500/50 text-white px-8 py-4 rounded-xl font-black text-lg transition-all duration-300 hover:bg-purple-600 hover:border-purple-600 hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] hover:-translate-y-1"
                    >
                      Initialize Recalibration
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-10">
                  <h2 className="text-3xl font-bold mb-4 text-red-400">Void Entity Detected</h2>
                  <button onClick={() => window.location.reload()} className="bg-white/10 text-white px-8 py-3 rounded-xl border border-white/20">System Restart</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}