import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import OrganizerSidebar from "../components/OrganizerSidebar"
import Modal from "../components/Modal"
import { FileText, Plus, Trash2, Eye } from "lucide-react"

export default function Templates() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Modal states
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

    fetchTemplates(email)
  }, [navigate])

  const fetchTemplates = async (email) => {
    try {
      const res = await fetch(`http://localhost:5000/api/templates/my-templates?email=${email}`)
      const data = await res.json()
      
      if (res.ok) {
        setTemplates(data.templates || [])
      }
      
      setLoading(false)
    } catch (err) {
      console.error("Error fetching templates:", err)
      setLoading(false)
    }
  }

  const handleUseTemplate = async (templateId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/templates/use/${templateId}`, {
        method: "POST"
      })
      const data = await res.json()

      if (res.ok) {
        // Store template data in localStorage and navigate to create election
        localStorage.setItem("templateData", JSON.stringify(data.template_data))
        navigate("/create-election")
      } else {
        showModal("danger", "Error", data.message || "Failed to use template")
      }
    } catch (err) {
      console.error("Error using template:", err)
      showModal("danger", "Error", "Error using template")
    }
  }

  const handleDeleteTemplate = async (templateId, templateName) => {
    showModal(
      "danger",
      "Delete Template",
      `Are you sure you want to delete the template "${templateName}"? This action cannot be undone.`,
      async () => {
        try {
          const res = await fetch(`http://localhost:5000/api/templates/delete/${templateId}`, {
            method: "DELETE"
          })

          if (res.ok) {
            showModal("success", "Success", "Template deleted successfully!")
            fetchTemplates(user.email)
          } else {
            showModal("danger", "Error", "Failed to delete template")
          }
        } catch (err) {
          console.error("Error deleting template:", err)
          showModal("danger", "Error", "Error deleting template")
        }
      }
    )
  }

  if (loading) {
    return (
      <>
        <OrganizerSidebar />
        <div className="pl-72 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading templates...</p>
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
              <h1 className="text-4xl font-black text-[#14213D] mb-2">Election Templates</h1>
              <p className="text-gray-500 font-medium">Reusable election configurations for quick setup.</p>
            </div>
            
            <button
              onClick={() => navigate("/create-election")}
              className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95 flex items-center gap-2"
            >
              <Plus size={20} />
              Create Template
            </button>
          </header>

          {templates.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
              <FileText size={64} className="mx-auto mb-6 text-gray-300" />
              <p className="text-xl font-bold text-gray-600 mb-6">No templates yet</p>
              <button
                onClick={() => navigate("/create-election")}
                className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
              >
                Create Your First Template
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {templates.map((template) => (
                <div
                  key={template._id}
                  className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                      <FileText className="text-[#2E5EAA]" size={24} />
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-600">
                      TEMPLATE
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-[#14213D] mb-3">{template.name}</h3>
                  <p className="text-sm text-gray-500 mb-6 line-clamp-2">{template.description || "No description"}</p>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUseTemplate(template._id)}
                      className="flex-1 py-2 px-4 rounded-xl font-bold text-sm text-white bg-[#2E5EAA] hover:bg-[#14213D] transition-all"
                    >
                      Use Template
                    </button>
                    <button
                      onClick={() => handleDeleteTemplate(template._id, template.name)}
                      className="w-12 h-12 p-0 text-gray-400 hover:text-red-500 transition-colors flex items-center justify-center rounded-xl hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
