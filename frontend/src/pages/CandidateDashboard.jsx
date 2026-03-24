import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import CandidateSidebar from "../components/CandidateSidebar"
import NotificationBell from "../components/NotificationBell"
import { UserCheck, Users, Vote } from "lucide-react"

export default function CandidateDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [elections, setElections] = useState([])
  const [loading, setLoading] = useState(true)
  const [organization, setOrganization] = useState(null)

  useEffect(() => {
    document.title = "Candidate Dashboard - Electrox"
    
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    
    if (!email || role !== "candidate") {
      navigate("/login")
      return
    }

    setUser({
      email,
      role,
      name: localStorage.getItem("name") || "Candidate"
    })

    fetchElections(email)
    fetchUserOrganization(email)
  }, [navigate])

  const fetchUserOrganization = async (email) => {
    try {
      const userRes = await fetch(`http://localhost:5000/api/admin/users`)
      const userData = await userRes.json()
      
      if (userRes.ok) {
        const currentUser = userData.users.find(u => u.email === email)
        if (currentUser && currentUser.organization_id) {
          const orgRes = await fetch(`http://localhost:5000/api/organization/${currentUser.organization_id}`)
          const orgData = await orgRes.json()
          
          if (orgRes.ok && orgData.organization) {
            setOrganization(orgData.organization)
          } else {
            setOrganization({ name: 'Not Available' })
          }
        } else {
          setOrganization({ name: 'Not Assigned' })
        }
      }
    } catch (err) {
      console.error("Error fetching organization:", err)
      setOrganization({ name: 'Error Loading' })
    }
  }

  const fetchElections = async (email) => {
    try {
      const res = await fetch(`http://localhost:5000/api/election/candidate-elections?email=${email}`)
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

  const getStatusColor = (status) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-700"
      case "active": return "bg-green-100 text-green-700"
      case "closed": return "bg-red-100 text-red-700"
      default: return "bg-gray-100 text-gray-700"
    }
  }

  const getMyVoteCount = (election) => {
    if (!election.votes) return 0
    return election.votes.filter(vote => vote.candidate_email === user.email).length
  }

  if (!user || loading) {
    return (
      <>
        <CandidateSidebar />
        <div className="pl-64 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading dashboard...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <CandidateSidebar />
      
      <div className="pl-64 pt-8 pb-20 bg-[#F8FAFC] min-h-screen">
        <div className="max-w-6xl mx-auto px-8">
          {/* Header */}
          <header className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-4xl font-black text-[#14213D] mb-2 flex items-center gap-3">
                Candidate Dashboard
                <UserCheck size={36} className="text-[#2E5EAA]" />
              </h1>
              <p className="text-gray-500 font-medium">Track your campaign performance and voter engagement</p>
            </div>
            <NotificationBell userEmail={user.email} />
          </header>

          {/* Account Information Section */}
          <section className="mb-12">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-lg font-black text-[#14213D] mb-6 uppercase tracking-wider">
                Account Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-transparent rounded-2xl p-5 border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Name</p>
                  <p className="text-sm font-bold text-[#14213D]">{user.name}</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-transparent rounded-2xl p-5 border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Email</p>
                  <p className="text-sm font-bold text-[#14213D] truncate">{user.email}</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-transparent rounded-2xl p-5 border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Role</p>
                  <p className="text-sm font-bold text-blue-600">Candidate</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-transparent rounded-2xl p-5 border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Organization</p>
                  <p className="text-sm font-bold text-[#14213D]">{organization?.name || 'Loading...'}</p>
                </div>
              </div>
            </div>
          </section>

          {/* My Elections Section */}
          <section>
            <h2 className="text-2xl font-black text-[#14213D] mb-6">
              My Elections ({elections.length})
            </h2>

            {elections.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-20 text-center">
                <UserCheck size={64} className="mx-auto mb-6 text-gray-300" />
                <p className="text-xl font-bold text-gray-600 mb-2">No elections yet</p>
                <p className="text-gray-500">You haven't been nominated for any elections</p>
              </div>
            ) : (
              <div className="space-y-6">
                {elections.map((election) => {
                  const myVotes = getMyVoteCount(election)
                  const totalVotes = election.total_votes || 0
                  const percentage = totalVotes > 0 ? ((myVotes / totalVotes) * 100).toFixed(0) : 0

                  return (
                    <div
                      key={election._id}
                      className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 hover:shadow-xl transition-all duration-300"
                    >
                      {/* Election Header */}
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-2xl font-black text-[#14213D]">{election.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(election.status)}`}>
                          {election.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mb-6 font-medium italic">
                        {election.description || 'No description'}
                      </p>

                      {/* Stats Row */}
                      <div className="flex flex-wrap gap-4 mb-8">
                        <div className="flex items-center gap-2 px-4 py-2 bg-blue-50/80 rounded-xl">
                          <Users size={14} className="text-blue-600" />
                          <span className="text-[10px] font-black uppercase text-blue-600 tracking-wider">
                            {election.voters?.length || 0} Eligible Voters
                          </span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-purple-50/80 rounded-xl">
                          <UserCheck size={14} className="text-purple-600" />
                          <span className="text-[10px] font-black uppercase text-purple-600 tracking-wider">
                            {election.candidates?.length || 0} Candidates
                          </span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-green-50/80 rounded-xl">
                          <Vote size={14} className="text-green-600" />
                          <span className="text-[10px] font-black uppercase text-green-600 tracking-wider">
                            {totalVotes} Total Votes
                          </span>
                        </div>
                      </div>

                      {/* Progress Container (Dark Blue) */}
                      <div className="bg-[#14213D] rounded-[2rem] p-10 text-white relative overflow-hidden mb-8 shadow-2xl shadow-blue-900/20">
                        <div className="flex justify-between items-end mb-6 relative z-10">
                          <p className="text-[11px] font-black uppercase tracking-[0.3em] opacity-60">
                            Your Votes
                          </p>
                          <p className="text-6xl font-black">{myVotes}</p>
                        </div>
                        <div className="relative z-10 space-y-4">
                          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-white transition-all duration-1000" 
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <p className="text-xs font-bold text-white/60">
                            {percentage}% of total votes
                          </p>
                        </div>
                        {/* Visual Accent */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[80px] -mr-32 -mt-32" />
                      </div>

                      {/* View Results Button */}
                      <button
                        onClick={() => navigate(`/election-results/${election._id}`)}
                        className="w-full px-10 py-4 rounded-2xl font-bold border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
                      >
                        View Full Results
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  )
}
