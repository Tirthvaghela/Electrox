import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import OrganizerSidebar from "../components/OrganizerSidebar"
import { Check, FileText, UserPlus, X, Camera, Info, ArrowLeft } from "lucide-react"

export default function CreateElection() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [templateForm, setTemplateForm] = useState({
    name: "",
    description: ""
  })

  useEffect(() => {
    document.title = "Create Election - Electrox"
  }, [])

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    start_date: "",
    end_date: "",
    result_visibility: "hidden"
  })

  const [csvFile, setCsvFile] = useState(null)
  const [csvData, setCsvData] = useState([])
  const [candidates, setCandidates] = useState([])
  const [selectedPerson, setSelectedPerson] = useState("")
  const [uploadedImage, setUploadedImage] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const [newCandidate, setNewCandidate] = useState({
    name: "",
    email: "",
    photo: "",
    description: ""
  })

  useEffect(() => {
    const templateData = localStorage.getItem("templateData")
    if (templateData) {
      try {
        const data = JSON.parse(templateData)
        
        if (data.description) {
          setFormData(prev => ({
            ...prev,
            description: data.description
          }))
        }
        
        if (data.result_visibility) {
          setFormData(prev => ({
            ...prev,
            result_visibility: data.result_visibility
          }))
        }
        
        if (data.candidates && data.candidates.length > 0) {
          setCandidates(data.candidates)
        }
        
        localStorage.removeItem("templateData")
        
        setSuccess("Template loaded! Fill in the remaining details.")
        setTimeout(() => setSuccess(""), 4000)
      } catch (err) {
        console.error("Error loading template:", err)
      }
    }
  }, [])

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleCandidateInputChange = (e) => {
    setNewCandidate({
      ...newCandidate,
      [e.target.name]: e.target.value
    })
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (file && file.name.endsWith('.csv')) {
      setCsvFile(file)
      setError("")
      
      const text = await file.text()
      const lines = text.split('\n').filter(line => line.trim())
      
      if (lines.length < 2) {
        setError("CSV file is empty or invalid")
        setCsvFile(null)
        setCsvData([])
        return
      }
      
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
      
      if (!headers.includes('name') || !headers.includes('email')) {
        setError("CSV must contain columns: name, email")
        setCsvFile(null)
        setCsvData([])
        return
      }
      
      const people = []
      for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim()) {
          const values = lines[i].split(',').map(v => v.trim())
          const nameIndex = headers.indexOf('name')
          const emailIndex = headers.indexOf('email')
          
          if (values[nameIndex] && values[emailIndex]) {
            people.push({
              name: values[nameIndex],
              email: values[emailIndex]
            })
          }
        }
      }
      
      if (people.length === 0) {
        setError("No valid participants found in CSV")
        setCsvFile(null)
        setCsvData([])
        return
      }
      
      setCsvData(people)
    } else {
      setError("Please select a valid CSV file")
      setCsvFile(null)
      setCsvData([])
    }
  }

  const handlePersonSelect = (e) => {
    const email = e.target.value
    setSelectedPerson(email)
    
    if (email) {
      const person = csvData.find(p => p.email === email)
      if (person) {
        setNewCandidate({
          name: person.name || '',
          email: person.email || '',
          photo: '',
          description: ''
        })
        setUploadedImage(null)
      }
    } else {
      setNewCandidate({
        name: "",
        email: "",
        photo: "",
        description: ""
      })
      setUploadedImage(null)
    }
  }

  const handleImageDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    const file = e.dataTransfer.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setUploadedImage(event.target.result)
        setNewCandidate({ ...newCandidate, photo: event.target.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleImageSelect = (e) => {
    const file = e.target.files[0]
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setUploadedImage(event.target.result)
        setNewCandidate({ ...newCandidate, photo: event.target.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const removeImage = () => {
    setUploadedImage(null)
    setNewCandidate({ ...newCandidate, photo: '' })
  }

  const addCandidate = () => {
    if (!newCandidate.name || !newCandidate.email) {
      setError("Candidate name and email are required")
      return
    }

    if (candidates.some(c => c.email === newCandidate.email)) {
      setError("This candidate has already been added")
      return
    }

    setCandidates([...candidates, { ...newCandidate }])
    setNewCandidate({
      name: "",
      email: "",
      photo: "",
      description: ""
    })
    setSelectedPerson("")
    setUploadedImage(null)
    setError("")
  }

  const removeCandidate = (index) => {
    setCandidates(candidates.filter((_, i) => i !== index))
  }

  const handleNext = () => {
    if (step === 1) {
      if (!formData.title || !formData.description || !formData.start_date || !formData.end_date) {
        setError("All fields are required")
        return
      }
      if (!csvFile) {
        setError("Please upload eligible voters CSV file")
        return
      }
    }

    if (step === 2) {
      if (candidates.length === 0) {
        setError("Please add at least one candidate")
        return
      }
    }

    setError("")
    setStep(step + 1)
  }

  const handleBack = () => {
    setError("")
    setStep(step - 1)
  }

  const handleCreateElection = async () => {
    setLoading(true)
    setError("")

    const organizerEmail = localStorage.getItem("email")

    try {
      const res = await fetch("http://localhost:5000/api/election/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formData,
          organizer_email: organizerEmail,
          candidates: candidates,
          voters: csvData
        })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || "Failed to create election")
        setLoading(false)
        return
      }

      setSuccess("Election created successfully! Emails sent to all participants. Redirecting...")
      setLoading(false)

      setTimeout(() => {
        navigate("/organizer-dashboard")
      }, 2000)
    } catch (err) {
      setError("Server error. Please try again.")
      setLoading(false)
    }
  }

  const handleSaveAsTemplate = async () => {
    setShowTemplateModal(true)
  }

  const handleTemplateSubmit = async () => {
    if (!templateForm.name.trim()) {
      setError("Template name is required")
      return
    }

    setLoading(true)
    setError("")

    const organizerEmail = localStorage.getItem("email")

    try {
      const res = await fetch("http://localhost:5000/api/templates/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: templateForm.name.trim(),
          description: templateForm.description.trim() || "",
          organizer_email: organizerEmail,
          template_data: {
            description: formData.description,
            result_visibility: formData.result_visibility,
            candidates: candidates
          }
        })
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.message || "Failed to save template")
        setLoading(false)
        return
      }

      setSuccess("Template saved successfully!")
      setShowTemplateModal(false)
      setTemplateForm({ name: "", description: "" })
      setLoading(false)
      
      setTimeout(() => setSuccess(""), 3000)
    } catch (err) {
      setError("Server error. Please try again.")
      setLoading(false)
    }
  }

  return (
    <>
      <OrganizerSidebar />
      
      <div className="pl-72 pt-8 pb-20 bg-[#F8FAFC] min-h-screen">
        <div className="max-w-5xl mx-auto px-8">
          <div className="mb-8">
            <button
              onClick={() => navigate("/organizer-dashboard")}
              className="flex items-center gap-2 text-gray-600 hover:text-[#2E5EAA] mb-4 font-medium transition-colors"
            >
              <ArrowLeft size={20} />
              Back to Dashboard
            </button>
            <h1 className="text-4xl font-black text-[#14213D] mb-2">Launch New Protocol</h1>
            <p className="text-gray-600 font-medium">Configure your election in three simple steps</p>
          </div>

          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 mb-8">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              <div className="flex flex-col items-center flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${
                  step >= 1 ? 'bg-gradient-to-br from-[#2E5EAA] to-[#14213D] text-white shadow-lg' : 'bg-gray-200 text-gray-500'
                }`}>
                  {step > 1 ? <Check size={24} /> : "1"}
                </div>
                <span className="text-xs mt-3 font-bold text-gray-600 uppercase tracking-widest">Details</span>
              </div>

              <div className={`h-1 flex-1 mx-4 transition-all ${step > 1 ? 'bg-gradient-to-r from-[#2E5EAA] to-[#06D6A0]' : 'bg-gray-200'}`}></div>

              <div className="flex flex-col items-center flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${
                  step >= 2 ? 'bg-gradient-to-br from-[#2E5EAA] to-[#14213D] text-white shadow-lg' : 'bg-gray-200 text-gray-500'
                }`}>
                  {step > 2 ? <Check size={24} /> : "2"}
                </div>
                <span className="text-xs mt-3 font-bold text-gray-600 uppercase tracking-widest">Candidates</span>
              </div>

              <div className={`h-1 flex-1 mx-4 transition-all ${step > 2 ? 'bg-gradient-to-r from-[#2E5EAA] to-[#06D6A0]' : 'bg-gray-200'}`}></div>

              <div className="flex flex-col items-center flex-1">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-lg transition-all ${
                  step >= 3 ? 'bg-gradient-to-br from-[#2E5EAA] to-[#14213D] text-white shadow-lg' : 'bg-gray-200 text-gray-500'
                }`}>
                  3
                </div>
                <span className="text-xs mt-3 font-bold text-gray-600 uppercase tracking-widest">Review</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-5 rounded-2xl bg-red-50 border-2 border-red-200">
              <p className="text-sm text-red-700 font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-5 rounded-2xl bg-green-50 border-2 border-green-200">
              <p className="text-sm text-green-700 font-medium">{success}</p>
            </div>
          )}

          {step === 1 && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-black text-[#14213D] mb-6">
                Election Configuration
              </h2>

              {candidates.length > 0 && !formData.title && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-5 mb-6">
                  <p className="text-sm text-green-800 flex items-center gap-3 font-medium">
                    <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                      <FileText size={20} className="text-white" />
                    </div>
                    <span>
                      <strong className="font-bold">Template loaded!</strong> Pre-filled with {candidates.length} candidate{candidates.length !== 1 ? 's' : ''} and settings. Add election name, dates, and voters list.
                    </span>
                  </p>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Election Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all"
                    placeholder="e.g., Student Council Election 2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Election Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all resize-none"
                    placeholder="Describe the election purpose and rules..."
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                      Start Date & Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      name="start_date"
                      value={formData.start_date}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                      End Date & Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="datetime-local"
                      name="end_date"
                      value={formData.end_date}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Result Visibility <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="result_visibility"
                    value={formData.result_visibility}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all"
                  >
                    <option value="hidden">Hidden - Results not visible to candidates</option>
                    <option value="live">Live - Results visible during election</option>
                    <option value="final_only">Final Only - Results visible after election closes</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-2 font-medium">
                    Control when candidates can see election results
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Upload Eligible Voters List <span className="text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center hover:border-[#2E5EAA] transition-colors">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleFileChange}
                      className="hidden"
                      id="csv-upload"
                    />
                    <label htmlFor="csv-upload" className="cursor-pointer">
                      {csvFile ? (
                        <div className="text-[#06D6A0]">
                          <div className="flex items-center justify-center gap-2 mb-3">
                            <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center">
                              <Check size={32} className="text-[#06D6A0]" />
                            </div>
                          </div>
                          <p className="font-bold text-[#14213D] text-lg">{csvFile.name}</p>
                          <p className="text-sm text-gray-600 mt-2 font-medium">
                            {csvData.length} people found • Click to change file
                          </p>
                        </div>
                      ) : (
                        <div>
                          <div className="flex items-center justify-center mb-4">
                            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
                              <FileText size={32} className="text-gray-400" />
                            </div>
                          </div>
                          <p className="font-bold text-[#14213D] text-lg mb-2">Upload a CSV file with voter emails and names</p>
                          <p className="text-sm text-gray-500 font-medium">Click to browse</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleNext}
                    className="px-8 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
                  >
                    Next: Add Candidates →
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-black text-[#14213D] mb-6">
                Add Candidates
              </h2>

              <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-2xl p-6 space-y-5 mb-8 border border-gray-100">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Select from Uploaded List
                  </label>
                  <select
                    value={selectedPerson}
                    onChange={handlePersonSelect}
                    className="w-full px-4 py-3 bg-white border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] transition-all"
                  >
                    <option value="">-- Select a person --</option>
                    {csvData.map((person, index) => (
                      <option key={index} value={person.email}>
                        {person.name} ({person.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                      Candidate Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={newCandidate.name}
                      onChange={handleCandidateInputChange}
                      className="w-full px-4 py-3 bg-white border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] transition-all"
                      placeholder="Enter candidate name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={newCandidate.email}
                      readOnly
                      className="w-full px-4 py-3 bg-gray-100 border-none rounded-xl text-sm font-medium cursor-not-allowed"
                      placeholder="Select from list above"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Candidate Photo (Optional)
                  </label>
                  
                  {!uploadedImage ? (
                    <div
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleImageDrop}
                      className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                        dragActive 
                          ? 'border-[#2E5EAA] bg-blue-50' 
                          : 'border-gray-300 hover:border-[#2E5EAA] bg-white'
                      }`}
                    >
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                        id="image-upload"
                      />
                      <label htmlFor="image-upload" className="cursor-pointer">
                        <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                          <Camera size={32} className="text-gray-400" />
                        </div>
                        <p className="text-sm text-gray-700 font-bold mb-1">
                          Drag & drop an image here, or click to browse
                        </p>
                        <p className="text-xs text-gray-500 font-medium">
                          PNG, JPG, GIF up to 5MB
                        </p>
                      </label>
                    </div>
                  ) : (
                    <div className="relative border-2 border-gray-200 rounded-2xl p-6 bg-white">
                      <img 
                        src={uploadedImage} 
                        alt="Candidate preview" 
                        className="w-32 h-32 object-cover rounded-2xl mx-auto shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-4 right-4 bg-red-500 text-white rounded-xl p-2 hover:bg-red-600 transition-colors shadow-lg"
                      >
                        <X size={18} />
                      </button>
                      <p className="text-xs text-center text-gray-600 mt-3 font-medium">
                        Click X to remove image
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                    Candidate Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={newCandidate.description}
                    onChange={handleCandidateInputChange}
                    rows="3"
                    className="w-full px-4 py-3 bg-white border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] transition-all resize-none"
                    placeholder="Brief description of the candidate"
                  />
                </div>

                <button
                  onClick={addCandidate}
                  className="w-full py-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#06D6A0] to-[#04a777] hover:shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2"
                >
                  <UserPlus size={20} />
                  Add Candidate
                </button>
              </div>

              {candidates.length > 0 && (
                <div>
                  <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">
                    Added Candidates ({candidates.length})
                  </h3>
                  <div className="space-y-3">
                    {candidates.map((candidate, index) => (
                      <div
                        key={index}
                        className="flex items-start justify-between p-5 border border-gray-200 rounded-2xl hover:bg-gray-50 transition-all hover:shadow-md"
                      >
                        <div className="flex items-start gap-4 flex-1">
                          {candidate.photo ? (
                            <img 
                              src={candidate.photo} 
                              alt={candidate.name}
                              className="w-14 h-14 rounded-xl object-cover shadow-md"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-500">
                              <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                          <div className="flex-1">
                            <p className="font-bold text-[#14213D] text-lg">{candidate.name}</p>
                            <p className="text-sm text-gray-600 font-medium">{candidate.email}</p>
                            <p className="text-xs text-gray-500 mt-2">{candidate.description}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => removeCandidate(index)}
                          className="text-gray-400 hover:text-red-500 ml-4 p-2 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <X size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-8">
                <button
                  onClick={handleBack}
                  className="px-6 py-4 rounded-xl font-bold text-gray-700 border-2 border-gray-300 hover:bg-gray-50 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95"
                >
                  Next: Review →
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-black text-[#14213D] mb-6">
                Review & Launch
              </h2>

              <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 rounded-2xl p-6 space-y-5 mb-6 border border-gray-100">
                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Election Name</p>
                  <p className="text-[#14213D] font-bold text-lg">{formData.title}</p>
                </div>

                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Description</p>
                  <p className="text-[#14213D] font-medium">{formData.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Start Date</p>
                    <p className="text-[#14213D] font-bold">
                      {new Date(formData.start_date).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">End Date</p>
                    <p className="text-[#14213D] font-bold">
                      {new Date(formData.end_date).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Result Visibility</p>
                  <p className="text-[#14213D] font-bold">
                    {formData.result_visibility === "hidden" && "Hidden - Results not visible to candidates"}
                    {formData.result_visibility === "live" && "Live - Results visible during election"}
                    {formData.result_visibility === "final_only" && "Final Only - Results visible after election closes"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Eligible Voters</p>
                  <p className="text-[#14213D] font-bold">{csvFile?.name} ({csvData.length} people)</p>
                </div>

                <div>
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Candidates</p>
                  <div className="space-y-3">
                    {candidates.map((candidate, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        {candidate.photo ? (
                          <img 
                            src={candidate.photo} 
                            alt={candidate.name}
                            className="w-12 h-12 rounded-xl object-cover shadow-md"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-gray-500">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-[#14213D]">{candidate.name}</p>
                          <p className="text-xs text-gray-600 font-medium">{candidate.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-5 mb-6">
                <p className="text-sm text-blue-800 flex items-center gap-3 font-medium">
                  <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                    <Info size={20} className="text-white" />
                  </div>
                  Once created, you can set the election status and activate it when ready.
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleBack}
                  className="px-6 py-4 rounded-xl font-bold text-gray-700 border-2 border-gray-300 hover:bg-gray-50 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={handleSaveAsTemplate}
                  disabled={loading}
                  className="px-6 py-4 rounded-xl font-bold text-[#2E5EAA] border-2 border-[#2E5EAA] hover:bg-[#2E5EAA] hover:text-white transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  <FileText size={20} />
                  Save as Template
                </button>
                <button
                  onClick={handleCreateElection}
                  disabled={loading}
                  className="flex-1 py-4 rounded-xl font-bold text-white bg-gradient-to-r from-[#06D6A0] to-[#04a777] hover:shadow-2xl hover:shadow-emerald-500/30 transition-all duration-300 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? "Creating..." : (
                    <>
                      <Check size={20} />
                      Create Election
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#2E5EAA] to-[#14213D] flex items-center justify-center">
                <FileText size={28} className="text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-[#14213D]">Save as Template</h2>
                <p className="text-sm text-gray-600 font-medium">Reuse this configuration later</p>
              </div>
            </div>

            <div className="space-y-5 mb-6">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                  Template Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={templateForm.name}
                  onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                  placeholder="e.g., Student Council Election"
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-3">
                  Description (Optional)
                </label>
                <textarea
                  value={templateForm.description}
                  onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })}
                  placeholder="What is this template for?"
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-[#2E5EAA] focus:bg-white transition-all resize-none"
                />
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl p-4">
                <p className="text-xs text-blue-800 font-medium">
                  <strong className="font-bold">What will be saved:</strong> Election description, result visibility settings, and {candidates.length} candidate{candidates.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowTemplateModal(false)
                  setTemplateForm({ name: "", description: "" })
                  setError("")
                }}
                disabled={loading}
                className="flex-1 py-3 rounded-xl font-bold text-gray-700 border-2 border-gray-300 hover:bg-gray-50 transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleTemplateSubmit}
                disabled={loading || !templateForm.name.trim()}
                className="flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? "Saving..." : (
                  <>
                    <Check size={18} />
                    Save Template
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
