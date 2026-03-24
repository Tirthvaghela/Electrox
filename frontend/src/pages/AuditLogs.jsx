import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import AdminSidebar from "../components/AdminSidebar"
import { FileText, Activity } from "lucide-react"

export default function AuditLogs() {
  const navigate = useNavigate()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const role = localStorage.getItem("role")
    if (role !== "admin") {
      navigate("/login")
      return
    }
    fetchLogs()
  }, [navigate])

  const fetchLogs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/audit-logs?limit=100")
      const data = await res.json()
      if (res.ok) {
        setLogs(data.logs || [])
      }
      setLoading(false)
    } catch (err) {
      console.error("Error fetching logs:", err)
      setLoading(false)
    }
  }

  const getActionColor = (action) => {
    if (action.includes("create")) return "text-green-600"
    if (action.includes("delete")) return "text-red-600"
    if (action.includes("update")) return "text-blue-600"
    if (action.includes("vote")) return "text-purple-600"
    return "text-gray-600"
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading audit logs...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <AdminSidebar />
      
      <div className="pl-64 min-h-screen bg-[#F8FAFC] py-12">
        <div className="max-w-7xl mx-auto px-16">
          <h1 className="text-4xl font-black mb-12 text-[#14213D]">System Audit Trail</h1>
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-0 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-black uppercase text-gray-400">Timestamp</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-gray-400">Event</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-gray-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="3" className="text-center py-20">
                    <Activity size={48} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">No audit logs yet</p>
                  </td>
                </tr>
              ) : (
                logs.map((log, index) => (
                  <tr key={log._id || index}>
                    <td className="px-6 py-4 text-sm font-bold text-gray-600">
                      {new Date(log.timestamp).toLocaleDateString()}, {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 text-sm font-black text-[#14213D]">
                      {log.action.toUpperCase().replace(/ /g, '_')}
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-600">
                        Logged
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </>
  )
}
