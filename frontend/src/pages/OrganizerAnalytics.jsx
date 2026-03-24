import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import OrganizerSidebar from "../components/OrganizerSidebar"
import { BarChart3, Vote, TrendingUp, Activity, Users, CheckCircle, X } from "lucide-react"

export default function OrganizerAnalytics() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [elections, setElections] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [modalData, setModalData] = useState(null)

  useEffect(() => {
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    
    if (!email || role !== "organizer") {
      navigate("/login")
      return
    }

    setUser({ email, role, name: localStorage.getItem("name") || "Organizer" })
    fetchElections(email)
  }, [navigate])

  const fetchElections = async (email) => {
    try {
      const res = await fetch(`http://localhost:5000/api/election/my-elections?email=${email}`)
      const data = await res.json()
      
      if (res.ok) {
        setElections(data.elections || [])
      }
      
      setLoading(false)
    } catch (err) {
      console.error("Error fetching elections:", err)
      setLoading(false)
    }
  }

  const calculateStats = () => {
    const totalElections = elections.length
    const totalVoters = elections.reduce((sum, e) => sum + (e.voters?.length || 0), 0)
    const totalVotes = elections.reduce((sum, e) => sum + (e.total_votes || 0), 0)
    const avgTurnout = totalVoters > 0 ? ((totalVotes / totalVoters) * 100).toFixed(1) : 0

    return { totalElections, totalVoters, totalVotes, avgTurnout }
  }

  const getElectionsByStatus = () => {
    const draft = elections.filter(e => e.status === "draft").length
    const active = elections.filter(e => e.status === "active").length
    const closed = elections.filter(e => e.status === "closed").length
    return { draft, active, closed }
  }

  const getTopElections = () => {
    return elections
      .sort((a, b) => (b.total_votes || 0) - (a.total_votes || 0))
      .slice(0, 5)
  }

  const handleCardClick = (type) => {
    let data = {}
    
    switch(type) {
      case 'elections':
        data = {
          title: 'All Your Elections',
          items: elections.map(e => ({
            name: e.title,
            detail: `${e.status} • ${e.voters?.length || 0} voters • ${e.total_votes || 0} votes`,
            status: e.status
          }))
        }
        break
      case 'voters':
        data = {
          title: 'Voters by Election',
          items: elections.map(e => ({
            name: e.title,
            detail: `${e.voters?.length || 0} eligible voters`,
            count: e.voters?.length || 0
          }))
        }
        break
      case 'votes':
        data = {
          title: 'Votes by Election',
          items: elections.map(e => ({
            name: e.title,
            detail: `${e.total_votes || 0} votes cast • ${e.voters?.length > 0 ? ((e.total_votes / e.voters.length) * 100).toFixed(1) : 0}% turnout`,
            count: e.total_votes || 0
          }))
        }
        break
      case 'turnout':
        data = {
          title: 'Turnout by Election',
          items: elections.map(e => {
            const turnout = e.voters?.length > 0 ? ((e.total_votes / e.voters.length) * 100).toFixed(1) : 0
            return {
              name: e.title,
              detail: `${e.total_votes || 0} votes / ${e.voters?.length || 0} voters`,
              count: `${turnout}%`
            }
          })
        }
        break
    }
    
    setModalData(data)
    setShowModal(true)
  }

  if (loading) {
    return (
      <>
        <OrganizerSidebar />
        <div className="pl-72 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading analytics...</p>
          </div>
        </div>
      </>
    )
  }

  const stats = calculateStats()
  const statusData = getElectionsByStatus()
  const topElections = getTopElections()

  return (
    <>
      <OrganizerSidebar />
      
      <div className="pl-72 pt-8 pb-20 bg-[#F8FAFC] min-h-screen">
        <div className="max-w-7xl mx-auto px-8">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-2">
              <BarChart3 className="text-[#2E5EAA]" size={32} />
              <h1 className="text-4xl font-black text-[#14213D]">Election Analytics</h1>
            </div>
            <p className="text-gray-600 font-medium">Performance insights for your elections</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <button
              onClick={() => handleCardClick('elections')}
              className="text-left transition-all duration-300 hover:scale-105"
            >
              <div className="bg-gradient-to-br from-[#2E5EAA] to-[#14213D] text-white rounded-3xl p-6 shadow-lg shadow-blue-500/20">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                    <Vote size={28} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Elections</p>
                    <p className="text-3xl font-black">{stats.totalElections}</p>
                  </div>
                </div>
              </div>
            </button>
            
            <button
              onClick={() => handleCardClick('voters')}
              className="text-left transition-all duration-300 hover:scale-105"
            >
              <div className="bg-gradient-to-br from-[#06D6A0] to-[#04a777] text-white rounded-3xl p-6 shadow-lg shadow-emerald-500/20">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                    <Users size={28} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Total Voters</p>
                    <p className="text-3xl font-black">{stats.totalVoters}</p>
                  </div>
                </div>
              </div>
            </button>
            
            <button
              onClick={() => handleCardClick('votes')}
              className="text-left transition-all duration-300 hover:scale-105"
            >
              <div className="bg-gradient-to-br from-[#FCA311] to-[#e89200] text-white rounded-3xl p-6 shadow-lg shadow-orange-500/20">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                    <TrendingUp size={28} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Total Votes</p>
                    <p className="text-3xl font-black">{stats.totalVotes}</p>
                  </div>
                </div>
              </div>
            </button>

            <button
              onClick={() => handleCardClick('turnout')}
              className="text-left transition-all duration-300 hover:scale-105"
            >
              <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white rounded-3xl p-6 shadow-lg shadow-purple-500/20">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                    <Activity size={28} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Avg Turnout</p>
                    <p className="text-3xl font-black">{stats.avgTurnout}%</p>
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Elections by Status Chart */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-[#14213D] mb-6">
                Elections by Status
              </h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Draft</span>
                    <span className="text-gray-600">{statusData.draft}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gray-500 h-3 rounded-full transition-all"
                      style={{ width: `${elections.length > 0 ? (statusData.draft / elections.length * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Active</span>
                    <span className="text-gray-600">{statusData.active}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-green-500 h-3 rounded-full transition-all"
                      style={{ width: `${elections.length > 0 ? (statusData.active / elections.length * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Closed</span>
                    <span className="text-gray-600">{statusData.closed}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-red-500 h-3 rounded-full transition-all"
                      style={{ width: `${elections.length > 0 ? (statusData.closed / elections.length * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Summary */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-[#14213D] mb-6">
                Performance Summary
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Elections</p>
                    <p className="text-2xl font-black text-[#2E5EAA]">{statusData.active}</p>
                  </div>
                  <CheckCircle className="text-[#2E5EAA]" size={32} />
                </div>

                <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed Elections</p>
                    <p className="text-2xl font-black text-[#06D6A0]">{statusData.closed}</p>
                  </div>
                  <CheckCircle className="text-[#06D6A0]" size={32} />
                </div>

                <div className="flex items-center justify-between p-4 bg-orange-50 rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Participation</p>
                    <p className="text-2xl font-black text-[#FCA311]">{stats.avgTurnout}%</p>
                  </div>
                  <TrendingUp className="text-[#FCA311]" size={32} />
                </div>
              </div>
            </div>
          </div>

          {/* Top Elections */}
          {topElections.length > 0 && (
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-[#14213D] mb-6">
                Top Elections by Participation
              </h3>
              <div className="space-y-3">
                {topElections.map((election, index) => (
                  <div key={election._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <div className="text-2xl font-bold text-gray-400">
                      #{index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-[#14213D]">{election.title}</h4>
                      <p className="text-sm text-gray-600 font-medium">
                        {election.total_votes || 0} votes • {election.voters?.length || 0} eligible voters
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-[#2E5EAA]">
                        {election.voters?.length > 0 
                          ? ((election.total_votes / election.voters.length) * 100).toFixed(1)
                          : 0}%
                      </div>
                      <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">turnout</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {elections.length === 0 && (
            <div className="bg-white rounded-3xl p-12 shadow-sm border border-gray-100 text-center">
              <BarChart3 size={64} className="mx-auto mb-6 text-gray-300" />
              <p className="text-xl font-bold text-gray-600 mb-2">No elections yet</p>
              <p className="text-gray-500 mb-6">Create your first election to see analytics</p>
              <button
                onClick={() => navigate("/create-election")}
                className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
              >
                Create Election
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && modalData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-2xl font-black text-[#14213D]">{modalData.title}</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              {modalData.items.length === 0 ? (
                <p className="text-center text-gray-600 py-8">No data available</p>
              ) : (
                <div className="space-y-3">
                  {modalData.items.map((item, index) => (
                    <div
                      key={index}
                      className="p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-bold text-[#14213D] mb-1">
                            {item.name}
                          </h3>
                          <p className="text-sm text-gray-600">{item.detail}</p>
                        </div>
                        {item.count !== undefined && (
                          <div className="ml-4 text-2xl font-black text-[#2E5EAA]">
                            {item.count}
                          </div>
                        )}
                        {item.status && (
                          <span className={`ml-4 px-3 py-1 rounded-full text-xs font-bold ${
                            item.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                            item.status === 'active' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {item.status.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="p-6 border-t border-gray-100">
              <button
                onClick={() => setShowModal(false)}
                className="w-full py-3 rounded-xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
