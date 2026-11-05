import React, { useState, useEffect } from 'react';
import {
  Layers,
  PlusCircle,
  Edit3,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  AlertCircle,
  ShieldCheck,
  Calendar,
  X,
  RefreshCw,
  Info,
} from 'lucide-react';
import policyApi from '../../api/policyApi';
import { useNotification } from '../../context/NotificationContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const AdminManagePoliciesPage = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form State
  const initialForm = {
    name: '',
    description: '',
    monthlyPremium: '',
    monthlyIncomeBenefit: '',
    coverageDurationMonths: 3,
    eligibilityCriteria: '',
    policyStatus: 'ACTIVE',
  };
  const [formData, setFormData] = useState(initialForm);

  const { showToast } = useNotification();

  const fetchPolicies = async () => {
    setLoading(true);
    try {
      const data = await policyApi.getAllPoliciesAdmin();
      setPolicies(data);
    } catch (err) {
      console.error('Failed to load admin policies', err);
      showToast('Could not load policies from backend service.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleOpenCreate = () => {
    setFormData(initialForm);
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleOpenEdit = (policy) => {
    setSelectedPolicy(policy);
    setFormData({
      name: policy.name || '',
      description: policy.description || '',
      monthlyPremium: policy.monthlyPremium || '',
      monthlyIncomeBenefit: policy.monthlyIncomeBenefit || '',
      coverageDurationMonths: policy.coverageDurationMonths || 3,
      eligibilityCriteria: policy.eligibilityCriteria || '',
      policyStatus: policy.policyStatus || 'ACTIVE',
    });
    setFormError('');
    setIsEditModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim() || !formData.description.trim() || !formData.eligibilityCriteria.trim()) {
      setFormError('Please fill in all required text fields.');
      return;
    }
    if (Number(formData.monthlyPremium) <= 0 || Number(formData.monthlyIncomeBenefit) <= 0) {
      setFormError('Premium and benefit amounts must be positive.');
      return;
    }

    setIsSubmitting(true);
    try {
      await policyApi.createPolicyAdmin(formData);
      showToast(`Insurance Policy "${formData.name}" created successfully!`, 'success');
      setIsCreateModalOpen(false);
      fetchPolicies();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to create policy.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPolicy) return;
    setFormError('');

    setIsSubmitting(true);
    try {
      await policyApi.updatePolicyAdmin(selectedPolicy.id, formData);
      showToast(`Policy #${selectedPolicy.id} updated successfully!`, 'success');
      setIsEditModalOpen(false);
      fetchPolicies();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update policy.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (policy) => {
    const isActivating = policy.policyStatus !== 'ACTIVE';
    try {
      if (isActivating) {
        await policyApi.activatePolicyAdmin(policy.id);
        showToast(`Policy #${policy.id} has been Activated and is now visible to users.`, 'success');
      } else {
        await policyApi.deactivatePolicyAdmin(policy.id);
        showToast(`Policy #${policy.id} has been Deactivated (hidden from subscriptions).`, 'info');
      }
      fetchPolicies();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Status change failed.';
      showToast(msg, 'error');
    }
  };

  const filteredPolicies = policies.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(p.id).includes(searchQuery);

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'ACTIVE' && p.policyStatus === 'ACTIVE') ||
      (statusFilter === 'INACTIVE' && p.policyStatus === 'INACTIVE');

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header with Title and Create Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Layers className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Manage Insurance Policies
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            Define coverage terms, premiums, monthly benefits, and control active/inactive subscription states.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchPolicies}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            title="Refresh policies"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Policy</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by policy name, keyword, or ID..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-400 font-medium">Status:</span>
          {['ALL', 'ACTIVE', 'INACTIVE'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Policies Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center">
            <LoadingSpinner label="Loading policies from microservice..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4">Policy</th>
                  <th className="py-3 px-4">Monthly Premium</th>
                  <th className="py-3 px-4">Monthly Benefit</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Eligibility Criteria</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPolicies.length > 0 ? (
                  filteredPolicies.map((p) => {
                    const isActive = p.policyStatus === 'ACTIVE';
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-4 px-4">
                          <div className="space-y-0.5">
                            <span className="font-bold text-slate-900 text-sm block">
                              {p.name}
                            </span>
                            <span className="text-[11px] text-slate-500 line-clamp-1 max-w-xs">
                              {p.description}
                            </span>
                            <span className="text-[10px] text-indigo-600 font-mono">
                              ID: #{p.id}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4 font-bold text-slate-900">
                          {formatCurrency(p.monthlyPremium)}
                          <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                        </td>
                        <td className="py-4 px-4 font-bold text-emerald-600">
                          {formatCurrency(p.monthlyIncomeBenefit)}
                          <span className="text-[10px] text-slate-400 font-normal">/mo</span>
                        </td>
                        <td className="py-4 px-4 text-slate-700 font-medium">
                          {p.coverageDurationMonths} Months
                        </td>
                        <td className="py-4 px-4 text-slate-600 max-w-xs">
                          <span className="line-clamp-2 text-[11px]">
                            {p.eligibilityCriteria}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isActive
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                            />
                            {p.policyStatus}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                              title="Edit policy details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleToggleStatus(p)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition border ${
                                isActive
                                  ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              {isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-slate-400 space-y-2">
                      <Layers className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-xs font-semibold text-slate-600">No matching policies found</p>
                      <p className="text-[11px]">Try adjusting your search query or create a new policy.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT POLICY MODAL */}
      {(isCreateModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  {isCreateModalOpen ? 'Create New Insurance Policy' : `Update Policy #${selectedPolicy?.id}`}
                </h2>
              </div>
              <button
                onClick={() => {
                  setIsCreateModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={isCreateModalOpen ? handleCreateSubmit : handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Policy Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="e.g., Tech Professional Income Shield"
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  name="description"
                  rows={2}
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Detailed coverage explanation for involuntary job loss or restructuring..."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Monthly Premium (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="monthlyPremium"
                    value={formData.monthlyPremium}
                    onChange={handleFormChange}
                    placeholder="e.g., 499.00"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Monthly Income Benefit (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    name="monthlyIncomeBenefit"
                    value={formData.monthlyIncomeBenefit}
                    onChange={handleFormChange}
                    placeholder="e.g., 25000.00"
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Coverage Duration (Months) *
                  </label>
                  <select
                    name="coverageDurationMonths"
                    value={formData.coverageDurationMonths}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  >
                    <option value={3}>3 Months</option>
                    <option value={6}>6 Months</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Initial Status *
                  </label>
                  <select
                    name="policyStatus"
                    value={formData.policyStatus}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  >
                    <option value="ACTIVE">ACTIVE (Subscribable)</option>
                    <option value="INACTIVE">INACTIVE (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Eligibility Criteria *
                </label>
                <textarea
                  name="eligibilityCriteria"
                  rows={2}
                  value={formData.eligibilityCriteria}
                  onChange={handleFormChange}
                  placeholder="e.g., Age 21-58, minimum 6 months salaried employment history."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition disabled:opacity-70"
                >
                  {isSubmitting ? 'Saving Policy...' : isCreateModalOpen ? 'Create Policy' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManagePoliciesPage;
