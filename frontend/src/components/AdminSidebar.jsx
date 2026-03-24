import { useNavigate, useLocation } from "react-router-dom"
import { Shield, BarChart3, Users, Building2, FileText, LayoutDashboard, Fingerprint, LogOut } from "lucide-react"
import { useEffect, useState } from "react"

export default function AdminSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [userName, setUserName] = useState("Demo Account")

  useEffect(() => {
    const name = localStorage.getItem("name")
    if (name) setUserName(name)
  }, [])

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/admin-dashboard" },
    { icon: BarChart3, label: "Analytics", path: "/analytics" },
    { icon: Users, label: "Users", path: "/user-management" },
    { icon: Building2, label: "Organizations", path: "/organization-management" },
    { icon: FileText, label: "Audit Logs", path: "/audit-logs" }
  ]

  const isActive = (path) => location.pathname === path

  return (
    <aside className="w-64 bg-[#14213D] min-h-screen fixed left-0 top-0 px-6 py-8 flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-12">
        <div className="w-10 h-10 bg-[#FCA311] rounded-xl flex items-center justify-center">
          <Fingerprint className="text-white" size={24} />
        </div>
        <span className="text-2xl font-black text-white tracking-tight">ELECTROX</span>
      </div>

      {/* Admin Panel Label */}
      <div className="mb-6">
        <div className="flex items-center gap-2 px-4">
          <Shield className="text-[#06D6A0]" size={20} />
          <span className="text-sm font-black text-white/70 uppercase tracking-widest">Admin Panel</span>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="space-y-2 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)
          
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                active
                  ? "bg-[#2E5EAA] text-white shadow-lg"
                  : "text-white/60 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon size={20} />
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Bottom Section - User Profile & Sign Out */}
      <div className="pt-6 border-t border-white/10 space-y-4">
        {/* User Profile - Clickable */}
        <button
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 px-4 w-full text-left hover:bg-white/5 rounded-xl py-2 transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#06D6A0] to-[#2E5EAA] flex items-center justify-center flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{userName}</p>
            <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">ADMIN</p>
          </div>
        </button>

        {/* Sign Out Button */}
        <button
          onClick={() => navigate("/login")}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 font-bold hover:bg-red-500/10 rounded-xl transition-all"
        >
          <LogOut size={20} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
