import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import OrganizerSidebar from "../components/OrganizerSidebar"
import { Save, X, AlertCircle, ArrowLeft } from "lucide-react"

export default function EditElection() {
  const navigate = useNavigate()
  const { electionId } = useParams()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [election, setElection] = useState(null)

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    result_visibility: "hidden"
  })

  useEffect(() => {
    fetchElection()
  }, [electionId])

  const fetchElection = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/election/${electionId}`)
      const data = await res.json()
      
      if (res.ok && data.election) {
        const elec = data.election
        setElection(elec)
        
        // Format dates for datetime-local input
        const formatDate = (dateStr) => {
          if (!dateStr) return ""
          const date = new Date(dateStr)
          return date.toISOString().slice(0, 16)
        }
        
        setFormData({
          title: elec.title || "",
          description: elec.description || "",
          start_date: formatDate(elec.start_date),
          end_date: formatDate(elec.end_date),
          result_visibility: elec.result_visibility || "hidden"
        })
      } else {
        setError("Election not found")
      }
      setLoading(false)
    } catch (err) {
      setError("Error loading election")
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = async () => {
    // Validation
    if (!formData.title || !formData.description || !formData.start_date || !formData.end_date) {
      setError("All fields are required")
      return
    }

    // Check if election is still in draft
    if (election.status !== "draft") {
      setError("Only draft elections can be edited")
      return
    }

    setSaving(true)
    setError("")

    try {
      const res = await fetch(`http://localhost:5000/api/election/update/${electionId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })

      const data = await res.json()

      if (res.ok) {
        setSuccess("Election updated successfully! Redirecting...")
        setTimeout(() => {
          navigate("/organizer-dashboard")
        }, 1500)
      } else {
        setError(data.message || "Failed to update election")
      }
    } catch (err) {
      setError("Server error. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <>
        <OrganizerSidebar />
        <div className="pl-72 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading election...</p>
          </div>
        </div>
      </>
    )
  }

  if (!election) {
    return (
      <>
        <OrganizerSidebar />
        <div className="pl-72 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center bg-white rounded-3xl p-12 shadow-sm border border-gray-100">
            <p className="text-red-600 font-bold text-lg">Election not found</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <OrganizerSidebar />
      
      <div className="pl-72 pt-8 pb-20 bg-[#F8FAFC] min-h-screen">
        <div className="max-w-4xl mx-auto px-8">
          <button
            onClick={() => navigate("/organizer-dashboard")}
            className="flex items-center gap-2 text-gray-600 hover:text-[#2E5EAA] mb-6 font-medium transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>

          <div className="mb-8">
            <h1 className="text-4xl font-black text-[#14213D] mb-2">Edit Election</h1>
            <p className="text-gray-500 font-medium">Update election details (only available for draft elections)</p>
          </div>

          {election.status !== "draft" && (
            <div className="mb-6 p-6 rounded-2xl bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 flex items-start gap-4">
              <AlertCircle size={24} className="text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-base font-black text-yellow-800 mb-1">Cannot Edit Active/Closed Elections</p>
                <p className="text-sm text-yellow-700 font-medium">This election is {election.status}. Only draft elections can be edited.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-6 rounded-2xl bg-red-50 border-2 border-red-300">
              <p className="text-sm font-bold text-red-600">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-6 rounded-2xl bg-green-50 border-2 border-green-300">
              <p className="text-sm font-bold text-green-600">{success}</p>
            </div>
          )}

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="space-y-6">
              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">
                  Election Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  disabled={election.status !== "draft"}
                  className="w-full h-14 px-5 bg-gray-50 border-2 border-gray-200 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#2E5EAA] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
                  placeholder="e.g., Student Council Election 2024"
                />
              </div>

              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">
                  Election Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={election.status !== "draft"}
                  rows="5"
                  className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#2E5EAA] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed resize-none transition-all"
                  placeholder="Describe the election purpose and rules..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">
                    Start Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="start_date"
                    value={formData.start_date}
                    onChange={handleInputChange}
                    disabled={election.status !== "draft"}
                    className="w-full h-14 px-5 bg-gray-50 border-2 border-gray-200 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#2E5EAA] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">
                    End Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="end_date"
                    value={formData.end_date}
                    onChange={handleInputChange}
                    disabled={election.status !== "draft"}
                    className="w-full h-14 px-5 bg-gray-50 border-2 border-gray-200 rounded-xl text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#2E5EAA] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-black text-gray-400 uppercase tracking-widest block mb-3">
                  Result Visibility <span className="text-red-500">*</span>
                </label>
                <select
                  name="result_visibility"
                  value={formData.result_visibility}
                  onChange={handleInputChange}
                  disabled={election.status !== "draft"}
                  className="w-full h-14 px-5 bg-gray-50 border-2 border-gray-200 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-[#2E5EAA] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
                >
                  <option value="hidden">Hidden - Results not visible to candidates</option>
                  <option value="live">Live - Results visible during election</option>
                  <option value="final_only">Final Only - Results visible after election closes</option>
                </select>
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  Control when candidates can see election results
                </p>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-5">
                <p className="text-sm text-blue-700 font-bold">
                  <strong>Note:</strong> You cannot edit candidates or voters after election creation. 
                  To modify participants, you'll need to create a new election.
                </p>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => navigate("/organizer-dashboard")}
                  className="flex-1 h-14 px-6 rounded-xl font-bold border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
                >
                  <X size={20} />
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || election.status !== "draft"}
                  className="flex-1 h-14 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={20} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
