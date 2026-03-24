import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import AdminSidebar from "../components/AdminSidebar"
import OrganizerSidebar from "../components/OrganizerSidebar"
import CandidateSidebar from "../components/CandidateSidebar"
import VoterSidebar from "../components/VoterSidebar"
import { Save } from "lucide-react"

export default function Profile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState("profile")
  const [profileData, setProfileData] = useState({
    name: "",
    alias: ""
  })

  useEffect(() => {
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    const name = localStorage.getItem("name")

    if (!email) {
      navigate("/login")
      return
    }

    setUser({ email, role, name })
    setProfileData({ name, alias: name })
    setLoading(false)
  }, [navigate])

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      // Update localStorage
      localStorage.setItem("name", profileData.name)
      
      // Update the user state to reflect changes immediately
      setUser({ ...user, name: profileData.name })
      
      // Simulate API call
      setTimeout(() => {
        setSaving(false)
        alert("Profile updated successfully!")
        // Reload the page to update sidebar
        window.location.reload()
      }, 500)
    } catch (err) {
      setSaving(false)
      alert("Error updating profile")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading profile...</p>
        </div>
      </div>
    )
  }

  const Sidebar = user.role === "admin" 
    ? AdminSidebar 
    : user.role === "organizer" 
    ? OrganizerSidebar 
    : user.role === "candidate"
    ? CandidateSidebar
    : user.role === "voter"
    ? VoterSidebar
    : null

  return (
    <>
      {Sidebar && <Sidebar />}
      
      <div className={`${Sidebar ? 'pl-64' : ''} pt-8 pb-20 bg-[#F8FAFC] min-h-screen`}>
        <div className="max-w-4xl mx-auto px-8">
          <h1 className="text-4xl font-black text-[#14213D] mb-12">Security Profile</h1>

          {/* Tabs */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 mb-8">
            <div className="flex border-b border-gray-100">
              <button
                onClick={() => setActiveTab("profile")}
                className={`flex-1 py-4 px-6 font-bold text-sm uppercase tracking-widest transition-all ${
                  activeTab === "profile"
                    ? "text-[#2E5EAA] border-b-4 border-[#2E5EAA]"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                Profile
              </button>
              <button
                onClick={() => setActiveTab("security")}
                className={`flex-1 py-4 px-6 font-bold text-sm uppercase tracking-widest transition-all ${
                  activeTab === "security"
                    ? "text-[#2E5EAA] border-b-4 border-[#2E5EAA]"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                Security
              </button>
            </div>

            {/* Profile Tab Content */}
            {activeTab === "profile" && (
              <div className="p-12">
                <div className="flex items-center gap-8 mb-12">
                  <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center">
                    <span className="text-4xl font-black text-[#2E5EAA]">
                      {user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-[#14213D] mb-1">{user.name}</h2>
                    <p className="text-gray-500 font-medium">{user.email}</p>
                  </div>
                </div>

                <form onSubmit={handleProfileUpdate} className="space-y-8">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                        Legal Name
                      </label>
                      <input
                        type="text"
                        value={profileData.name}
                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                        Alias
                      </label>
                      <input
                        type="text"
                        value={profileData.alias}
                        onChange={(e) => setProfileData({ ...profileData, alias: e.target.value })}
                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] focus:border-[#2E5EAA]"
                        placeholder="Alias"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="px-8 py-4 rounded-xl font-bold text-white bg-[#2E5EAA] hover:bg-[#14213D] transition-all duration-300 active:scale-95 flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save size={20} />
                    {saving ? "Syncing..." : "Sync Profile"}
                  </button>
                </form>
              </div>
            )}

            {/* Security Tab Content */}
            {activeTab === "security" && (
              <div className="p-12">
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-4xl">🔒</span>
                  </div>
                  <h3 className="text-2xl font-black text-[#14213D] mb-3">Security Settings</h3>
                  <p className="text-gray-500 font-medium">
                    Advanced security features coming soon
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
