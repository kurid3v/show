"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Trophy, Star, Zap, Upload, FileSpreadsheet } from "lucide-react"
import * as XLSX from "xlsx"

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
  const [contestData, setContestData] = useState<TeamData[]>([])
  const [uploadedFileName, setUploadedFileName] = useState<string>("")
  const [uploadError, setUploadError] = useState<string>("")

  const [revealedTeams, setRevealedTeams] = useState<Set<number>>(new Set())
  const [currentRevealIndex, setCurrentRevealIndex] = useState<number | null>(null)
  const [isRevealing, setIsRevealing] = useState(false)
  const [showScores, setShowScores] = useState(false)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setUploadError("")
    setUploadedFileName(file.name)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[]

        // Parse Excel data (assuming first row is headers)
        const headers = jsonData[0]
        const rows = jsonData.slice(1)

        const parsedData: TeamData[] = rows
          .filter((row) => row[0] && row[0] !== "") // Filter out empty rows
          .map((row, index) => {
            const name = String(row[0] || `Team ${index + 1}`)
            const contest1 = Number(row[1]) || 0
            const contest2 = Number(row[2]) || 0
            const contest3 = Number(row[3]) || 0
            const contest4 = Number(row[4]) || 0
            const total = Number(row[5]) || contest1 + contest2 + contest3 + contest4

            return {
              id: index + 1,
              name,
              contest1,
              contest2,
              contest3,
              contest4,
              total,
              rank: 0, // Will be calculated after sorting
            }
          })
          .sort((a, b) => b.total - a.total)
          .map((team, index) => ({ ...team, rank: index + 1 }))

        if (parsedData.length === 0) {
          setUploadError("No valid data found in the Excel file")
          return
        }

        setContestData(parsedData)
        // Reset reveal state when new data is uploaded
        setRevealedTeams(new Set())
        setCurrentRevealIndex(null)
        setShowScores(false)
        setIsRevealing(false)
      } catch (error) {
        setUploadError("Error parsing Excel file. Please check the format.")
        console.error("Excel parsing error:", error)
      }
    }

    reader.readAsArrayBuffer(file)
  }

  // Sort teams by rank (worst to best for dramatic reveal)
  const sortedTeams = [...contestData].reverse()

  const handleNextReveal = () => {
    if (isRevealing) return

    const unrevealedTeams = sortedTeams.filter((team) => !revealedTeams.has(team.id))

    if (unrevealedTeams.length === 0) {
      setShowScores(true)
      return
    }

    setIsRevealing(true)

    const randomIndex = Math.floor(Math.random() * unrevealedTeams.length)
    const selectedTeam = unrevealedTeams[randomIndex]

    setCurrentRevealIndex(selectedTeam.id)

    setTimeout(() => {
      setRevealedTeams((prev) => new Set([...prev, selectedTeam.id]))
      setCurrentRevealIndex(null)
      setIsRevealing(false)
    }, 1000)
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-400" />
    if (rank <= 3) return <Star className="w-6 h-6 text-accent" />
    return <Zap className="w-6 h-6 text-muted-foreground" />
  }

  const getRankColor = (rank: number) => {
    if (rank === 1) return "from-yellow-400 to-yellow-600"
    if (rank === 2) return "from-gray-300 to-gray-500"
    if (rank === 3) return "from-amber-600 to-amber-800"
    return "from-accent to-secondary"
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-gray-800 to-black p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-black text-transparent bg-gradient-to-r from-primary to-accent bg-clip-text mb-4">
            🏆 CONTEST RESULTS 🏆
          </h1>
          <p className="text-xl text-muted-foreground mb-6">Prepare for the ultimate reveal...</p>

          <Card className="mb-6 p-6 bg-card/50 border-accent/20">
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
                <FileSpreadsheet className="w-5 h-5" />
                Upload Excel File
              </div>

              <div className="flex flex-col items-center gap-2">
                <label htmlFor="excel-upload" className="cursor-pointer">
                  <div className="flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/80 rounded-lg border border-border transition-colors">
                    <Upload className="w-4 h-4" />
                    Choose Excel File
                  </div>
                </label>
                <input
                  id="excel-upload"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {uploadedFileName && <p className="text-sm text-accent">📄 {uploadedFileName}</p>}

                {uploadError && <p className="text-sm text-red-400">❌ {uploadError}</p>}
              </div>

              <p className="text-xs text-muted-foreground text-center max-w-md">
                Upload an Excel file with columns: Team Name, Contest 1, Contest 2, Contest 3, Contest 4, Total Points
              </p>
            </div>
          </Card>

          {contestData.length > 0 && !showScores && (
            <Button
              onClick={handleNextReveal}
              disabled={isRevealing}
              size="lg"
              className="bg-gradient-to-r from-primary to-accent hover:from-primary/80 hover:to-accent/80 text-white font-bold px-8 py-4 text-lg shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {isRevealing ? "Revealing..." : revealedTeams.size === 0 ? "Start Reveal" : "Next Team"}
            </Button>
          )}

          {contestData.length === 0 && (
            <div className="text-center p-8 bg-card/30 rounded-lg border border-border">
              <p className="text-lg text-muted-foreground">
                📊 Please upload an Excel file to begin the contest reveal
              </p>
            </div>
          )}
        </div>

        {/* Teams Grid - Only show when data exists */}
        {contestData.length > 0 && (
          <div className="grid gap-4 md:gap-6">
            {sortedTeams.map((team, index) => {
              const isRevealed = revealedTeams.has(team.id)
              const isCurrentlyRevealing = currentRevealIndex === team.id
              const shouldShow = isRevealed || isCurrentlyRevealing || showScores

              return (
                <Card
                  key={team.id}
                  className={`
                    relative overflow-hidden transition-all duration-500 border-2
                    ${shouldShow ? "opacity-100 scale-100" : "opacity-30 scale-95"}
                    ${isCurrentlyRevealing ? "glow-effect border-accent" : "border-border"}
                    ${isRevealed && !showScores ? "bg-gradient-to-r " + getRankColor(team.rank) : "bg-card"}
                    ${shouldShow ? "reveal-animation" : ""}
                  `}
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      {/* Team Info */}
                      <div className="flex items-center gap-4">
                        {shouldShow && (
                          <div className="flex items-center gap-2">
                            {getRankIcon(team.rank)}
                            <span className="text-2xl font-black text-card-foreground">#{team.rank}</span>
                          </div>
                        )}
                        <div>
                          <h3 className="text-xl font-bold text-card-foreground">{team.name}</h3>
                          {shouldShow && showScores && (
                            <div className="text-sm text-card-foreground/80 mt-1">
                              C1: {team.contest1} | C2: {team.contest2} | C3: {team.contest3} | C4: {team.contest4}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Score */}
                      {shouldShow && (
                        <div className="text-right">
                          <div className="text-3xl font-black text-card-foreground">
                            {isCurrentlyRevealing ? <span className="animate-pulse">???</span> : team.total}
                          </div>
                          <div className="text-sm text-card-foreground/80">Total Points</div>
                        </div>
                      )}

                      {/* Hidden placeholder */}
                      {!shouldShow && (
                        <div className="text-right">
                          <div className="text-3xl font-black text-muted-foreground">???</div>
                          <div className="text-sm text-muted-foreground">Hidden</div>
                        </div>
                      )}
                    </div>

                    {/* Reveal animation overlay */}
                    {isCurrentlyRevealing && (
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 animate-pulse" />
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {/* Final celebration */}
        {showScores && (
          <div className="text-center mt-12 p-8 bg-gradient-to-r from-primary/20 to-accent/20 rounded-lg border border-accent">
            <h2 className="text-3xl font-black text-foreground mb-4">🎉 Congratulations to all participants! 🎉</h2>
            <p className="text-lg text-muted-foreground">
              Amazing competition with incredible performances from everyone!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
