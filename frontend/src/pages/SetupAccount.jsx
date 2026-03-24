import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../assets/components/Navbar';
import { Building2, User, Mail, Lock, CheckCircle, AlertCircle } from 'lucide-react';

function SetupAccount() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(true);
  const [invitation, setInvitation] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (!token) {
      setError('Invalid invitation link');
      setVerifying(false);
      setLoading(false);
      return;
    }

    verifyInvitation();
  }, [token]);

  const verifyInvitation = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/organization/invitation/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      const data = await response.json();

      if (response.ok && data.valid) {
        setInvitation(data.invitation);
        setFormData({ ...formData, name: data.invitation.organizer_name });
        setError('');
      } else {
        setError(data.message || 'Invalid or expired invitation');
      }
    } catch (err) {
      console.error('Error verifying invitation:', err);
      setError('Failed to verify invitation');
    } finally {
      setVerifying(false);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const response = await fetch('http://localhost:5000/api/auth/setup-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          name: formData.name,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Account created successfully! You can now login.');
        navigate('/login');
      } else {
        setError(data.message || 'Failed to create account');
      }
    } catch (err) {
      console.error('Error setting up account:', err);
      setError('Failed to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#2E5EAA] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Verifying invitation...</p>
        </div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black text-[#14213D] mb-2">Invalid Invitation</h2>
          <p className="text-gray-600 mb-6 font-medium">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-3 bg-[#14213D] text-white rounded-xl hover:bg-[#2E5EAA] transition-all duration-300 font-bold"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 flex items-center justify-center p-4 pt-24">
      <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-[#2E5EAA] p-4 rounded-2xl">
              <Building2 className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-[#14213D] mb-2">Setup Your Account</h1>
          <p className="text-gray-600 font-medium">Complete your organizer account setup</p>
        </div>

        {/* Organization Info */}
        {invitation && (
          <div className="bg-blue-50 border-l-4 border-[#2E5EAA] p-5 mb-6 rounded-xl">
            <p className="text-sm text-gray-700 mb-2 font-medium">
              <strong className="font-black">Organization:</strong> {invitation.organization?.name}
            </p>
            <p className="text-sm text-gray-700 mb-2 font-medium">
              <strong className="font-black">Type:</strong> {invitation.organization?.type}
            </p>
            <p className="text-sm text-gray-700 font-medium">
              <strong className="font-black">Email:</strong> {invitation.email}
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-xl flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Setup Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
              <Mail className="w-4 h-4 inline mr-1" />
              Email (Read-only)
            </label>
            <input
              type="email"
              disabled
              value={invitation?.email || ''}
              className="w-full px-4 py-3 bg-gray-100 border-none rounded-xl text-gray-600 text-sm font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
              <Lock className="w-4 h-4 inline mr-1" />
              Password *
            </label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
              placeholder="Choose a strong password"
              minLength={6}
            />
            <p className="text-xs text-gray-500 mt-2 font-medium">Minimum 6 characters</p>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
              <Lock className="w-4 h-4 inline mr-1" />
              Confirm Password *
            </label>
            <input
              type="password"
              required
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-[#2E5EAA] font-medium"
              placeholder="Re-enter your password"
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#14213D] text-white py-4 rounded-xl hover:bg-[#2E5EAA] transition-all duration-300 font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Creating Account...
              </>
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Complete Setup
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 font-medium">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-[#2E5EAA] hover:text-[#14213D] font-bold transition-colors"
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}

export default SetupAccount;
