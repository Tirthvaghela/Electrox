import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Fingerprint, Lock, CheckCircle2, ArrowLeft } from "lucide-react"

export default function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    document.title = "Login - Electrox"
  }, [])

  const handleCredentialClick = (email, password) => {
    setEmail(email)
    setPassword(password)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError("")

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || "Login failed")
        return
      }

      // Store user data
      localStorage.setItem("email", data.email)
      localStorage.setItem("role", data.role)
      localStorage.setItem("name", data.name)

      // Role-based redirect
      switch (data.role) {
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
          navigate("/dashboard")
      }
    } catch (err) {
      setError("Server error. Try again.")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] py-8 px-4">
      {/* Background Decorators */}
      <div className="fixed top-0 left-0 -z-10 pointer-events-none opacity-30">
        <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-blue-100 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30vw] h-[30vw] bg-orange-100 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        {/* LEFT SIDE - Branding */}
        <div className="bg-[#14213D] p-10 lg:p-12 hidden lg:flex flex-col justify-between text-white relative">
          <div className="absolute top-0 right-0 w-full h-full bg-[#2E5EAA]/10 skew-x-12 translate-x-32" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8 cursor-pointer" onClick={() => navigate('/')}>
              <Fingerprint className="text-[#FCA311]" size={32} />
              <span className="text-2xl font-black tracking-tighter">ELECTROX</span>
            </div>
            
            <h2 className="text-3xl font-black mb-4 leading-tight">
              Empowering Digital Democracy
            </h2>
            
            <p className="text-gray-400 text-sm leading-relaxed">
              Access your secure portal to participate, manage, or audit elections with complete transparency and trust.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 p-3 rounded-xl flex items-center gap-3 relative z-10">
            <Lock size={16} className="text-[#06D6A0]" />
            <p className="text-xs text-gray-300">Protected by AES-256 Encryption</p>
          </div>
        </div>

        {/* RIGHT SIDE - Form */}
        <div className="p-8 lg:p-12 flex flex-col justify-center">
          <button 
            onClick={() => navigate('/')} 
            className="flex items-center gap-2 text-[#2E5EAA] font-bold mb-6 hover:-translate-x-1 transition-transform lg:hidden text-sm"
          >
            <ArrowLeft size={16}/> Back to Home
          </button>

          <h3 className="text-3xl font-black text-[#14213D] mb-2">Welcome Back</h3>
          <p className="text-gray-500 mb-8 text-sm">Enter your credentials to continue</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@electrox.com"
                className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-[#2E5EAA] text-sm border-none"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Security Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-[#2E5EAA] text-sm border-none"
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl">
                <p className="text-xs text-red-600 font-semibold">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 text-base rounded-xl font-bold text-white bg-[#2E5EAA] hover:bg-[#14213D] shadow-lg shadow-blue-500/20 transition-all duration-300 active:scale-95"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100 flex justify-center items-center text-sm">
            <p className="text-xs text-gray-400">
              Need help?{' '}
              <button 
                onClick={() => navigate('/')}
                className="text-[#2E5EAA] font-bold hover:text-[#14213D] transition-colors"
              >
                Visit our homepage
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
