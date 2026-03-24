import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import NotificationBell from "../../components/NotificationBell"
import { Fingerprint } from "lucide-react"

export default function Navbar() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Check if user is logged in
    const email = localStorage.getItem("email")
    const role = localStorage.getItem("role")
    const name = localStorage.getItem("name")
    
    if (email && role) {
      setUser({ email, role, name })
    }
  }, [])

  const handleGetStarted = () => {
    if (user) {
      // If logged in, go to appropriate dashboard
      switch (user.role) {
        case "admin":
          navigate("/admin-dashboard")
          break
        case "organizer":
          navigate("/organizer-dashboard")
          break
        case "candidate":
          navigate("/candidate-dashboard")
          break
        case "voter":
          navigate("/voter-dashboard")
          break
        default:
          navigate("/login")
      }
    } else {
      // If not logged in, go to login
      navigate("/login")
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    setUser(null)
    navigate("/")
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 py-5 bg-white/80 backdrop-blur-md transition-all shadow-sm">
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => navigate("/")}
        >
          <div className="w-10 h-10 bg-[#14213D] rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/10">
            <Fingerprint className="text-white" size={24} />
          </div>
          <span className="text-2xl font-black tracking-tighter text-[#14213D]">ELECTROX</span>
        </div>

        {/* Navigation Items */}
        <div className="flex items-center gap-8 font-bold text-[#14213D] text-sm">
          {user ? (
            <>
              <span className="text-sm text-gray-600">
                Welcome, <span className="font-bold text-[#14213D]">{user.name}</span>
              </span>
              <NotificationBell userEmail={user.email} />
              <button 
                onClick={handleGetStarted}
                className="h-11 px-6 rounded-xl font-bold text-[#14213D] border-2 border-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
              >
                Dashboard
              </button>
              <button 
                onClick={handleLogout}
                className="h-11 px-6 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-all duration-300 active:scale-95 shadow-lg shadow-red-500/20"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => navigate("/")} 
                className="hover:text-[#2E5EAA] transition-colors"
              >
                Platform
              </button>
              <button 
                onClick={() => navigate("/login")}
                className="h-11 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
              >
                Deploy Now
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
