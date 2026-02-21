/**
 * Admin Free Credits Page
 * Configure default free reports for new users and manage per-user free credits.
 */
import React, { useEffect, useState } from 'react';
import { Gift, Search, Save, RefreshCw, Settings2, User, Pencil, X } from 'lucide-react';
import { AdminLayout } from '../../components/layouts';
import api from '../../api/apiClient';
import toast from 'react-hot-toast';

const AdminFreeCreditsPage = () => {
  const [defaultFreeReports, setDefaultFreeReports] = useState(0);
  const [defaultInput, setDefaultInput] = useState('0');
  const [savingDefault, setSavingDefault] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Track inline edit state per user
  const [editValues, setEditValues] = useState({});
  const [savingUser, setSavingUser] = useState({});
  const [editingUser, setEditingUser] = useState(null); // userId currently being edited

  useEffect(() => {
    fetchConfig();
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchTerm.trim()) {
      setFilteredUsers(
        users.filter(u =>
          u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  const fetchConfig = async () => {
    try {
      setLoadingConfig(true);
      const res = await api.get('/system-config/default_free_reports');
      const val = Number(res.data?.value || 0);
      setDefaultFreeReports(val);
      setDefaultInput(String(val));
    } catch {
      setDefaultInput('0');
    } finally {
      setLoadingConfig(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const res = await api.get('/users');
      const list = (res.data?.data || []).filter(u => u.role === 'user' || u.role === 'agent');
      setUsers(list);
      setFilteredUsers(list);
      const initVals = {};
      list.forEach(u => { initVals[u._id] = String(u.free_reports_count ?? 0); });
      setEditValues(initVals);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleSaveDefault = async () => {
    const val = Number(defaultInput);
    if (isNaN(val) || val < 0) {
      toast.error('Please enter a valid non-negative number');
      return;
    }
    try {
      setSavingDefault(true);
      await api.put('/system-config/default_free_reports', {
        value: val,
        description: 'Default free reports assigned to every new user on signup'
      });
      setDefaultFreeReports(val);
      toast.success('Default free reports updated successfully');
    } catch {
      toast.error('Failed to update default free reports');
    } finally {
      setSavingDefault(false);
    }
  };

  const handleSaveUserCount = async (userId) => {
    const val = Number(editValues[userId]);
    if (isNaN(val) || val < 0) {
      toast.error('Enter a valid non-negative number');
      return;
    }
    try {
      setSavingUser(prev => ({ ...prev, [userId]: true }));
      await api.patch(`/system-config/users/${userId}/free-reports`, { count: val });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, free_reports_count: val } : u));
      setEditingUser(null);
      toast.success('Free report count updated');
    } catch {
      toast.error('Failed to update user free credits');
    } finally {
      setSavingUser(prev => ({ ...prev, [userId]: false }));
    }
  };

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Gift className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 font-['Manrope']">Free Report Credits</h1>
            <p className="text-gray-500 text-sm">Configure default free reports for new users and manage per-user credits</p>
          </div>
        </div>

        {/* Global Default Setting Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Settings2 className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-800 font-['Manrope']">Global Default</h2>
          </div>
          <p className="text-sm text-gray-500 mb-5">
            Set how many free reports every <strong>new user</strong> automatically receives upon registration.
            Existing users are not affected.
          </p>

          {loadingConfig ? (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <RefreshCw className="w-4 h-4 animate-spin" />
              Loading...
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                  Free Reports for New Users
                </label>
                <input
                  type="number"
                  min="0"
                  value={defaultInput}
                  onChange={e => setDefaultInput(e.target.value)}
                  className="w-36 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-center text-lg font-bold text-gray-800"
                />
              </div>
              <button
                onClick={handleSaveDefault}
                disabled={savingDefault}
                className="mt-5 flex items-center gap-2 px-5 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 font-medium text-sm"
              >
                {savingDefault ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Default
              </button>
              <div className="mt-5 px-4 py-2.5 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-xs text-purple-600 font-medium">Current: {defaultFreeReports} free reports per new signup</p>
              </div>
            </div>
          )}
        </div>

        {/* Per-User Credits Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-semibold text-gray-800 font-['Manrope']">Per-User Credits</h2>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {loadingUsers ? (
            <div className="flex items-center justify-center h-40 text-gray-400 gap-2">
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span className="text-sm">Loading users...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left py-3 px-5 font-semibold text-gray-600">Name</th>
                    <th className="text-left py-3 px-5 font-semibold text-gray-600">Email</th>
                    <th className="text-left py-3 px-5 font-semibold text-gray-600">Role</th>
                    <th className="text-center py-3 px-5 font-semibold text-gray-600">Free Credits</th>
                    <th className="text-center py-3 px-5 font-semibold text-gray-600">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-gray-400">
                        No users found.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map(u => (
                      <tr key={u._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-5 font-medium text-gray-800 truncate max-w-[150px]" title={u.name}>{u.name}</td>
                        <td className="py-3 px-5 text-gray-500 truncate max-w-[200px]" title={u.email}>{u.email}</td>
                        <td className="py-3 px-5">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            u.role === 'agent' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex justify-center">
                            {editingUser === u._id ? (
                              <input
                                type="number"
                                min="0"
                                autoFocus
                                value={editValues[u._id] ?? String(u.free_reports_count ?? 0)}
                                onChange={e => setEditValues(prev => ({ ...prev, [u._id]: e.target.value }))}
                                className="w-20 px-3 py-1.5 border-2 border-purple-500 rounded-lg text-center focus:outline-none text-sm font-bold"
                              />
                            ) : (
                              <span className="w-20 text-center inline-block py-1.5 text-sm font-bold text-gray-800">
                                {u.free_reports_count ?? 0}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex justify-center gap-2">
                            {editingUser === u._id ? (
                              <>
                                <button
                                  onClick={() => handleSaveUserCount(u._id)}
                                  disabled={savingUser[u._id]}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 text-xs font-medium"
                                >
                                  {savingUser[u._id] ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                                  Save
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingUser(null);
                                    setEditValues(prev => ({ ...prev, [u._id]: String(u.free_reports_count ?? 0) }));
                                  }}
                                  disabled={savingUser[u._id]}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 text-xs font-medium"
                                >
                                  <X className="w-3 h-3" />
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditValues(prev => ({ ...prev, [u._id]: String(u.free_reports_count ?? 0) }));
                                  setEditingUser(u._id);
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-purple-100 hover:text-purple-700 transition-colors text-xs font-medium"
                              >
                                <Pencil className="w-3 h-3" />
                                Edit
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminFreeCreditsPage;
