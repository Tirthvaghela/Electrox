import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import AdminSidebar from "../components/AdminSidebar"
import OrganizerSidebar from "../components/OrganizerSidebar"
import { Trophy, Medal, Award, Download, ArrowLeft, Users, Vote, TrendingUp } from "lucide-react"

export default function ElectionResults() {
  const { electionId } = useParams()
  const navigate = useNavigate()
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [userRole, setUserRole] = useState("")

  useEffect(() => {
    const role = localStorage.getItem("role") || ""
    setUserRole(role)
    fetchResults()
  }, [electionId])

  const fetchResults = async () => {
    try {
      const role = localStorage.getItem("role") || ""
      const email = localStorage.getItem("email") || ""
      
      const url = `http://localhost:5000/api/election/results/${electionId}?role=${role}&email=${email}`
      
      const res = await fetch(url)
      const data = await res.json()
      
      if (res.ok) {
        setResults(data)
      } else {
        if (res.status === 403) {
          setError(data.message || "Results are not available yet")
        } else {
          setError(data.message || "Failed to fetch results")
        }
      }
      setLoading(false)
    } catch (err) {
      setError("Error fetching results")
      setLoading(false)
    }
  }

  const handleExportPDF = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/election/results/${electionId}/export`)
      const blob = await response.blob()
      
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `election-results-${results.title.replace(/\s+/g, '-')}.html`
      document.body.appendChild(a)
      a.click()
      
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading PDF:', error)
      alert('Failed to download results. Please try again.')
    }
  }

  const Sidebar = userRole === "admin" ? AdminSidebar : userRole === "organizer" ? OrganizerSidebar : null

  if (loading) {
    return (
      <>
        {Sidebar && <Sidebar />}
        <div className={`${Sidebar ? 'pl-64' : ''} flex items-center justify-center min-h-screen bg-[#F8FAFC]`}>
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading results...</p>
          </div>
        </div>
      </>
    )
  }

  if (error) {
    return (
      <>
        {Sidebar && <Sidebar />}
        <div className={`${Sidebar ? 'pl-64' : ''} flex items-center justify-center min-h-screen bg-[#F8FAFC]`}>
          <div className="text-center bg-white rounded-3xl p-12 shadow-sm border border-gray-100">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">🔒</span>
            </div>
            <p className="text-red-600 mb-6 font-medium text-lg">{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
            >
              Go Back
            </button>
          </div>
        </div>
      </>
    )
  }

  const topThree = results.results.slice(0, 3)
  const winner = topThree[0]
  const second = topThree[1]
  const third = topThree[2]

  return (
    <>
      {Sidebar && <Sidebar />}
      
      <div className={`${Sidebar ? 'pl-64' : ''} pt-8 pb-20 bg-[#F8FAFC] min-h-screen`}>
        <div className="max-w-7xl mx-auto px-8">
          {/* Header */}
          <header className="flex justify-between items-start mb-12">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-[#2E5EAA] font-black text-sm mb-4 hover:-translate-x-1 transition-transform"
              >
                <ArrowLeft size={18} /> BACK
              </button>
              <h1 className="text-5xl font-black text-[#14213D] tracking-tight mb-2">
                {results.title}
              </h1>
              <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">
                TECH UNIVERSITY GOVERNANCE
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleExportPDF}
                className="h-14 px-6 rounded-xl font-bold border-2 border-gray-200 text-gray-600 hover:border-[#14213D] hover:text-[#14213D] transition-all flex items-center gap-2"
              >
                <Download size={20} />
                Export Audit
              </button>
            </div>
          </header>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            <div className="bg-white border-none shadow-lg rounded-3xl flex items-center gap-6 p-8">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#2E5EAA] flex items-center justify-center">
                <Vote size={32} />
              </div>
              <div>
                <p className="text-3xl font-black text-[#14213D]">{results.total_votes}</p>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Votes Cast</p>
              </div>
            </div>

            <div className="bg-white border-none shadow-lg rounded-3xl flex items-center gap-6 p-8">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-[#06D6A0] flex items-center justify-center">
                <Users size={32} />
              </div>
              <div>
                <p className="text-3xl font-black text-[#14213D]">{results.total_voters}</p>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Voters</p>
              </div>
            </div>

            <div className="bg-white border-none shadow-lg rounded-3xl flex items-center gap-6 p-8">
              <div className="w-16 h-16 rounded-2xl bg-orange-50 text-[#FCA311] flex items-center justify-center">
                <TrendingUp size={32} />
              </div>
              <div>
                <p className="text-3xl font-black text-[#14213D]">
                  {results.total_voters > 0 
                    ? ((results.total_votes / results.total_voters) * 100).toFixed(0)
                    : 0}%
                </p>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Turnout Rate</p>
              </div>
            </div>
          </div>

          {/* Podium Section */}
          <section className="mb-20">
            <div className="flex flex-col lg:flex-row items-end justify-center gap-6 py-12">
              {/* 2nd Place */}
              {second && (
                <div className="w-full lg:w-56 text-center animate-in slide-in-from-bottom-10">
                  <Medal size={48} className="text-slate-300 mx-auto mb-6" />
                  <div className="bg-white rounded-t-[2.5rem] border-t-8 border-[#14213D] p-8 shadow-2xl h-64 flex flex-col justify-end items-center">
                    <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center font-black mb-4 border border-slate-100 text-lg">
                      {second.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <p className="font-black text-[#14213D] text-lg mb-1">{second.name}</p>
                    <p className="text-2xl font-black text-[#2E5EAA]">{second.votes}</p>
                  </div>
                  <div className="bg-[#14213D] text-white py-3 font-black rounded-b-2xl">2ND</div>
                </div>
              )}

              {/* 1st Place - Winner */}
              {winner && (
                <div className="w-full lg:w-72 text-center z-10 scale-110 -translate-y-4 animate-in zoom-in duration-700">
                  <Trophy size={64} className="text-[#FCA311] mx-auto mb-8 animate-bounce" />
                  <div className="bg-white rounded-t-[3.5rem] border-t-[12px] border-[#FCA311] p-10 shadow-2xl h-80 flex flex-col justify-end items-center relative overflow-hidden">
                    <div className="w-24 h-24 rounded-full bg-orange-50 flex items-center justify-center font-black text-3xl text-[#FCA311] border-4 border-[#FCA311]/20 mb-6">
                      {winner.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <p className="font-black text-[#14213D] text-2xl mb-1">{winner.name}</p>
                    <p className="text-5xl font-black text-[#2E5EAA]">{winner.votes}</p>
                  </div>
                  <div className="bg-[#FCA311] text-white py-5 font-black rounded-b-3xl text-xl shadow-xl">
                    WINNER
                  </div>
                </div>
              )}

              {/* 3rd Place */}
              {third && (
                <div className="w-full lg:w-56 text-center animate-in slide-in-from-bottom-10 delay-300">
                  <Award size={48} className="text-orange-900/30 mx-auto mb-6" />
                  <div className="bg-white rounded-t-[2.5rem] border-t-8 border-[#14213D] p-8 shadow-2xl h-52 flex flex-col justify-end items-center">
                    <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center font-black mb-4 border border-slate-100 text-lg">
                      {third.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <p className="font-black text-[#14213D] text-lg mb-1">{third.name}</p>
                    <p className="text-2xl font-black text-[#2E5EAA]">{third.votes}</p>
                  </div>
                  <div className="bg-[#14213D] text-white py-3 font-black rounded-b-2xl">3RD</div>
                </div>
              )}
            </div>
          </section>

          {/* Vote Distribution Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-10 border-none shadow-2xl">
              <h3 className="text-2xl font-black text-[#14213D] mb-10">Vote Distribution</h3>
              <div className="space-y-10">
                {results.results.map((candidate, i) => {
                  const percentage = results.total_votes > 0 
                    ? ((candidate.votes / results.total_votes) * 100).toFixed(0) 
                    : 0

                  return (
                    <div key={candidate.email} className="space-y-4">
                      <div className="flex justify-between items-end">
                        <p className="font-black text-[#14213D]">{candidate.name}</p>
                        <p className="text-xl font-black text-[#2E5EAA]">{percentage}%</p>
                      </div>
                      <div className="h-4 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                        <div 
                          className={`h-full bg-gradient-to-r ${
                            i === 0 
                              ? 'from-[#FCA311] to-orange-400' 
                              : 'from-[#2E5EAA] to-[#06D6A0]'
                          } transition-all duration-1000`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Turnout Visualizer */}
            <div className="bg-white rounded-3xl p-10 border-none shadow-2xl flex flex-col justify-center items-center">
              <h3 className="text-2xl font-black text-[#14213D] mb-12">Quorum Visualizer</h3>
              <div className="relative w-64 h-64">
                <svg className="w-full h-full transform -rotate-90">
                  <circle 
                    cx="128" 
                    cy="128" 
                    r="110" 
                    stroke="currentColor" 
                    strokeWidth="24" 
                    fill="transparent" 
                    className="text-slate-100" 
                  />
                  <circle 
                    cx="128" 
                    cy="128" 
                    r="110" 
                    stroke="currentColor" 
                    strokeWidth="24" 
                    fill="transparent" 
                    strokeDasharray={691} 
                    strokeDashoffset={691 * (1 - (results.total_voters > 0 ? (results.total_votes / results.total_voters) : 0))} 
                    className="text-[#06D6A0] transition-all duration-1000" 
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="text-6xl font-black text-[#14213D]">
                    {results.total_voters > 0 
                      ? ((results.total_votes / results.total_voters) * 100).toFixed(0)
                      : 0}%
                  </p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">
                    Participation
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
