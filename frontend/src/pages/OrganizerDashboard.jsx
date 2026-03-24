import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import OrganizerSidebar from "../components/OrganizerSidebar"
import NotificationBell from "../components/NotificationBell"
import Modal from "../components/Modal"
import { Plus, Edit, Eye, Download, Trash2, CheckCircle, XCircle, Mail } from "lucide-react"

export default function OrganizerDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [elections, setElections] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [modal, setModal] = useState({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
    onConfirm: null
  })

  const showModal = (type, title, message, onConfirm = null) => {
    setModal({
      isOpen: true,
      type,
      title,
      message,
      onConfirm
    })
  }

  const closeModal = () => {
    setModal({ ...modal, isOpen: false })
  }

  useEffect(() => {
    document.title = "Organizer Dashboard - Electrox"
    
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    
    if (!email || role !== "organizer") {
      navigate("/login")
      return
    }

    setUser({
      email,
      role,
      name: localStorage.getItem("name") || "Organizer"
    })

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

  const handleStatusChange = async (electionId, newStatus) => {
    try {
      const res = await fetch("http://localhost:5000/api/election/update-status", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          election_id: electionId,
          status: newStatus
        })
      })

      if (res.ok) {
        showModal("success", "Success", `Election ${newStatus === 'active' ? 'activated' : 'closed'} successfully!`)
        fetchElections(user.email)
      } else {
        showModal("danger", "Error", "Failed to update election status")
      }
    } catch (err) {
      console.error("Error updating status:", err)
      showModal("danger", "Error", "Error updating election status")
    }
  }

  const handleDeleteElection = async (electionId, electionStatus, electionTitle) => {
    let confirmMessage = `Are you sure you want to delete "${electionTitle}"? This action cannot be undone.`
    let modalType = "confirm"
    
    if (electionStatus === "active") {
      confirmMessage = `⚠️ WARNING: "${electionTitle}" is currently ACTIVE! Deleting it will affect all voters and candidates. Are you absolutely sure?`
      modalType = "danger"
    } else if (electionStatus === "closed") {
      confirmMessage = `⚠️ WARNING: "${electionTitle}" is CLOSED and has results. Deleting it will permanently remove all voting data. Are you absolutely sure?`
      modalType = "danger"
    }
    
    showModal(
      modalType,
      "Delete Election",
      confirmMessage,
      async () => {
        try {
          const res = await fetch(`http://localhost:5000/api/election/delete/${electionId}`, {
            method: "DELETE"
          })

          if (res.ok) {
            showModal("success", "Success", "Election deleted successfully!")
            fetchElections(user.email)
          } else {
            showModal("danger", "Error", "Failed to delete election")
          }
        } catch (err) {
          console.error("Error deleting election:", err)
          showModal("danger", "Error", "Error deleting election")
        }
      }
    )
  }

  const handleExportVoters = async (electionId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/bulk/export-voters/${electionId}`)
      const data = await res.json()

      if (res.ok) {
        const blob = new Blob([data.csv], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = data.filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        
        showModal("success", "Export Complete", `Exported ${data.total_voters} voters`)
      } else {
        showModal("danger", "Error", data.message || "Failed to export voters")
      }
    } catch (err) {
      console.error("Error exporting voters:", err)
      showModal("danger", "Error", "Error exporting voters")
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
    return (
      <>
        <OrganizerSidebar />
        <div className="pl-72 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading elections...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <OrganizerSidebar />
      
      <div className="pl-72 pt-8 pb-20 bg-[#F8FAFC] min-h-screen">
        <div className="max-w-6xl mx-auto px-8">
          <header className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-black text-[#14213D] mb-2">Organizer Hub</h1>
              <p className="text-gray-500 font-medium">Control panel for your institutional elections.</p>
            </div>
            
            <div className="flex items-center gap-4">
              <NotificationBell userEmail={user.email} />
              <button
                onClick={() => navigate("/create-election")}
                className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95 flex items-center gap-2"
              >
                <Plus size={20} />
                Launch New Election
              </button>
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {elections.length === 0 ? (
              <div className="col-span-full text-center py-20 bg-white rounded-3xl border border-gray-100">
                <Plus size={64} className="mx-auto mb-6 text-gray-300" />
                <p className="text-xl font-bold text-gray-600 mb-6">No elections created yet</p>
                <button
                  onClick={() => navigate("/create-election")}
                  className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
                >
                  Create Your First Election
                </button>
              </div>
            ) : (
              elections.map((election) => (
                <div
                  key={election._id}
                  className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 hover:shadow-xl transition-all duration-300"
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(election.status)}`}>
                      {election.status.toUpperCase()}
                    </span>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      {election.status === 'closed' ? 'Ended' : election.status === 'draft' ? 'Not Started' : 'Active'}
                    </p>
                  </div>
                  
                  <h3 className="text-xl font-bold text-[#14213D] mb-4">{election.title}</h3>
                  
                  <div className="flex items-center gap-3 mb-6">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(j => (
                        <div key={j} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200" />
                      ))}
                    </div>
                    <p className="text-xs font-bold text-gray-500">{election.voters?.length || 0} Registered Voters</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => navigate(`/edit-election/${election._id}`)}
                      className="flex-1 min-w-[100px] py-2 px-3 rounded-lg font-bold text-xs border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all flex items-center justify-center gap-1"
                      title="Edit"
                    >
                      <Edit size={14} />
                      Edit
                    </button>
                    
                    {election.status === 'draft' && (
                      <button
                        onClick={() => handleStatusChange(election._id, 'active')}
                        className="flex-1 min-w-[100px] py-2 px-3 rounded-lg font-bold text-xs border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all flex items-center justify-center gap-1"
                        title="Activate"
                      >
                        <CheckCircle size={14} />
                        Activate
                      </button>
                    )}
                    
                    {election.status === 'active' && (
                      <button
                        onClick={() => handleStatusChange(election._id, 'closed')}
                        className="flex-1 min-w-[100px] py-2 px-3 rounded-lg font-bold text-xs border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all flex items-center justify-center gap-1"
                        title="Close Election"
                      >
                        <XCircle size={14} />
                        Close
                      </button>
                    )}
                    
                    <button
                      onClick={() => navigate(`/election-results/${election._id}`)}
                      className="flex-1 min-w-[100px] py-2 px-3 rounded-lg font-bold text-xs border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all flex items-center justify-center gap-1"
                      title="View Results"
                    >
                      <Eye size={14} />
                      Results
                    </button>
                    
                    <button
                      onClick={() => handleExportVoters(election._id)}
                      className="flex-1 min-w-[100px] py-2 px-3 rounded-lg font-bold text-xs border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all flex items-center justify-center gap-1"
                      title="Export"
                    >
                      <Download size={14} />
                      Export
                    </button>
                    
                    <button
                      onClick={() => handleDeleteElection(election._id, election.status, election.title)}
                      className="flex-1 min-w-[100px] py-2 px-3 rounded-lg font-bold text-xs border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all flex items-center justify-center gap-1"
                      title="Delete"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={closeModal}
        onConfirm={modal.onConfirm}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText={modal.type === "confirm" || modal.type === "danger" ? "Yes, Continue" : "OK"}
        cancelText="Cancel"
        showCancel={modal.type === "confirm" || modal.type === "danger"}
      />
    </>
  )
}
