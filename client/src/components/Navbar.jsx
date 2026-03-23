import React from 'react'
import { useAuth } from "../context/AuthContext.jsx";

const Navbar = ({setUserMenuOpen,DB_CFG,user,userMenuOpen}) => {
      const {  logout } = useAuth();
  return (
    <div className='sticky bg-amber-200 w-full top-0 p-3 z-11'>
         {/* ── Top Nav ── */}
        <header className="flex items-center gap-4  ">
          <div>
            <h1 className="text-3xl font-black tracking-tight leading-none"
              style={{ background: "linear-gradient(130deg, #a89bff 0%, #6c5ff5 45%, #f0b93a 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              Decision Roulette
            </h1>
            <p className="text-xs mt-1 text-gray-500">
              spin · decide · analyse
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {/* DB badge */}
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border ${DB_CFG.border} ${DB_CFG.bg} ${DB_CFG.text}`}
              style={{ fontFamily: "var(--font-mono)" }}>
              <span className={`w-1.5 h-1.5 rounded-full ${DB_CFG.dot}`} />
              {DB_CFG.label}
            </div>

            {/* User menu */}
            <div className="relative">
              <button onClick={() => setUserMenuOpen(o => !o)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-all duration-150"
                style={{ background: "var(--color-surface2)", border: "1px solid var(--color-border2)" }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black"
                  style={{ background: "linear-gradient(135deg, #6c5ff5, #a89bff)", color: "#fff" }}>
                  {user?.username?.[0]?.toUpperCase() || "U"}
                </div>
                <span className="text-sm font-semibold hidden sm:block">{user?.username}</span>
                <svg className="w-3.5 h-3.5 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 rounded-xl overflow-hidden z-50"
                  style={{ background: "var(--color-surface2)", border: "1px solid var(--color-border2)", boxShadow: "0 16px 48px rgba(0,0,0,0.5)" }}>
                  <div className="px-4 py-3" style={{ borderBottom: "1px solid var(--color-border)" }}>
                    <p className="text-sm font-semibold">{user?.username}</p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: "rgba(238,238,245,0.4)" }}>{user?.email}</p>
                  </div>
                  <button onClick={() => { 
                    console.log("CLICK WORKING");
                    logout()
                   }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold transition-colors text-left"
                    style={{ background: "red", zIndex: 9999, position: "relative" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(248,113,113,0.07)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
    </div>
  )
}

export default Navbar