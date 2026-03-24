import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { Building2, Plus, Users, Vote, TrendingUp, Mail, Clock, CheckCircle, XCircle, Trash2, X } from 'lucide-react';

function OrganizationManagement() {
  const navigate = useNavigate();
  const [organizations, setOrganizations] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false); // Add submitting state
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'company',
    organizer_name: '',
    organizer_email: '',
    created_by: localStorage.getItem('userEmail') || 'admin@electrox.com'
  });

  useEffect(() => {
    fetchOrganizations();
    fetchPendingInvitations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/organization/all');
      const data = await response.json();
      setOrganizations(data.organizations || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      setLoading(false);
    }
  };

  const fetchPendingInvitations = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/organization/invitation/pending');
      const data = await response.json();
      setPendingInvitations(data.invitations || []);
    } catch (error) {
      console.error('Error fetching invitations:', error);
    }
  };

  const handleCreateOrganization = async (e) => {
    e.preventDefault();
    
    // Prevent double submission
    if (submitting) return;
    
    setSubmitting(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/organization/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        alert('Organization created and invitation sent!');
        setShowCreateModal(false);
        setFormData({
          name: '',
          type: 'company',
          organizer_name: '',
          organizer_email: '',
          created_by: localStorage.getItem('userEmail') || 'admin@electrox.com'
        });
        fetchOrganizations();
        fetchPendingInvitations();
      } else {
        alert(data.message || 'Failed to create organization');
      }
    } catch (error) {
      console.error('Error creating organization:', error);
      alert('Error creating organization');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteOrganization = async (orgId, orgName) => {
    if (!confirm(`Are you sure you want to delete ${orgName}? This will affect all users and elections in this organization.`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/organization/${orgId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        alert('Organization deleted successfully');
        fetchOrganizations();
      } else {
        const data = await response.json();
        alert(data.message || 'Failed to delete organization');
      }
    } catch (error) {
      console.error('Error deleting organization:', error);
      alert('Error deleting organization');
    }
  };

  if (loading) {
    return (
      <>
        <AdminSidebar />
        <div className="pl-64 min-h-screen bg-[#F8FAFC] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading organizations...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AdminSidebar />
      
      <div className="pl-64 min-h-screen bg-[#F8FAFC] py-12">
        <div className="max-w-6xl mx-auto px-16">
          <header className="flex justify-between items-end mb-12">
            <div>
              <h1 className="text-4xl font-black text-[#14213D] mb-2">Institutional Hub</h1>
              <p className="text-gray-500 font-medium">Monitoring independent multi-tenant silos.</p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-8 py-4 rounded-2xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95 flex items-center gap-2"
            >
              <Building2 size={20} />
              Register Organization
            </button>
          </header>

        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-[#FCA311] p-8 mb-12 rounded-2xl shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-[#FCA311] rounded-xl flex items-center justify-center">
                <Mail className="text-white" size={24} />
              </div>
              <h2 className="text-xl font-black text-[#14213D]">Pending Invitations ({pendingInvitations.length})</h2>
            </div>
            <div className="space-y-3">
              {pendingInvitations.map((inv) => (
                <div key={inv._id} className="bg-white p-5 rounded-xl flex justify-between items-center shadow-sm">
                  <div>
                    <p className="font-bold text-[#14213D]">{inv.organizer_name}</p>
                    <p className="text-sm text-gray-600 font-medium">{inv.email}</p>
                    <p className="text-xs text-gray-500 mt-1">Organization: {inv.organization?.name}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                    <Clock size={16} />
                    Expires: {new Date(inv.expires_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Organizations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {organizations.map((org) => (
            <div key={org._id} className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 p-8 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-black text-[#14213D] mb-2">{org.name}</h3>
                  <span className="inline-block px-3 py-1 bg-blue-50 text-[#2E5EAA] text-xs rounded-full font-bold uppercase tracking-widest">
                    {org.type}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteOrganization(org._id, org.name)}
                  className="text-red-500 hover:text-red-700 transition-colors p-2 hover:bg-red-50 rounded-xl"
                  title="Delete Organization"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Users</p>
                  <p className="text-xl font-black text-[#2E5EAA]">{org.stats?.users || 0}</p>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Elections</p>
                  <p className="text-xl font-black text-[#2E5EAA]">{org.stats?.elections || 0}</p>
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <button 
                  onClick={() => navigate(`/organization-analytics?id=${org._id}&name=${encodeURIComponent(org.name)}`)}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-sm border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all"
                >
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>

        {organizations.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <Building2 className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg font-medium">No organizations yet. Create your first one!</p>
          </div>
        )}
        </div>
      </div>

      {/* Create Organization Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-[#14213D] flex items-center gap-3">
                <div className="w-10 h-10 bg-[#2E5EAA] rounded-xl flex items-center justify-center">
                  <Building2 size={20} className="text-white" />
                </div>
                Create Organization
              </h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-xl"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateOrganization} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Organization Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
                  placeholder="e.g., Acme Corporation"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Organization Type *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
                >
                  <option value="company">Company</option>
                  <option value="school">School</option>
                  <option value="college">College</option>
                  <option value="hospital">Hospital</option>
                  <option value="government">Government</option>
                  <option value="ngo">NGO</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Organizer Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.organizer_name}
                  onChange={(e) => setFormData({ ...formData, organizer_name: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
                  placeholder="e.g., John Smith"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                  Organizer Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.organizer_email}
                  onChange={(e) => setFormData({ ...formData, organizer_email: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
                  placeholder="organizer@company.com"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                <p className="text-xs text-[#2E5EAA] font-bold flex items-center gap-2">
                  <Mail size={16} />
                  An invitation email will be sent to the organizer with a setup link.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl font-bold border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-[#14213D] hover:bg-[#2E5EAA] transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating...
                    </>
                  ) : (
                    'Create & Send Invitation'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default OrganizationManagement;
