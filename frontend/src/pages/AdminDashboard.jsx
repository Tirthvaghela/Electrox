import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import AdminSidebar from "../components/AdminSidebar"
import NotificationBell from "../components/NotificationBell"
import { Users, Vote, X, Shield, TrendingUp, Activity, FileText, Plus } from "lucide-react"
import { Card, Badge } from "../components/DesignSystem"

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [elections, setElections] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [modalData, setModalData] = useState(null)

  useEffect(() => {
    document.title = "Admin Dashboard - Electrox"
    
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    
    if (!email || role !== "admin") {
      navigate("/login")
      return
    }

    setUser({
      email,
      role,
      name: localStorage.getItem("name") || "Admin"
    })

    fetchData()
  }, [navigate])

  const fetchData = async () => {
    try {
      // Fetch elections
      const electionsRes = await fetch("http://localhost:5000/api/election/all")
      const electionsData = await electionsRes.json()
      const electionsList = electionsData.elections || []
      setElections(electionsList)
      
      // Fetch audit logs
      const logsRes = await fetch("http://localhost:5000/api/admin/audit-logs?limit=3")
      const logsData = await logsRes.json()
      setAuditLogs(logsData.logs || [])
      
      // Fetch admin stats
      const statsRes = await fetch("http://localhost:5000/api/admin/stats")
      const statsData = await statsRes.json()
      setStats(statsData)
      
      setLoading(false)
    } catch (err) {
      console.error("Error fetching data:", err)
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "draft": return "gray"
      case "active": return "green"
      case "closed": return "red"
      default: return "gray"
    }
  }

  const getTotalStats = () => {
    const totalVoters = elections.reduce((sum, e) => sum + (e.voters?.length || 0), 0)
    const totalVotes = elections.reduce((sum, e) => sum + (e.total_votes || 0), 0)
    const turnoutPercentage = totalVoters > 0 ? ((totalVotes / totalVoters) * 100).toFixed(0) : 0
    
    return { totalVoters, totalVotes, turnoutPercentage }
  }

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const logTime = new Date(timestamp)
    const diffMs = now - logTime
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    
    if (diffMins < 1) return 'JUST NOW'
    if (diffMins < 60) return `${diffMins} MIN${diffMins > 1 ? 'S' : ''} AGO`
    if (diffHours < 24) return `${diffHours} HOUR${diffHours > 1 ? 'S' : ''} AGO`
    return `${diffDays} DAY${diffDays > 1 ? 'S' : ''} AGO`
  }

  const handleCardClick = (type) => {
    let data = {}
    
    switch(type) {
      case 'elections':
        data = {
          title: 'All Elections',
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
            detail: `${e.voters?.length || 0} registered voters`,
            count: e.voters?.length || 0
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
      case 'candidates':
        data = {
          title: 'Candidates by Election',
          items: elections.map(e => ({
            name: e.title,
            detail: `${e.candidates?.length || 0} candidates`,
            count: e.candidates?.length || 0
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
    }
    
    setModalData(data)
    setShowModal(true)
  }

  if (!user || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const calculatedStats = getTotalStats()

  return (
    <>
      <AdminSidebar />
      
      <main className="ml-64 min-h-screen bg-[#F8FAFC] pt-8 px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-black text-[#14213D] mb-2">System Pulse</h1>
              <p className="text-gray-600 font-medium">Real-time health and participation metrics.</p>
            </div>
            <div className="flex items-center gap-3">
              <NotificationBell userEmail={user.email} />
              <button
                onClick={() => navigate("/audit-logs")}
                className="px-6 py-3 rounded-xl font-bold border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95 flex items-center gap-2"
              >
                <FileText size={18} />
                Review Logs
              </button>
              <button
                onClick={() => navigate("/organization-management")}
                className="px-6 py-3 rounded-xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95 flex items-center gap-2"
              >
                <Plus size={18} />
                Add Org
              </button>
            </div>
          </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Elections', val: stats?.total_elections || elections.length, icon: Vote, color: 'bg-blue-50 text-blue-600', onClick: () => handleCardClick('elections') },
            { label: 'Voters', val: stats?.total_users || calculatedStats.totalVoters, icon: Users, color: 'bg-emerald-50 text-emerald-600', onClick: () => handleCardClick('voters') },
            { label: 'Turnout', val: `${calculatedStats.turnoutPercentage}%`, icon: TrendingUp, color: 'bg-orange-50 text-orange-600', onClick: () => handleCardClick('turnout') },
            { label: 'Security', val: '99%', icon: Shield, color: 'bg-purple-50 text-purple-600', onClick: null }
          ].map((s, i) => (
            <button
              key={i}
              onClick={s.onClick}
              disabled={!s.onClick}
              className="text-left transition-all duration-300 hover:scale-105 disabled:cursor-default"
            >
              <Card className="flex flex-col gap-4">
                <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center`}>
                  <s.icon size={20} />
                </div>
                <div>
                  <p className="text-2xl font-black text-[#14213D]">{s.val}</p>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{s.label}</p>
                </div>
              </Card>
            </button>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <Card hover={false} className="lg:col-span-2">
            <h3 className="text-xl font-bold mb-6 text-[#14213D]">Recent Activity</h3>
            <div className="space-y-4">
              {auditLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Activity size={48} className="mx-auto mb-4 text-gray-300" />
                  <p className="text-gray-600 font-medium">No recent activity</p>
                </div>
              ) : (
                auditLogs.map((log, i) => (
                  <div key={log._id || i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center">
                        <Activity size={18} className="text-[#2E5EAA]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#14213D]">{log.action}</p>
                        <p className="text-[10px] text-gray-400 uppercase font-bold">
                          {formatTimeAgo(log.timestamp)} • {log.user_email?.toUpperCase() || 'SYSTEM'}
                        </p>
                      </div>
                    </div>
                    <Badge variant="blue">LOGGED</Badge>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Security Pulse */}
          <Card hover={false} className="bg-[#14213D] text-white border-none shadow-2xl">
            <h3 className="text-lg font-bold mb-6 text-white">Security Pulse</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Database</span>
                <Badge variant="green">SECURE</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Ledger</span>
                <Badge variant="green">SYNC</Badge>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-400">Auth Tier</span>
                <Badge variant="blue">LEVEL 5</Badge>
              </div>
            </div>
            <button 
              onClick={() => navigate("/audit-logs")}
              className="w-full mt-8 py-4 rounded-xl font-bold text-white bg-[#FCA311] hover:bg-orange-600 transition-all duration-300 active:scale-95 shadow-lg shadow-orange-500/20"
            >
              Run System Audit
            </button>
          </Card>
        </div>
      </div>
    </main>

      {/* Modal */}
      {showModal && modalData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-2xl font-black text-[#14213D]">{modalData.title}</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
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
                          <Badge variant={getStatusColor(item.status)} className="ml-4">
                            {item.status}
                          </Badge>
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
