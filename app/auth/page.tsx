"use client"

import { useState } from 'react'
import { supabase } from '../../supabaseClient'
import { motion } from 'framer-motion'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    if (isLogin) {
      // LOGIN LOGIC
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage(error.message)
      else window.location.href = '/' // Redirect to Hub on success
    } else {
      // SIGNUP LOGIC
      const { error } = await supabase.auth.signUp({ email, password })
      if (error) setMessage(error.message)
      else {
        setMessage('Account created successfully! Logging you in...')
        // Give them a second to read the success message before redirecting
        setTimeout(() => window.location.href = '/', 1500)
      }
    }
    setLoading(false)
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-slate-950">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl"
      >
        <h1 className="text-3xl font-black text-white mb-2 text-center">
          {isLogin ? 'Welcome Back' : 'Join the Nexus'}
        </h1>
        <p className="text-slate-400 text-center mb-8">
          {isLogin ? 'Enter your credentials to access your Hub.' : 'Create an account to save your soul match.'}
        </p>

        {message && (
          <div className={`mb-6 p-3 rounded text-center font-bold ${message.includes('success') ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleAuth} className="flex flex-col gap-5">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Email Address</label>
            <input 
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} 
              className="w-full bg-slate-950 text-white border border-slate-800 p-4 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all" 
              required 
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Password</label>
            <input 
              type="password" value={password} onChange={(e) => setPassword(e.target.value)} 
              className="w-full bg-slate-950 text-white border border-slate-800 p-4 rounded-xl focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none transition-all" 
              required 
            />
          </div>
          <button 
            type="submit" disabled={loading}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black p-4 rounded-xl hover:opacity-90 transition-opacity mt-2"
          >
            {loading ? 'Processing...' : (isLogin ? 'Initialize Login' : 'Register Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => { setIsLogin(!isLogin); setMessage(''); }}
            className="text-slate-400 hover:text-white transition-colors text-sm"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
          </button>
        </div>
      </motion.div>
    </main>
  )
}