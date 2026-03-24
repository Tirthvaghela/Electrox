import { useState, useEffect } from "react"
import Navbar from "../assets/components/Navbar"
import Modal from "../components/Modal"
import { Fingerprint, Settings, UserCheck, Users, Mail, Phone, Send, ArrowRight, Lock, Database, Activity, FileText, Globe, Cpu, Zap, CheckCircle2 } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function Home() {
    const navigate = useNavigate()
    const [contactForm, setContactForm] = useState({
        name: "",
        email: "",
        organization: "",
        message: ""
    })
    const [loading, setLoading] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [stats, setStats] = useState({
        elections: 0,
        votes: 0,
        organizations: 0,
        uptime: '99.9%'
    })
    const [modal, setModal] = useState({
        isOpen: false,
        type: "info",
        title: "",
        message: ""
    })

    useEffect(() => {
        document.title = "Electrox - Secure Digital Voting Platform"
        fetchStats()
    }, [])

    const fetchStats = async () => {
        try {
            // Fetch admin stats
            const statsRes = await fetch("http://localhost:5000/api/admin/stats")
            const statsData = await statsRes.json()
            
            // Fetch organizations
            const orgsRes = await fetch("http://localhost:5000/api/organization/all")
            const orgsData = await orgsRes.json()
            
            setStats({
                elections: statsData.total_elections || 0,
                votes: statsData.total_votes || 0,
                organizations: orgsData.organizations?.length || 0,
                uptime: '99.9%'
            })
        } catch (err) {
            console.error("Error fetching stats:", err)
            // Keep default values if fetch fails
        }
    }

    const showModal = (type, title, message) => {
        setModal({ isOpen: true, type, title, message })
    }

    const closeModal = () => {
        setModal({ ...modal, isOpen: false })
    }

    const handleContactSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            const res = await fetch("http://localhost:5000/api/contact/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(contactForm)
            })

            const data = await res.json()

            if (res.ok) {
                setIsSubmitted(true)
                setContactForm({ name: "", email: "", organization: "", message: "" })
            } else {
                showModal("danger", "Error", data.message || "Failed to send message")
            }
        } catch (err) {
            showModal("danger", "Error", "Server error. Please try again later.")
        } finally {
            setLoading(false)
        }
    }

    const formatNumber = (num) => {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M+'
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K+'
        }
        return num + '+'
    }

    const statsDisplay = [
        { label: 'ELECTIONS HOSTED', val: formatNumber(stats.elections) },
        { label: 'SECURE VOTES', val: formatNumber(stats.votes) },
        { label: 'ACTIVE INSTITUTIONS', val: formatNumber(stats.organizations) },
        { label: 'UPTIME', val: stats.uptime }
    ]

    return (
        <>
            <Navbar />

            {/* Background Decorators */}
            <div className="fixed top-0 left-0 -z-50 pointer-events-none opacity-40">
                <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-blue-100 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-orange-100 rounded-full blur-[120px]" />
            </div>

            <main className="pt-20">
                {/* ================= HERO SECTION ================= */}
                <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center min-h-[85vh] py-12">
                    <div className="space-y-8 animate-in fade-in slide-in-from-left duration-1000">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-[#2E5EAA] text-sm font-bold border border-blue-100 shadow-sm">
                            <Fingerprint size={16} /> EAL-5 Verified Voting Protocol
                        </div>

                        <h1 className="text-6xl md:text-8xl font-black text-[#14213D] leading-[0.95] tracking-tight">
                            Trust the <br/>
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2E5EAA] to-[#06D6A0]">
                                Process
                            </span>, <br/>
                            See the Result.
                        </h1>

                        <p className="text-xl text-gray-600 max-w-lg leading-relaxed">
                            Electrox provides a cryptographic, multi-tenant infrastructure for institutions that demand absolute integrity in their democratic processes.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <button
                                onClick={() => navigate("/login")}
                                className="h-16 px-10 rounded-2xl font-bold text-lg text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 group"
                            >
                                Deploy Election <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            <button
                                onClick={() => document.getElementById('roles').scrollIntoView({ behavior: 'smooth' })}
                                className="h-16 px-10 rounded-2xl font-bold text-lg border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
                            >
                                Platform Overview
                            </button>
                        </div>
                    </div>

                    <div className="relative animate-in fade-in slide-in-from-right duration-1000">
                        <div className="absolute inset-0 bg-blue-500/10 blur-[120px] rounded-full -z-10" />
                        <div className="bg-white p-6 rounded-[3rem] relative z-10 border border-gray-100 shadow-2xl">
                            <div className="absolute -top-6 -right-6 w-24 h-24 bg-[#FCA311] rounded-3xl flex items-center justify-center text-white shadow-xl rotate-12 transition-transform hover:rotate-0">
                                <Zap size={40} fill="currentColor" />
                            </div>
                            <img 
                                src="https://i.ibb.co/cf0F62f/Untitled.gif" 
                                className="w-full rounded-[2.5rem] object-cover" 
                                alt="Voting Animation" 
                            />
                        </div>
                    </div>
                </section>

                {/* ================= TRUST STATS ================= */}
                <section className="bg-gray-50 border-y border-gray-100 py-16">
                    <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
                        {statsDisplay.map((s, i) => (
                            <div key={i} className="text-center">
                                <p className="text-4xl font-black text-[#14213D] mb-1">{s.val}</p>
                                <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{s.label}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ================= ROLE ARCHITECTURE ================= */}
                <section id="roles" className="max-w-7xl mx-auto px-6 py-32">
                    <div className="text-center max-w-2xl mx-auto mb-20">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-[#2E5EAA] text-xs font-bold border border-blue-100 mb-4">
                            ARCHITECTURE
                        </div>
                        <h2 className="text-4xl font-black text-[#14213D] mb-6">Designed for Every Stakeholder</h2>
                        <p className="text-gray-600 text-lg">A unified, role-based ecosystem that ensures security and transparency at every interaction point.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {[
                            { icon: Fingerprint, title: 'Admin', desc: 'System-wide monitoring, verification, and audit oversight.', color: 'bg-indigo-50 text-indigo-600' },
                            { icon: Settings, title: 'Organizer', desc: 'Election setup, candidate vetting, and participation tracking.', color: 'bg-blue-50 text-blue-600' },
                            { icon: UserCheck, title: 'Candidate', desc: 'Nominee dashboard, live results, and voter outreach.', color: 'bg-orange-50 text-orange-600' },
                            { icon: Users, title: 'Voter', desc: 'Secure, anonymous voting booths with instant receipt.', color: 'bg-emerald-50 text-emerald-600' }
                        ].map((r, i) => (
                            <div key={i} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 cursor-default group">
                                <div className={`w-14 h-14 rounded-2xl ${r.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                    <r.icon size={28} />
                                </div>
                                <h3 className="text-xl font-bold text-[#14213D] mb-3">{r.title}</h3>
                                <p className="text-gray-500 text-sm leading-relaxed">{r.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ================= DEEP FEATURES ================= */}
                <section className="bg-[#14213D] py-32 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-1/3 h-full bg-[#2E5EAA]/10 skew-x-12 translate-x-20" />
                    
                    <div className="max-w-7xl mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FCA311] text-white text-xs font-bold mb-6">
                                DEEP TECH
                            </div>
                            <h2 className="text-5xl font-black mb-10 leading-tight text-white">
                                Immutable Ledger <br/> & High Availability.
                            </h2>
                            
                            <div className="space-y-8">
                                {[
                                    { icon: Lock, title: 'End-to-End Encryption', desc: 'Votes are encrypted at the moment of submission and decrypted only for final tallying.' },
                                    { icon: Globe, title: 'Multi-Tenant Isolation', desc: 'Dedicated data structures for every organization, ensuring zero data leakage.' },
                                    { icon: Cpu, title: 'Automated Protocols', desc: 'Self-executing start and end times managed by high-precision server clusters.' }
                                ].map((f, i) => (
                                    <div key={i} className="flex gap-6">
                                        <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0 text-[#FCA311]">
                                            <f.icon size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold mb-2">{f.title}</h4>
                                            <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-6 pt-12">
                                <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
                                    <Database size={32} className="mb-4 text-[#06D6A0]" />
                                    <h5 className="font-bold mb-2 text-white">Persistent Integrity</h5>
                                    <p className="text-xs text-gray-500">MongoDB Atlas powered data synchronization with zero latency.</p>
                                </div>
                                <div className="bg-[#2E5EAA] p-8 rounded-[2.5rem] shadow-xl">
                                    <Activity size={32} className="mb-4 text-white" />
                                    <h5 className="font-bold mb-2 text-white">Live Analytics</h5>
                                    <p className="text-xs text-blue-100">Organizer dashboard featuring real-time turnout visualization.</p>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className="bg-[#FCA311] p-8 rounded-[2.5rem] shadow-xl">
                                    <FileText size={32} className="mb-4 text-[#14213D]" />
                                    <h5 className="font-bold mb-2 text-[#14213D]">Audit Ready</h5>
                                    <p className="text-xs text-[#14213D]/60">Every action is recorded in a cryptographically signed audit log.</p>
                                </div>
                                <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
                                    <Fingerprint size={32} className="mb-4 text-blue-400" />
                                    <h5 className="font-bold mb-2 text-white">Identity Verified</h5>
                                    <p className="text-xs text-gray-500">Secure email-based credentialing system for all voters.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ================= CONTACT SECTION ================= */}
                <section className="max-w-7xl mx-auto px-6 py-32">
                    <div className="bg-white border border-gray-200 rounded-[3rem] shadow-2xl overflow-hidden">
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            <div className="p-12 lg:p-20 bg-gray-50 flex flex-col justify-center">
                                <h2 className="text-4xl font-black text-[#14213D] mb-6">Institutional Inquiries</h2>
                                <p className="text-gray-600 mb-10 text-lg leading-relaxed">
                                    Ready to modernize your organization's voting process? Our deployment team provides end-to-end implementation support.
                                </p>
                                
                                <div className="space-y-8">
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 rounded-2xl bg-[#2E5EAA] text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                                            <Mail size={24} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Protocol Support</p>
                                            <p className="text-lg font-bold text-[#14213D]">prodigyauth.system@gmail.com</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 rounded-2xl bg-[#06D6A0] text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                            <Phone size={24} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Priority Hotline</p>
                                            <p className="text-lg font-bold text-[#14213D]">+91 987 654 3210</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-12 lg:p-20">
                                {isSubmitted ? (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6 py-20 animate-in zoom-in">
                                        <div className="w-24 h-24 bg-emerald-50 text-[#06D6A0] rounded-full flex items-center justify-center">
                                            <CheckCircle2 size={48} />
                                        </div>
                                        <h3 className="text-3xl font-black text-[#14213D]">Dispatch Successful</h3>
                                        <p className="text-gray-500">Your inquiry has been logged. An institutional representative will respond within 24 hours.</p>
                                        <button
                                            onClick={() => setIsSubmitted(false)}
                                            className="h-12 px-8 rounded-2xl font-bold border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 active:scale-95"
                                        >
                                            Send another inquiry
                                        </button>
                                    </div>
                                ) : (
                                    <form className="space-y-6" onSubmit={handleContactSubmit}>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Legal Name</label>
                                                <input 
                                                    required 
                                                    value={contactForm.name}
                                                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                                                    className="w-full bg-gray-50 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-[#2E5EAA]" 
                                                    placeholder="John Doe" 
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Institutional Email</label>
                                                <input 
                                                    required 
                                                    type="email" 
                                                    value={contactForm.email}
                                                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                                                    className="w-full bg-gray-50 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-[#2E5EAA]" 
                                                    placeholder="john@university.edu" 
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Organization / Entity</label>
                                            <input 
                                                required 
                                                value={contactForm.organization}
                                                onChange={(e) => setContactForm({ ...contactForm, organization: e.target.value })}
                                                className="w-full bg-gray-50 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-[#2E5EAA]" 
                                                placeholder="Ex: Student Council Dept A" 
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Message Details</label>
                                            <textarea 
                                                required 
                                                rows="5" 
                                                value={contactForm.message}
                                                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                                                className="w-full bg-gray-50 border-none rounded-xl p-4 text-sm focus:ring-2 focus:ring-[#2E5EAA] resize-none" 
                                                placeholder="How can we assist your governance protocol?" 
                                            />
                                        </div>
                                        <button 
                                            type="submit" 
                                            disabled={loading}
                                            className="w-full py-5 text-lg rounded-2xl font-bold text-white bg-gradient-to-r from-[#2E5EAA] to-[#14213D] hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {loading ? "Sending..." : (
                                                <>
                                                    Initialize Contact Request <Send size={20}/>
                                                </>
                                            )}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* ================= FOOTER ================= */}
                <footer className="pt-12 pb-24 border-t border-gray-100 text-center space-y-8">
                    <div className="flex items-center justify-center gap-3">
                        <Fingerprint className="text-[#14213D]" size={40} />
                        <span className="text-3xl font-black tracking-tighter text-[#14213D]">ELECTROX</span>
                    </div>
                    <div className="flex justify-center gap-10 text-sm font-black text-gray-400 uppercase tracking-widest">
                        <a href="#" className="hover:text-[#2E5EAA] transition-colors">Privacy Ledger</a>
                        <a href="#" className="hover:text-[#2E5EAA] transition-colors">Compliance</a>
                        <a href="#" className="hover:text-[#2E5EAA] transition-colors">Security Whitepaper</a>
                    </div>
                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-[0.3em]">
                        © 2026 Electrox Platform. All Rights Reserved. | Secure Digital Sovereignty.
                    </p>
                </footer>
            </main>

            <Modal
                isOpen={modal.isOpen}
                onClose={closeModal}
                type={modal.type}
                title={modal.title}
                message={modal.message}
            />
        </>
    )
}
