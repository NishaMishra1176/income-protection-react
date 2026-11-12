import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Eye,
  X,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  FileText,
  UserCheck,
  Table as TableIcon,
  Filter,
  DollarSign,
  XCircle,
} from 'lucide-react';
import userApi from '../../api/userApi';
import policyApi from '../../api/policyApi';
import { useNotification } from '../../context/NotificationContext';
import { formatDate, formatCurrency } from '../../utils/formatters';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export const AdminManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'subscriptions'
  const [searchQuery, setSearchQuery] = useState('');
  const [subSearchQuery, setSubSearchQuery] = useState('');
  const [subStatusFilter, setSubStatusFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const { showToast } = useNotification();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersData, subsData] = await Promise.allSettled([
        userApi.getAllUsers(),
        policyApi.getAllSubscriptionsAdmin(),
      ]);

      if (usersData.status === 'fulfilled') {
        setUsers(usersData.value || []);
      }
      if (subsData.status === 'fulfilled') {
        setSubscriptions(subsData.value || []);
      }
    } catch (err) {
      console.error('Failed to load users', err);
      showToast('Could not load user data from backend service.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleStorageChange = () => {
      fetchData();
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('coverly_subscriptions_updated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('coverly_subscriptions_updated', handleStorageChange);
    };
  }, []);

  const handleOpenDetails = (user) => {
    setSelectedUser(user);
    setIsDetailModalOpen(true);
  };

  const handleDeleteUser = async (user) => {
    if (user.username === 'admin') {
      showToast('System Administrator account cannot be deleted.', 'error');
      return;
    }

    if (!window.confirm(`Are you sure you want to permanently delete user "${user.username}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await userApi.deleteUser(user.id);
      showToast(`User "${user.username}" has been removed from system.`, 'success');
      setIsDetailModalOpen(false);
      fetchData();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to delete user.';
      showToast(msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelSubscriptionAdmin = async (sub) => {
    if (!window.confirm(`Cancel subscription "${sub.subscriptionNumber || sub.id}" for user "${sub.username || 'member'}"?`)) {
      return;
    }
    try {
      await policyApi.cancelSubscription(sub.id);
      showToast(`Subscription ${sub.subscriptionNumber || sub.id} cancelled successfully.`, 'info');
      fetchData();
    } catch (err) {
      showToast(err.message || 'Failed to cancel subscription', 'error');
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const fullName = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    return (
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      fullName.includes(q) ||
      String(u.id).includes(q)
    );
  });

  const filteredSubscriptions = subscriptions.filter((sub) => {
    const q = subSearchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      sub.policyName?.toLowerCase().includes(q) ||
      sub.subscriptionNumber?.toLowerCase().includes(q) ||
      sub.username?.toLowerCase().includes(q) ||
      sub.nomineeName?.toLowerCase().includes(q) ||
      String(sub.userId).includes(q);

    const matchesStatus =
      subStatusFilter === 'ALL' ||
      (subStatusFilter === 'ACTIVE' && (sub.status === 'ACTIVE' || !sub.status)) ||
      (subStatusFilter === 'CANCELLED' && sub.status === 'CANCELLED');

    return matchesSearch && matchesStatus;
  });

  // User subscriptions count for a given user
  const getUserSubscriptions = (username, userId) => {
    return subscriptions.filter(
      (s) => s.username === username || s.userId === userId || s.userId === Number(userId)
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Users className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Manage Users & Subscriptions
            </h1>
          </div>
          <p className="text-xs text-slate-500">
            View member profiles, inspect assigned security roles, and monitor user policy subscriptions table in real-time.
          </p>
        </div>

        <button
          onClick={fetchData}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition text-xs font-semibold self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Navigation Tabs: Users Table vs User Policies Subscriptions Table */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'users'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered Users Table ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('subscriptions')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTab === 'subscriptions'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>User Policy Subscriptions Table ({subscriptions.length})</span>
        </button>
      </div>

      {activeTab === 'users' ? (
        /* =========================================================================
           TAB 1: REGISTERED USERS TABLE
           ========================================================================= */
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between">
            <div className="relative w-full sm:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by username, email, full name, or user ID..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
              />
            </div>
            <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
              {filteredUsers.length} of {users.length} Users
            </span>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            {loading ? (
              <div className="py-20 flex justify-center">
                <LoadingSpinner label="Fetching user records from microservice..." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Email Address</th>
                      <th className="py-3 px-4">Phone</th>
                      <th className="py-3 px-4">Assigned Roles</th>
                      <th className="py-3 px-4">Policy Subscriptions</th>
                      <th className="py-3 px-4">Account Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((u) => {
                        const uSubs = getUserSubscriptions(u.username, u.id);
                        const isAdmin = Array.isArray(u.roles) && u.roles.includes('ROLE_ADMIN');

                        return (
                          <tr key={u.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                                  {u.firstName ? u.firstName[0] : u.username ? u.username[0].toUpperCase() : 'U'}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-900 block">
                                    {u.firstName ? `${u.firstName} ${u.lastName || ''}` : u.username}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    @{u.username} · ID: #{u.id}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px]">
                              {u.email}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {u.phoneNumber || '—'}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap gap-1">
                                {Array.isArray(u.roles) ? (
                                  u.roles.map((r) => (
                                    <span
                                      key={r}
                                      className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                        r === 'ROLE_ADMIN'
                                          ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                                      }`}
                                    >
                                      {r}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              {uSubs.length > 0 ? (
                                <button
                                  onClick={() => handleOpenDetails(u)}
                                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition cursor-pointer"
                                  title="Click to view subscribed policies"
                                >
                                  <ShieldCheck className="w-3 h-3 text-teal-600" />
                                  <span>{uSubs.length} Active Policy{uSubs.length !== 1 ? 'ies' : ''}</span>
                                </button>
                              ) : (
                                <span className="text-slate-400 text-[11px]">0 Enrolled</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  u.enabled !== false
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                {u.enabled !== false ? 'Active' : 'Disabled'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleOpenDetails(u)}
                                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                                  title="View user details & subscriptions"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                {!isAdmin && (
                                  <button
                                    onClick={() => handleDeleteUser(u)}
                                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                    title="Delete user"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="7" className="py-12 text-center text-slate-400 space-y-2">
                          <Users className="w-8 h-8 text-slate-300 mx-auto" />
                          <p className="text-xs font-semibold text-slate-600">No users match your query</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* =========================================================================
           TAB 2: ALL USER POLICY SUBSCRIPTIONS TABLE (ADMIN MASTER VIEW)
           ========================================================================= */
        <div className="space-y-4">
          {/* Subscriptions Search and Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-2xs">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={subSearchQuery}
                onChange={(e) => setSubSearchQuery(e.target.value)}
                placeholder="Search by subscriber, policy name, ref number, or nominee..."
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={subStatusFilter}
                onChange={(e) => setSubStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Active Policies</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
              <span className="text-xs font-semibold text-slate-500">
                {filteredSubscriptions.length} of {subscriptions.length} Subscriptions
              </span>
            </div>
          </div>

          {/* Master User Policies Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            {loading ? (
              <div className="py-20 flex justify-center">
                <LoadingSpinner label="Fetching user policy subscriptions from microservice..." />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px] tracking-wider">
                      <th className="py-3 px-4">Subscriber</th>
                      <th className="py-3 px-4">Policy & Subscription Ref</th>
                      <th className="py-3 px-4">Monthly Premium</th>
                      <th className="py-3 px-4">Monthly Benefit</th>
                      <th className="py-3 px-4">Coverage Window</th>
                      <th className="py-3 px-4">Designated Nominee</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredSubscriptions.length > 0 ? (
                      filteredSubscriptions.map((sub) => {
                        const isActive = sub.status === 'ACTIVE' || !sub.status;

                        return (
                          <tr key={`admin-sub-${sub.id || sub.subscriptionNumber}`} className="hover:bg-slate-50/70 transition">
                            {/* Subscriber User */}
                            <td className="py-3.5 px-4">
                              <div>
                                <span className="font-bold text-slate-900 block">
                                  {sub.username || `User #${sub.userId}`}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ID: #{sub.userId || '—'} {sub.userEmail ? `· ${sub.userEmail}` : ''}
                                </span>
                              </div>
                            </td>

                            {/* Policy & Ref */}
                            <td className="py-3.5 px-4">
                              <div>
                                <span className="font-extrabold text-slate-900 block">
                                  {sub.policyName || `Policy #${sub.policyId}`}
                                </span>
                                <span className="text-[10px] font-mono text-indigo-600 font-medium">
                                  {sub.subscriptionNumber || `SUB-${sub.id}`}
                                </span>
                              </div>
                            </td>

                            {/* Monthly Premium */}
                            <td className="py-3.5 px-4 font-bold text-slate-900">
                              {formatCurrency(sub.monthlyPremium)}/mo
                            </td>

                            {/* Monthly Benefit */}
                            <td className="py-3.5 px-4 font-bold text-emerald-600">
                              {formatCurrency(sub.monthlyIncomeBenefit)}/mo
                            </td>

                            {/* Coverage Window */}
                            <td className="py-3.5 px-4">
                              <span className="font-medium text-slate-700 block">
                                {formatDate(sub.startDate)} – {formatDate(sub.endDate)}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {sub.coverageDurationMonths || 3} Months
                              </span>
                            </td>

                            {/* Nominee */}
                            <td className="py-3.5 px-4">
                              <span className="font-medium text-slate-800 block">
                                {sub.nomineeName || 'Primary Account'}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {sub.nomineeRelationship || 'Self'}
                              </span>
                            </td>

                            {/* Status */}
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                {sub.status || 'ACTIVE'}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-4 text-right">
                              {isActive && (
                                <button
                                  onClick={() => handleCancelSubscriptionAdmin(sub)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold transition"
                                  title="Cancel subscription as Admin"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Cancel</span>
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan="8" className="py-12 text-center text-slate-400 space-y-2">
                          <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
                          <p className="text-xs font-semibold text-slate-600">No policy subscriptions match your query</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* USER DETAILS MODAL */}
      {isDetailModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 font-bold text-sm flex items-center justify-center">
                  {selectedUser.firstName ? selectedUser.firstName[0] : selectedUser.username[0].toUpperCase()}
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {selectedUser.firstName ? `${selectedUser.firstName} ${selectedUser.lastName || ''}` : selectedUser.username}
                  </h2>
                  <p className="text-[11px] text-slate-500 font-mono">User ID: #{selectedUser.id}</p>
                </div>
              </div>
              <button
                onClick={() => setIsDetailModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Field Details */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Username</span>
                <span className="font-semibold text-slate-900">{selectedUser.username}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Email</span>
                <span className="font-semibold text-slate-900 truncate block">{selectedUser.email}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Phone Number</span>
                <span className="font-semibold text-slate-900">{selectedUser.phoneNumber || 'Not provided'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
                <span className="font-semibold text-emerald-700">
                  {selectedUser.enabled !== false ? 'Enabled / Active' : 'Disabled'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Roles</span>
                <div className="flex flex-wrap gap-1">
                  {selectedUser.roles?.map((r) => (
                    <span
                      key={r}
                      className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-bold text-[10px]"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* User's Subscribed Policies */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Policy Subscriptions</span>
              </h3>

              {getUserSubscriptions(selectedUser.username, selectedUser.id).length > 0 ? (
                <div className="space-y-2">
                  {getUserSubscriptions(selectedUser.username, selectedUser.id).map((sub) => (
                    <div
                      key={sub.id || sub.subscriptionNumber}
                      className="p-3 rounded-xl bg-white border border-slate-200 text-xs flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-slate-900">{sub.policyName || `Policy #${sub.policyId}`}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{sub.subscriptionNumber}</p>
                        <p className="text-[10px] text-slate-400">
                          {formatDate(sub.startDate)} – {formatDate(sub.endDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-indigo-600">{formatCurrency(sub.monthlyPremium)}/mo</p>
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          {sub.status || 'ACTIVE'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-400">
                  This user has no active policy subscriptions yet.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              {selectedUser.username !== 'admin' ? (
                <button
                  type="button"
                  onClick={() => handleDeleteUser(selectedUser)}
                  disabled={isDeleting}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                >
                  {isDeleting ? 'Deleting...' : 'Delete User'}
                </button>
              ) : (
                <span className="text-[11px] text-slate-400 italic">Protected System Admin</span>
              )}
              <button
                type="button"
                onClick={() => setIsDetailModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminManageUsersPage;
