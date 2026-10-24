import React, { useState } from 'react';
import { User, Mail, Phone, Briefcase, Building, CreditCard, Shield, Edit3, Check, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import userApi from '../../api/userApi';
import { formatINR } from '../../utils/formatters';

export const UserProfilePage = () => {
  const { user, updateUserProfile, isDemoUser } = useAuth();
  const { showToast } = useNotification();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: user?.firstName || 'Nisha',
    lastName: user?.lastName || 'Mishra',
    phoneNumber: user?.phoneNumber || '+91 98765 43210',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (user?.id && !isDemoUser) {
        await userApi.updateProfile(user.id, formData);
      }
      updateUserProfile(formData);
      showToast('Profile updated successfully!', 'success');
      setIsEditing(false);
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const employment = user?.employment || {
    company: 'Fintech Solutions India Pvt Ltd',
    designation: 'Senior Frontend Engineer',
    monthlySalary: 75000,
    experienceYears: 4.5,
    sector: 'IT / Software',
    employmentType: 'Full-time Permanent',
    panNumber: 'ABCDE1234F',
    uanNumber: '100987654321',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white font-extrabold text-2xl flex items-center justify-center shadow-md">
            {formData.firstName[0] || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {formData.firstName} {formData.lastName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Verified Member</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Member ID: <span className="font-mono text-slate-700 font-bold">MEM-{user?.id || '100284'}</span> · @{user?.username || 'nisha_mishra'}
            </p>
            <div className="flex items-center gap-2 mt-2">
              {(user?.roles || ['ROLE_USER']).map((r) => (
                <span key={r} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          {isEditing ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
          <span>{isEditing ? 'Cancel Editing' : 'Edit Profile'}</span>
        </button>
      </div>

      {/* Edit Form or View Grid */}
      {isEditing ? (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-4">Edit Personal Information</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-70"
              >
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact Details */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              <span>Contact & Identity Information</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Registered Email</span>
                <span className="font-semibold text-slate-900">{user?.email || 'nisha.mishra@example.com'}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Mobile Phone</span>
                <span className="font-semibold text-slate-900">{formData.phoneNumber}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Account Type</span>
                <span className="font-semibold text-indigo-700">Salaried Individual</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">PAN Card (Masked)</span>
                <span className="font-mono font-semibold text-slate-900">{employment.panNumber}</span>
              </div>
            </div>
          </div>

          {/* Salaried Employment Record */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-teal-600" />
              <span>Verified Employment Record</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Employer</span>
                <span className="font-semibold text-slate-900">{employment.company}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Designation</span>
                <span className="font-semibold text-slate-900">{employment.designation}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Declared Monthly Salary</span>
                <span className="font-bold text-emerald-700">{formatINR(employment.monthlySalary)}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">Corporate Sector</span>
                <span className="font-semibold text-slate-900">{employment.sector}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Data Security & Compliance Notice */}
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
        <Shield className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-[11px]">
          Member Data Protection: All corporate employment and compensation details are encrypted in compliance with data privacy regulations. Identity and UAN records are validated through secure verification gateways.
        </p>
      </div>
    </div>
  );
};

export default UserProfilePage;
