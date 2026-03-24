import { useEffect, useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"
import AdminSidebar from "../components/AdminSidebar"
import { BarChart3, Users, Vote, TrendingUp, Activity, ArrowLeft, Building2, CheckCircle } from "lucide-react"

export default function OrganizationAnalytics() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orgId = searchParams.get('id')
  const orgName = searchParams.get('name')
  
  const [stats, setStats] = useState(null)
  const [elections, setElections] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const role = localStorage.getItem("role")
    if (role !== "admin") {
      navigate("/login")
      return
    }
    
    if (!orgId) {
      navigate("/organization-management")
      return
    }
    
    fetchOrganizationData()
  }, [navigate, orgId])

  const fetchOrganizationData = async () => {
    try {
      // Fetch all users and filter by organization
      const usersRes = await fetch("http://localhost:5000/api/admin/users")
      const usersData = await usersRes.json()
      const orgUsers = usersData.users?.filter(u => u.organization_id === orgId) || []
      
      // Fetch all elections and filter by organization
      const electionsRes = await fetch("http://localhost:5000/api/election/all")
      const electionsData = await electionsRes.json()
      const orgElections = electionsData.elections?.filter(e => e.organization_id === orgId) || []
      
      setUsers(orgUsers)
      setElections(orgElections)
      
      // Calculate stats
      const totalVotes = orgElections.reduce((sum, e) => sum + (e.total_votes || 0), 0)
      const usersByRole = orgUsers.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1
        return acc
      }, {})
      
      setStats({
        total_users: orgUsers.length,
        total_elections: orgElections.length,
        total_votes: totalVotes,
        users_by_role: usersByRole
      })
      
      setLoading(false)
    } catch (err) {
      console.error("Error fetching organization data:", err)
      setLoading(false)
    }
  }

  const calculateTurnout = () => {
    let totalVoters = 0
    let totalVotes = 0

    elections.forEach(election => {
      totalVoters += election.voters?.length || 0
      totalVotes += election.total_votes || 0
    })

    return totalVoters > 0 ? ((totalVotes / totalVoters) * 100).toFixed(1) : 0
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading analytics...</p>
        </div>
      </div>
    )
  }

  const statusData = getElectionsByStatus()
  const topElections = getTopElections()
  const turnout = calculateTurnout()

  return (
    <>
      <AdminSidebar />
      
      <main className="pl-64 min-h-screen bg-[#F8FAFC] py-12">
        <div className="max-w-7xl mx-auto px-16">
          {/* Header with Back Button */}
          <div className="mb-12">
            <button
              onClick={() => navigate("/organization-management")}
              className="flex items-center gap-2 text-[#2E5EAA] hover:text-[#14213D] font-bold mb-6 transition-colors"
            >
              <ArrowLeft size={20} />
              Back to Organizations
            </button>
            
            <div className="flex items-center gap-4 mb-3">
              <div className="w-12 h-12 bg-[#2E5EAA] rounded-xl flex items-center justify-center">
                <Building2 className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-4xl font-black text-[#14213D]">{orgName || 'Organization'} Analytics</h1>
                <p className="text-gray-600 font-medium">Detailed statistics and insights</p>
              </div>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <div className="bg-gradient-to-br from-[#2E5EAA] to-[#14213D] text-white rounded-3xl p-8 shadow-lg shadow-blue-500/20">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Users size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Total Users</p>
                  <p className="text-3xl font-black">{stats?.total_users || 0}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-[#06D6A0] to-[#04a777] text-white rounded-3xl p-8 shadow-lg shadow-emerald-500/20">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Vote size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Elections</p>
                  <p className="text-3xl font-black">{stats?.total_elections || 0}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-[#FCA311] to-[#e89200] text-white rounded-3xl p-8 shadow-lg shadow-orange-500/20">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                  <TrendingUp size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Total Votes</p>
                  <p className="text-3xl font-black">{stats?.total_votes || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white rounded-3xl p-8 shadow-lg shadow-purple-500/20">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
                  <Activity size={28} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-90 mb-1">Avg Turnout</p>
                  <p className="text-3xl font-black">{turnout}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Users by Role Chart */}
            <div className="bg-white rounded-3xl p-10 shadow-xl shadow-gray-200/50 border border-gray-100">
              <h3 className="text-xl font-bold text-[#14213D] mb-6">
                Users by Role
              </h3>
              <div className="space-y-4">
                {stats?.users_by_role && Object.entries(stats.users_by_role).map(([role, count]) => {
                  const total = stats.total_users
                  const percentage = total > 0 ? (count / total * 100).toFixed(1) : 0
                  
                  const colors = {
                    admin: 'bg-purple-500',
                    organizer: 'bg-blue-500',
                    candidate: 'bg-orange-500',
                    voter: 'bg-green-500'
                  }

                  return (
                    <div key={role}>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="font-bold capitalize">{role}</span>
                        <span className="text-gray-600 font-medium">{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className={`${colors[role]} h-3 rounded-full transition-all`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )
                })}
                {(!stats?.users_by_role || Object.keys(stats.users_by_role).length === 0) && (
                  <p className="text-center text-gray-500 py-8">No users in this organization yet</p>
                )}
              </div>
            </div>

            {/* Elections by Status Chart */}
            <div className="bg-white rounded-3xl p-10 shadow-xl shadow-gray-200/50 border border-gray-100">
              <h3 className="text-xl font-bold text-[#14213D] mb-6">
                Elections by Status
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-bold">Draft</span>
                    <span className="text-gray-600 font-medium">{statusData.draft}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-gray-500 h-3 rounded-full"
                      style={{ width: `${elections.length > 0 ? (statusData.draft / elections.length * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-bold">Active</span>
                    <span className="text-gray-600 font-medium">{statusData.active}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-green-500 h-3 rounded-full"
                      style={{ width: `${elections.length > 0 ? (statusData.active / elections.length * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-bold">Closed</span>
                    <span className="text-gray-600 font-medium">{statusData.closed}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-red-500 h-3 rounded-full"
                      style={{ width: `${elections.length > 0 ? (statusData.closed / elections.length * 100) : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Elections */}
          {topElections.length > 0 && (
            <div className="bg-white rounded-3xl p-10 shadow-xl shadow-gray-200/50 border border-gray-100 mb-12">
              <h3 className="text-xl font-bold text-[#14213D] mb-6">
                Top Elections by Participation
              </h3>
              <div className="space-y-4">
                {topElections.map((election, index) => (
                  <div key={election._id} className="flex items-center gap-4 p-5 bg-gray-50 rounded-xl">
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

          {/* All Elections with Results */}
          <div className="bg-white rounded-3xl p-10 shadow-xl shadow-gray-200/50 border border-gray-100">
            <h3 className="text-xl font-bold text-[#14213D] mb-6">
              All Elections
            </h3>
            {elections.length === 0 ? (
              <div className="text-center py-12">
                <Vote size={64} className="mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 font-medium">No elections in this organization yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {elections.map((election) => (
                  <div
                    key={election._id}
                    className="p-6 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h4 className="text-xl font-black text-[#14213D] mb-2">{election.title}</h4>
                        <p className="text-sm text-gray-600 mb-3">{election.description}</p>
                        <div className="flex gap-4 text-sm">
                          <span className="font-bold text-gray-600 flex items-center gap-1">
                            <Users size={16} className="text-blue-600" />
                            {election.voters?.length || 0} Voters
                          </span>
                          <span className="font-bold text-gray-600 flex items-center gap-1">
                            <Vote size={16} className="text-green-600" />
                            {election.total_votes || 0} Votes Cast
                          </span>
                          <span className="font-bold text-gray-600 flex items-center gap-1">
                            <CheckCircle size={16} className="text-orange-600" />
                            {election.candidates?.length || 0} Candidates
                          </span>
                        </div>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider ${
                        election.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                        election.status === 'active' ? 'bg-green-100 text-green-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {election.status}
                      </span>
                    </div>
                    
                    {election.status === 'closed' && (
                      <button
                        onClick={() => navigate(`/election-results/${election._id}`)}
                        className="w-full py-3 rounded-xl font-bold text-[#14213D] border-2 border-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300"
                      >
                        View Results
                      </button>
                    )}
                    
                    {election.status === 'active' && election.result_visibility === 'live' && (
                      <button
                        onClick={() => navigate(`/election-results/${election._id}`)}
                        className="w-full py-3 rounded-xl font-bold text-white bg-[#06D6A0] hover:bg-[#04a777] transition-all duration-300"
                      >
                        View Live Results
                      </button>
                    )}
                    
                    {election.status === 'active' && election.result_visibility !== 'live' && (
                      <div className="text-center py-3 text-gray-500 font-medium text-sm">
                        Election in progress • Results available after closing
                      </div>
                    )}
                    
                    {election.status === 'draft' && (
                      <div className="text-center py-3 text-gray-500 font-medium text-sm">
                        Draft • Not yet published
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}
