"use client"
import { useState, useRef, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Trophy, Star, Zap } from "lucide-react"
import defaultContestData from "@/data/contest-data.json"

interface TeamData {
  id: number
  name: string
  contest1: number
  contest2: number
  contest3: number
  contest4: number
  total: number
  rank: number
}

export default function ContestReveal() {
  const [contestData] = useState<TeamData[]>(defaultContestData)
  const [revealedTeams, setRevealedTeams] = useState<TeamData[]>([])
  const [bubblingTeam, setBubblingTeam] = useState<TeamData | null>(null)
  const [isRevealing, setIsRevealing] = useState(false)
  const [insertionIndex, setInsertionIndex] = useState<number>(0)
  const [nextTeamToReveal, setNextTeamToReveal] = useState<TeamData | null>(null)
  const bubblingTeamRef = useRef<HTMLDivElement>(null)

  const sortedTeams = [...contestData].sort((a, b) => b.total - a.total)

  const getRandomUnrevealedTeam = () => {
    const revealedIds = new Set(revealedTeams.map((team) => team.id))
    const unrevealedTeams = sortedTeams.filter((team) => !revealedIds.has(team.id))

    if (unrevealedTeams.length === 0) return null

    const randomIndex = Math.floor(Math.random() * unrevealedTeams.length)
    return unrevealedTeams[randomIndex]
  }

  useEffect(() => {
    if (!nextTeamToReveal && revealedTeams.length < contestData.length) {
      setNextTeamToReveal(getRandomUnrevealedTeam())
    }
  }, [revealedTeams, contestData.length, nextTeamToReveal])

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        handleNextReveal()
      }
    }

    window.addEventListener("keydown", handleKeyPress)
    return () => window.removeEventListener("keydown", handleKeyPress)
  }, [isRevealing, revealedTeams.length, contestData.length])

  useEffect(() => {
    if (bubblingTeam && bubblingTeamRef.current) {
      const scrollInterval = setInterval(() => {
        bubblingTeamRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        })
      }, 200) // Scroll every 200ms during animation

      // Clear interval after animation completes
      setTimeout(() => {
        clearInterval(scrollInterval)
        // Final scroll to ensure team is in view
        bubblingTeamRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        })
      }, 2000)

      return () => clearInterval(scrollInterval)
    }
  }, [bubblingTeam])

  const handleNextReveal = () => {
    if (isRevealing) return

    const revealedIds = new Set(revealedTeams.map((team) => team.id))
    const unrevealedTeams = sortedTeams.filter((team) => !revealedIds.has(team.id))

    if (unrevealedTeams.length === 0) {
      return
    }

    setIsRevealing(true)

    const selectedTeam = nextTeamToReveal || unrevealedTeams[0]

    const insertIndex = revealedTeams.findIndex((team) => team.total < selectedTeam.total)
    const finalInsertIndex = insertIndex === -1 ? revealedTeams.length : insertIndex
    setInsertionIndex(finalInsertIndex)

    setBubblingTeam(selectedTeam)

    setTimeout(() => {
      setRevealedTeams((prev) => {
        const newTeams = [...prev, selectedTeam]
        return newTeams.sort((a, b) => b.total - a.total)
      })
      setBubblingTeam(null)
      setIsRevealing(false)
      setNextTeamToReveal(getRandomUnrevealedTeam())
    }, 2000)
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-4 h-4 text-yellow-400" />
    if (rank <= 3) return <Star className="w-4 h-4 text-accent" />
    return <Zap className="w-4 h-4 text-muted-foreground" />
  }

  const getRankColor = (rank: number) => {
    if (rank === 1) return "border-yellow-400 bg-gradient-to-r from-yellow-50 to-yellow-100"
    if (rank === 2) return "border-gray-400 bg-gradient-to-r from-gray-50 to-gray-100"
    if (rank === 3) return "border-orange-400 bg-gradient-to-r from-orange-50 to-orange-100"
    return "border-slate-300 bg-white"
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200 p-2">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-4">
          <h1 className="text-2xl md:text-3xl font-black text-transparent bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text mb-2">
            🏆 CONTEST RESULTS 🏆
          </h1>

          <div className="flex flex-col items-center gap-2">
            <div className="text-center">
              {revealedTeams.length === contestData.length ? (
                <p className="text-lg font-bold text-slate-800 mb-1">All Teams Revealed!</p>
              ) : (
                <div className="px-4 py-2 bg-white rounded-lg border-2 border-blue-300 shadow-md">
                  <p className="text-sm text-slate-600 mb-1">Next Team:</p>
                  <p className="text-lg font-bold text-slate-800">{nextTeamToReveal?.name || "Loading..."}</p>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600">
              Teams revealed: {revealedTeams.length} / {contestData.length}
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="grid gap-2">
            {revealedTeams.map((team, index) => {
              const showBubblingHere = bubblingTeam && index === insertionIndex

              return (
                <div key={`position-${index}`}>
                  {showBubblingHere && (
                    <Card
                      ref={bubblingTeamRef}
                      key={`bubbling-${bubblingTeam.id}`}
                      className="bubble-to-position-animation border-blue-400 glow-effect border-2 bg-white mb-2 shadow-lg"
                    >
                      <div className="p-3">
                        <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto_auto] gap-3 items-center">
                          <div className="flex items-center gap-1">
                            <Zap className="w-4 h-4 text-blue-500 animate-pulse" />
                            <span className="text-lg font-black text-slate-800 animate-pulse">#{index + 1}</span>
                          </div>
                          <h3 className="text-sm font-bold text-slate-800 truncate">{bubblingTeam.name}</h3>
                          <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                            {bubblingTeam.contest1}
                          </div>
                          <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                            {bubblingTeam.contest2}
                          </div>
                          <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                            {bubblingTeam.contest3}
                          </div>
                          <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                            {bubblingTeam.contest4}
                          </div>
                          <div className="text-xl font-black text-blue-600 text-right min-w-[70px] bg-blue-50 rounded px-2 py-1">
                            {bubblingTeam.total}
                          </div>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-100/50 to-purple-100/50 animate-pulse rounded" />
                      </div>
                    </Card>
                  )}

                  <Card
                    key={team.id}
                    className={`
                      relative overflow-hidden transition-all duration-500 border-2 shadow-md
                      opacity-100 scale-100 ${getRankColor(showBubblingHere ? index + 2 : index + 1)}
                    `}
                  >
                    <div className="p-3">
                      <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto_auto] gap-3 items-center">
                        <div className="flex items-center gap-1">
                          {getRankIcon(showBubblingHere ? index + 2 : index + 1)}
                          <span className="text-lg font-black text-slate-800">
                            #{showBubblingHere ? index + 2 : index + 1}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-800 truncate">{team.name}</h3>
                        <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                          {team.contest1}
                        </div>
                        <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                          {team.contest2}
                        </div>
                        <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                          {team.contest3}
                        </div>
                        <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                          {team.contest4}
                        </div>
                        <div className="text-xl font-black text-blue-600 text-right min-w-[70px] bg-blue-50 rounded px-2 py-1">
                          {team.total}
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              )
            })}

            {bubblingTeam && insertionIndex === revealedTeams.length && (
              <Card
                ref={bubblingTeamRef}
                key={`bubbling-${bubblingTeam.id}`}
                className="bubble-to-position-animation border-blue-400 glow-effect border-2 bg-white shadow-lg"
              >
                <div className="p-3">
                  <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto_auto] gap-3 items-center">
                    <div className="flex items-center gap-1">
                      <Zap className="w-4 h-4 text-blue-500 animate-pulse" />
                      <span className="text-lg font-black text-slate-800 animate-pulse">
                        #{revealedTeams.length + 1}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-800 truncate">{bubblingTeam.name}</h3>
                    <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                      {bubblingTeam.contest1}
                    </div>
                    <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                      {bubblingTeam.contest2}
                    </div>
                    <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                      {bubblingTeam.contest3}
                    </div>
                    <div className="text-sm font-bold text-slate-700 text-center min-w-[35px] bg-slate-100 rounded px-2 py-1">
                      {bubblingTeam.contest4}
                    </div>
                    <div className="text-xl font-black text-blue-600 text-right min-w-[70px] bg-blue-50 rounded px-2 py-1">
                      {bubblingTeam.total}
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-100/50 to-purple-100/50 animate-pulse rounded" />
                </div>
              </Card>
            )}
          </div>
        </div>

        {revealedTeams.length === contestData.length && contestData.length > 0 && (
          <div className="text-center mt-4 p-4 bg-white rounded-lg border-2 border-green-300 shadow-md">
            <h2 className="text-lg font-black text-slate-800 mb-2">🎉 Congratulations to all participants! 🎉</h2>
          </div>
        )}
      </div>

      <style jsx>{`
        .glow-effect {
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
        }
        
        .bubble-to-position-animation {
          animation: bubbleToPosition 2s ease-out forwards;
        }
        
        @keyframes bubbleToPosition {
          0% {
            transform: translateY(100vh) scale(0.8);
            opacity: 0;
          }
          20% {
            opacity: 1;
          }
          80% {
            transform: translateY(-10px) scale(1.05);
          }
          100% {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  )
}
