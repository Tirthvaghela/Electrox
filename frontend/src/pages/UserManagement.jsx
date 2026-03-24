import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import AdminSidebar from "../components/AdminSidebar"
import { Users, Plus, X } from "lucide-react"

export default function UserManagement() {
  const navigate = useNavigate()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "voter",
    password: ""
  })

  useEffect(() => {
    const role = localStorage.getItem("role")
    if (role !== "admin") {
      navigate("/login")
      return
    }
    fetchUsers()
  }, [navigate])

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/users")
      const data = await res.json()
      if (res.ok) {
        setUsers(data.users || [])
      }
      setLoading(false)
    } catch (err) {
      console.error("Error fetching users:", err)
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    
    try {
      const res = await fetch("http://localhost:5000/api/admin/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        alert("User created successfully!")
        setShowModal(false)
        setFormData({ name: "", email: "", role: "voter", password: "" })
        fetchUsers()
      } else {
        const data = await res.json()
        alert(data.message || "Failed to create user")
      }
    } catch (err) {
      alert("Error creating user")
    }
  }

  const handleUpdateUser = async (e) => {
    e.preventDefault()
    
    try {
      const updateData = { ...formData }
      if (!updateData.password) {
        delete updateData.password
      }
      delete updateData.email // Can't change email

      const res = await fetch(`http://localhost:5000/api/admin/users/${editingUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(updateData)
      })

      if (res.ok) {
        alert("User updated successfully!")
        setShowModal(false)
        setEditingUser(null)
        setFormData({ name: "", email: "", role: "voter", password: "" })
        fetchUsers()
      } else {
        const data = await res.json()
        alert(data.message || "Failed to update user")
      }
    } catch (err) {
      alert("Error updating user")
    }
  }

  const handleDeleteUser = async (userId, userRole) => {
    // Prevent deleting admin users
    if (userRole === "admin") {
      alert("Admin users cannot be deleted through user management for security reasons.")
      return
    }
    
    if (!confirm("Are you sure you want to delete this user?")) return

    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: "DELETE"
      })

      if (res.ok) {
        alert("User deleted successfully!")
        fetchUsers()
      } else {
        alert("Failed to delete user")
      }
    } catch (err) {
      alert("Error deleting user")
    }
  }

  const openCreateModal = () => {
    setEditingUser(null)
    setFormData({ name: "", email: "", role: "voter", password: "" })
    setShowModal(true)
  }

  const openEditModal = (user) => {
    // Prevent editing admin users
    if (user.role === "admin") {
      alert("Admin users cannot be edited through user management for security reasons.")
      return
    }
    
    setEditingUser(user)
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      password: ""
    })
    setShowModal(true)
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "admin": return "bg-purple-100 text-purple-700"
      case "organizer": return "bg-blue-100 text-blue-700"
      case "candidate": return "bg-orange-100 text-orange-700"
      case "voter": return "bg-green-100 text-green-700"
      default: return "bg-gray-100 text-gray-700"
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <AdminSidebar />
      
      <div className="pl-64 min-h-screen bg-[#F8FAFC] py-12">
        <div className="max-w-6xl mx-auto px-16">
          <header className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-black text-[#14213D] mb-2">User Registry</h1>
              <p className="text-gray-500 font-medium">Manage cross-organizational access and privileges.</p>
            </div>
            <button
              onClick={openCreateModal}
              className="px-8 py-4 rounded-2xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95 flex items-center gap-2"
            >
              <Plus size={20} />
              Create New User
            </button>
          </header>

          {/* Users Table */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden p-0">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Identity</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Organization</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Role</th>
                  <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center font-bold text-[#2E5EAA]">
                          {user.name[0]}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#14213D]">{user.name}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-600">
                      {user.organization_id || 'System'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRoleBadgeColor(user.role)}`}>
                        {user.role.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(user)}
                          className="text-[#2E5EAA] hover:text-[#14213D] font-bold text-sm transition-colors"
                          disabled={user.role === "admin"}
                          style={{ opacity: user.role === "admin" ? 0.5 : 1, cursor: user.role === "admin" ? "not-allowed" : "pointer" }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id, user.role)}
                          className="text-red-500 hover:text-red-700 font-bold text-sm transition-colors"
                          disabled={user.role === "admin"}
                          style={{ opacity: user.role === "admin" ? 0.5 : 1, cursor: user.role === "admin" ? "not-allowed" : "pointer" }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-[#14213D]">
                {editingUser ? "Edit User" : "Create New User"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA]"
                  disabled={editingUser}
                  required={!editingUser}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Role
                </label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA]"
                  required
                >
                  <option value="voter">Voter</option>
                  <option value="candidate">Candidate</option>
                  <option value="organizer">Organizer</option>
                </select>
                <p className="text-xs text-gray-500 mt-2 font-medium">
                  Note: Admin role is protected and cannot be assigned through user management
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">
                  Password {editingUser && "(leave blank to keep current)"}
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA]"
                  required={!editingUser}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl font-bold border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95"
                >
                  {editingUser ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
