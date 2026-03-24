import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import VoterSidebar from "../components/VoterSidebar"
import NotificationBell from "../components/NotificationBell"
import { Vote, Users, CheckCircle, BarChart3, Building2 } from "lucide-react"

export default function VoterDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [elections, setElections] = useState([])
  const [loading, setLoading] = useState(true)
  const [organization, setOrganization] = useState(null)
  const [votingFor, setVotingFor] = useState(null)
  const [selectedCandidate, setSelectedCandidate] = useState(null)

  useEffect(() => {
    document.title = "Voter Dashboard - Electrox"
    
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    
    if (!email || role !== "voter") {
      navigate("/login")
      return
    }

    setUser({
      email,
      role,
      name: localStorage.getItem("name") || "Voter"
    })

    fetchElections(email)
    fetchUserOrganization(email)
  }, [navigate])

  const fetchUserOrganization = async (email) => {
    try {
      // Get user details to find organization_id
      const userRes = await fetch(`http://localhost:5000/api/admin/users`)
      const userData = await userRes.json()
      
      if (userRes.ok) {
        const currentUser = userData.users.find(u => u.email === email)
        if (currentUser && currentUser.organization_id) {
          // Fetch organization details using the correct endpoint
          const orgRes = await fetch(`http://localhost:5000/api/organization/${currentUser.organization_id}`)
          const orgData = await orgRes.json()
          
          if (orgRes.ok && orgData.organization) {
            setOrganization(orgData.organization)
          } else {
            // Organization not found or error
            setOrganization({ name: 'Not Available' })
          }
        } else {
          // No organization_id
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
      const res = await fetch(`http://localhost:5000/api/election/voter-elections?email=${email}`)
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

  const handleVote = async () => {
    if (!selectedCandidate || !votingFor) return

    try {
      const res = await fetch("http://localhost:5000/api/election/vote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          election_id: votingFor,
          voter_email: user.email,
          candidate_email: selectedCandidate
        })
      })

      const data = await res.json()

      if (res.ok) {
        alert("Vote cast successfully!")
        setVotingFor(null)
        setSelectedCandidate(null)
        fetchElections(user.email)
      } else {
        alert(data.message || "Failed to cast vote")
      }
    } catch (err) {
      alert("Error casting vote")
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

  if (!user || loading) {
    return <div>Loading...</div>
  }

  return (
    <>
      <VoterSidebar />
      
      <main className="pl-64 min-h-screen bg-gradient-to-br from-gray-50 via-green-50/30 to-gray-50 py-12">
        <div className="max-w-[1400px] mx-auto px-16">
          {/* Header Section with Notification Bell */}
          <div className="mb-12 flex justify-between items-start">
            <div>
              <h1 className="text-5xl font-black text-[#14213D] mb-3 flex items-center gap-4">
                Voter Dashboard
                <Vote size={40} className="text-[#06D6A0]" />
              </h1>
              <p className="text-lg text-gray-600">
                Cast your vote and make your voice heard
              </p>
            </div>
            <NotificationBell />
          </div>

          {/* Account Info Card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-10 mb-12 border border-gray-100">
            <h2 className="text-2xl font-black text-[#14213D] mb-8">
              Account Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="bg-gradient-to-br from-blue-50 to-transparent rounded-2xl p-6">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">Name</span>
                <p className="text-[#14213D] font-bold text-lg">{user.name}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-transparent rounded-2xl p-6">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">Email</span>
                <p className="text-[#14213D] font-bold text-lg break-all">{user.email}</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-transparent rounded-2xl p-6">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">Role</span>
                <p className="text-[#06D6A0] font-bold text-lg capitalize">{user.role}</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-transparent rounded-2xl p-6">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1 mb-3">
                  <Building2 size={14} />
                  Organization
                </span>
                <p className="text-[#14213D] font-bold text-lg">
                  {organization ? organization.name : 'Not Assigned'}
                </p>
              </div>
            </div>
          </div>

          {/* Elections Section */}
          <div>
            <h2 className="text-3xl font-black text-[#14213D] mb-8">
              Available Elections ({elections.length})
            </h2>

            {elections.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl shadow-lg shadow-gray-200/50 border border-gray-100">
                <Vote size={64} className="mx-auto mb-6 text-gray-300" />
                <p className="text-xl font-bold text-gray-600">No elections available for you at the moment</p>
              </div>
            ) : (
              <div className="space-y-8">
                {elections.map((election) => (
                  <div
                    key={election._id}
                    className="bg-white rounded-3xl shadow-lg shadow-gray-200/50 p-10 border border-gray-100 hover:shadow-2xl hover:shadow-gray-300/50 transition-all duration-500"
                  >
                    <div className="flex justify-between items-start mb-8">
                      <div className="flex-1">
                        <h3 className="text-2xl font-black text-[#14213D] mb-4">
                          {election.title}
                        </h3>
                        <p className="text-base text-gray-600 mb-6 leading-relaxed">
                          {election.description}
                        </p>
                        <div className="flex flex-wrap gap-6 text-sm font-bold text-gray-600">
                          <span className="flex items-center gap-2 bg-purple-50 px-5 py-3 rounded-xl">
                            <Users size={18} className="text-purple-600" />
                            {election.candidates?.length || 0} Candidates
                          </span>
                          <span className="flex items-center gap-2 bg-green-50 px-5 py-3 rounded-xl">
                            <BarChart3 size={18} className="text-green-600" />
                            {election.total_votes || 0} Votes Cast
                          </span>
                        </div>
                      </div>
                      
                      <span className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider ${getStatusColor(election.status)} ml-6`}>
                        {election.status}
                      </span>
                    </div>

                    {election.has_voted ? (
                      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-7">
                        <p className="text-base text-green-700 font-bold flex items-center gap-3">
                          <CheckCircle size={24} className="text-green-600" />
                          You have already voted in this election
                        </p>
                      </div>
                    ) : election.status === "active" ? (
                      votingFor === election._id ? (
                        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-8 border-2 border-blue-200">
                          <h4 className="text-xl font-black text-[#14213D] mb-6">
                            Select a Candidate:
                          </h4>
                          <div className="space-y-4 mb-8">
                            {election.candidates?.map((candidate) => (
                              <label
                                key={candidate.email}
                                className="flex items-center p-6 bg-white border-2 border-gray-200 rounded-2xl cursor-pointer hover:border-[#2E5EAA] hover:shadow-lg transition-all duration-300"
                              >
                                <input
                                  type="radio"
                                  name="candidate"
                                  value={candidate.email}
                                  checked={selectedCandidate === candidate.email}
                                  onChange={(e) => setSelectedCandidate(e.target.value)}
                                  className="mr-5 w-5 h-5"
                                />
                                <div>
                                  <p className="font-black text-[#14213D] text-lg">{candidate.name}</p>
                                  {candidate.info && (
                                    <p className="text-sm text-gray-600 mt-2">{candidate.info}</p>
                                  )}
                                </div>
                              </label>
                            ))}
                          </div>
                          <div className="flex gap-4">
                            <button
                              onClick={() => {
                                setVotingFor(null)
                                setSelectedCandidate(null)
                              }}
                              className="flex-1 h-14 rounded-2xl font-bold text-[#14213D] border-2 border-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleVote}
                              disabled={!selectedCandidate}
                              className="flex-1 h-14 rounded-2xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Cast Vote
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setVotingFor(election._id)}
                          className="h-14 px-10 rounded-2xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95"
                        >
                          Vote Now
                        </button>
                      )
                    ) : election.status === "closed" ? (
                      <button
                        onClick={() => navigate(`/election-results/${election._id}`)}
                        className="h-14 px-10 rounded-2xl font-bold text-[#14213D] border-2 border-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
                      >
                        View Results
                      </button>
                    ) : election.status === "active" && election.result_visibility === "live" ? (
                      <button
                        onClick={() => navigate(`/election-results/${election._id}`)}
                        className="h-14 px-10 rounded-2xl font-bold text-[#14213D] border-2 border-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
                      >
                        View Live Results
                      </button>
                    ) : (
                      <p className="text-base font-bold text-gray-600">Election not yet active</p>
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
