"use client"

import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, setSession] = useState<any>(null)
  const [avatar, setAvatar] = useState<string | null>(null)

  useEffect(() => {
    // Check session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchAvatar(session.user.id)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) fetchAvatar(session.user.id)
      else setAvatar(null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const fetchAvatar = async (userId: string) => {
    const { data } = await supabase
      .from('user_profiles')
      .select('profile_pic_url')
      .eq('id', userId)
      .single()
    if (data) setAvatar(data.profile_pic_url)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <html lang="en">
      <body className={`${inter.className} bg-slate-900 text-white min-h-screen flex flex-col`}>
        <nav className="bg-slate-950/80 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
            <Link href="/" className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 tracking-tighter hover:opacity-80 transition-opacity">
              ANIME//HUB
            </Link>
            <div className="flex gap-6 font-bold text-sm items-center">
              <Link href="/top-anime" className="text-slate-300 hover:text-purple-400 transition-colors uppercase tracking-widest">Top Anime</Link>
              <Link href="/matcher" className="text-slate-300 hover:text-pink-400 transition-colors uppercase tracking-widest">Soul Matcher</Link>
              <Link href="/gacha" className="text-slate-300 hover:text-yellow-400 transition-colors uppercase tracking-widest">Daily Gacha</Link>
              <Link href="/battle" className="text-slate-300 hover:text-red-500 transition-colors uppercase tracking-widest">Combat Sim</Link>
              {session ? (
                <>
                  <button onClick={handleSignOut} className="text-slate-500 hover:text-red-400 transition-colors uppercase tracking-widest">Sign Out</button>
                  <Link href="/profile">
                    {avatar ? (
                      <img src={avatar} className="w-8 h-8 rounded-full border-2 border-purple-500 object-cover hover:scale-110 transition-transform shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 border-2 border-white/20 hover:scale-110 transition-transform"></div>
                    )}
                  </Link>
                </>
              ) : (
                <Link href="/auth" className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors text-white uppercase tracking-widest">
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </nav>
        <div className="flex-grow">{children}</div>
      </body>
    </html>
  );
}