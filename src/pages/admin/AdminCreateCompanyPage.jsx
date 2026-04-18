import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '../../components/layouts';
import { companyAPI } from '../../api/endpoints';
import { useAuth } from '../../hooks';
import toast from 'react-hot-toast';
import defaultLogo1 from '../../assets/Andhra_Logo.webp';

const initialFormState = {
  companyName: '',
  companyAddress: '',
  contactPersonName: '',
  contactEmail: '',
  contactPhone: ''
};

const AdminCreateCompanyPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { companyId } = useParams();
  const isDetailsPage = Boolean(companyId);
  const normalizedRole = String(user?.role || '').toLowerCase();
  const canAssignCompanyAdmin = normalizedRole === 'admin';
  const [formData, setFormData] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [companyDetails, setCompanyDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [companyLogoFile, setCompanyLogoFile] = useState(null);
  const [companyLogoUploading, setCompanyLogoUploading] = useState(false);
  const [companyLogoLocalPreview, setCompanyLogoLocalPreview] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedAdminId, setSelectedAdminId] = useState('');
  const [assigningAdmin, setAssigningAdmin] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deletingCompany, setDeletingCompany] = useState(false);
  const [companyUsers, setCompanyUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [existingUserCandidates, setExistingUserCandidates] = useState([]);
  const [selectedExistingUserId, setSelectedExistingUserId] = useState('');
  const [addingExistingUser, setAddingExistingUser] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'user'
  });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNewUserChange = (event) => {
    const { name, value } = event.target;
    setNewUserForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCompanyLogoFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setCompanyLogoFile(file);
    if (file) {
      setCompanyLogoLocalPreview(URL.createObjectURL(file));
    } else {
      setCompanyLogoLocalPreview('');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await companyAPI.createCompany(formData);
      navigate('/admin/companies', {
        state: { successMessage: 'Company created successfully.' }
      });
    } catch (error) {
      toast.error(error || 'Failed to create company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchCompanyDetails = async () => {
    if (!companyId) return;
    try {
      setIsLoadingDetails(true);
      const response = await companyAPI.getCompanyById(companyId);
      const details = response?.data || null;
      setCompanyDetails(details);
      setFormData({
        companyName: details?.companyName || '',
        companyAddress: details?.companyAddress || '',
        contactPersonName: details?.contactPersonName || '',
        contactEmail: details?.contactEmail || '',
        contactPhone: details?.contactPhone || ''
      });
      setSelectedAdminId(details?.companyAdminId?._id || '');
    } catch (error) {
      toast.error(error || 'Failed to load company details');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const fetchCompanyAnalytics = async () => {
    if (!companyId) return;
    try {
      const response = await companyAPI.getCompanyAnalytics(companyId);
      setAnalytics(response?.data || null);
    } catch (error) {
      toast.error(error || 'Failed to load company analytics');
    }
  };

  const fetchAdminCandidates = async () => {
    if (!companyId) return;
    try {
      const response = await companyAPI.getCompanyAdminCandidates(companyId);
      setCandidates(response?.data || []);
    } catch (error) {
      toast.error(error || 'Failed to load company admin candidates');
    }
  };

  const fetchCompanyUsers = async () => {
    if (!companyId) return;
    try {
      setUsersLoading(true);
      const response = await companyAPI.getCompanyUsers(companyId);
      setCompanyUsers(response?.data || []);
    } catch (error) {
      toast.error(error || 'Failed to load company users');
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchCompanyUserCandidates = async () => {
    if (!companyId) return;
    try {
      const response = await companyAPI.getCompanyUserCandidates(companyId);
      setExistingUserCandidates(response?.data || []);
    } catch (error) {
      toast.error(error || 'Failed to load existing users');
    }
  };

  const handleUpdateCompany = async (event) => {
    event.preventDefault();
    if (!companyId) return;
    try {
      setIsUpdating(true);
      await companyAPI.updateCompany(companyId, formData);
      toast.success('Company details updated successfully');
      setIsEditing(false);
      await fetchCompanyDetails();
    } catch (error) {
      toast.error(error || 'Failed to update company');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusToggle = async () => {
    if (!companyDetails?._id) return;
    const nextStatus = !companyDetails?.isActive;
    try {
      setStatusUpdating(true);
      await companyAPI.updateCompanyStatus(companyDetails._id, nextStatus);
      toast.success(`Company ${nextStatus ? 'activated' : 'deactivated'} successfully`);
      await fetchCompanyDetails();
      await fetchCompanyAnalytics();
    } catch (error) {
      toast.error(error || 'Failed to update company status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleDeleteCompany = async () => {
    if (!canAssignCompanyAdmin || !companyId || !companyDetails?._id) return;
    const confirmed = window.confirm(
      `Delete "${companyDetails.companyName || 'this company'}"?\n\nUser accounts will NOT be removed — they are only unassigned from this company. Former company admins become regular users. Reports stay in the system but are no longer linked to this company.\n\nThis cannot be undone.`
    );
    if (!confirmed) return;
    try {
      setDeletingCompany(true);
      await companyAPI.deleteCompany(companyId);
      toast.success('Company deleted');
      navigate('/admin/companies', {
        state: { successMessage: 'Company deleted. Users were unassigned; accounts were not removed.' }
      });
    } catch (error) {
      toast.error(error || 'Failed to delete company');
    } finally {
      setDeletingCompany(false);
    }
  };

  const handleAssignCompanyAdmin = async () => {
    if (!companyId || !selectedAdminId) {
      toast.error('Please select a user');
      return;
    }
    try {
      setAssigningAdmin(true);
      await companyAPI.assignCompanyAdmin(companyId, selectedAdminId);
      toast.success('Company admin updated successfully');
      await fetchCompanyDetails();
      await fetchCompanyAnalytics();
      await fetchAdminCandidates();
    } catch (error) {
      toast.error(error || 'Failed to assign company admin');
    } finally {
      setAssigningAdmin(false);
    }
  };

  const handleCreateCompanyUser = async (event) => {
    event.preventDefault();
    if (!companyId) return;
    try {
      setCreatingUser(true);
      await companyAPI.createCompanyUser(companyId, newUserForm);
      toast.success('User added to company successfully');
      setNewUserForm({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'user'
      });
      await fetchCompanyUsers();
      await fetchCompanyAnalytics();
      await fetchCompanyUserCandidates();
    } catch (error) {
      toast.error(error || 'Failed to create company user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleUserStatus = async (user) => {
    try {
      await companyAPI.updateCompanyUser(user._id, { is_active: !user.is_active });
      toast.success(`User ${user.is_active ? 'disabled' : 'enabled'} successfully`);
      await fetchCompanyUsers();
    } catch (error) {
      toast.error(error || 'Failed to update user status');
    }
  };

  const handleAddExistingUser = async () => {
    if (!selectedExistingUserId || !companyDetails?._id) {
      toast.error('Please select an existing user');
      return;
    }
    try {
      setAddingExistingUser(true);
      await companyAPI.updateCompanyUser(selectedExistingUserId, {
        companyId: companyAPI.normalizeCompanyId(companyDetails._id || companyId)
      });
      toast.success('Existing user added to company');
      setSelectedExistingUserId('');
      await fetchCompanyUsers();
      await fetchCompanyUserCandidates();
      await fetchCompanyAnalytics();
    } catch (error) {
      toast.error(error || 'Failed to add existing user');
    } finally {
      setAddingExistingUser(false);
    }
  };

  const handleRemoveUserFromCompany = async (user) => {
    try {
      await companyAPI.updateCompanyUser(user._id, { companyId: null });
      toast.success('User removed from company');
      await fetchCompanyUsers();
      await fetchCompanyUserCandidates();
      await fetchCompanyAnalytics();
    } catch (error) {
      toast.error(error || 'Failed to remove user');
    }
  };

  const handleToggleAgentRole = async (user) => {
    const nextRole = user.role === 'agent' ? 'user' : 'agent';
    try {
      await companyAPI.updateCompanyUser(user._id, { role: nextRole });
      toast.success(`User role updated to ${nextRole}`);
      await fetchCompanyUsers();
      await fetchCompanyUserCandidates();
    } catch (error) {
      toast.error(error || 'Failed to update role');
    }
  };

  const handleCompanyLogoUpload = async () => {
    if (!companyLogoFile) {
      toast.error('Please select an image file for Logo 2');
      return;
    }
    try {
      setCompanyLogoUploading(true);

      const uploadFormData = new FormData();
      uploadFormData.append('companyId', companyId);
      uploadFormData.append('file', companyLogoFile);
      uploadFormData.append('type', 'companyLogo');

      await companyAPI.uploadLogo(uploadFormData);
      toast.success('Logo 2 uploaded successfully');
      await fetchCompanyDetails();
    } catch (error) {
      toast.error(error || 'Failed to upload logo');
    } finally {
      setCompanyLogoUploading(false);
    }
  };

  useEffect(() => {
    fetchCompanyDetails();
    fetchCompanyAnalytics();
    if (canAssignCompanyAdmin) {
      fetchAdminCandidates();
    } else {
      setCandidates([]);
    }
    fetchCompanyUsers();
    fetchCompanyUserCandidates();
  }, [companyId, canAssignCompanyAdmin]);

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto">
        {isDetailsPage ? (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Company Details</h1>
            <p className="text-gray-500 mt-1">View company information and Logo 2 (company logo)</p>
          </div>
        ) : (
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Create Company</h1>
            <p className="text-gray-500 mt-1">Add a new company record</p>
          </div>
        )}

        {!isDetailsPage && (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-4">
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
              Company Name
            </label>
            <input
              id="companyName"
              name="companyName"
              type="text"
              value={formData.companyName}
              onChange={handleChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="companyAddress" className="block text-sm font-medium text-gray-700 mb-1">
              Company Address
            </label>
            <textarea
              id="companyAddress"
              name="companyAddress"
              value={formData.companyAddress}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label htmlFor="contactPersonName" className="block text-sm font-medium text-gray-700 mb-1">
              Contact Person Name
            </label>
            <input
              id="contactPersonName"
              name="contactPersonName"
              type="text"
              value={formData.contactPersonName}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contactEmail" className="block text-sm font-medium text-gray-700 mb-1">
                Contact Email
              </label>
              <input
                id="contactEmail"
                name="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="contactPhone" className="block text-sm font-medium text-gray-700 mb-1">
                Contact Phone
              </label>
              <input
                id="contactPhone"
                name="contactPhone"
                type="text"
                value={formData.contactPhone}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {isSubmitting ? 'Creating...' : 'Create Company'}
            </button>
          </div>
        </form>
        )}

        {isDetailsPage && (
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
            {isLoadingDetails ? (
              <p className="text-gray-500">Loading company details...</p>
            ) : (
              <>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${companyDetails?.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {companyDetails?.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {normalizedRole === 'company_admin' && (
                      <Link
                        to="/company/reports"
                        className="px-4 py-2 bg-white border-2 border-purple-600 text-purple-700 rounded-lg hover:bg-purple-50 transition-colors font-medium inline-flex items-center"
                      >
                        Company Reports
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsEditing((prev) => !prev)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      {isEditing ? 'Cancel Edit' : 'Edit Details'}
                    </button>
                    <button
                      type="button"
                      onClick={handleStatusToggle}
                      disabled={statusUpdating}
                      className={`px-4 py-2 text-white rounded-lg transition-colors disabled:opacity-60 ${companyDetails?.isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
                    >
                      {statusUpdating ? 'Updating...' : (companyDetails?.isActive ? 'Deactivate Company' : 'Activate Company')}
                    </button>
                    {canAssignCompanyAdmin && (
                      <button
                        type="button"
                        onClick={handleDeleteCompany}
                        disabled={deletingCompany}
                        className="px-4 py-2 bg-white border-2 border-red-600 text-red-700 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-60"
                      >
                        {deletingCompany ? 'Deleting…' : 'Delete company'}
                      </button>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <form onSubmit={handleUpdateCompany} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="block text-gray-500 mb-1">Company Name</label>
                      <input
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1">Contact Person</label>
                      <input
                        name="contactPersonName"
                        value={formData.contactPersonName}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1">Contact Email</label>
                      <input
                        type="email"
                        name="contactEmail"
                        value={formData.contactEmail}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1">Contact Phone</label>
                      <input
                        name="contactPhone"
                        value={formData.contactPhone}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-gray-500 mb-1">Company Address</label>
                      <textarea
                        rows={3}
                        name="companyAddress"
                        value={formData.companyAddress}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <button
                        type="submit"
                        disabled={isUpdating}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
                      >
                        {isUpdating ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Company Name</p>
                      <p className="text-gray-900 font-medium">{companyDetails?.companyName || '-'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Contact Person</p>
                      <p className="text-gray-900 font-medium">{companyDetails?.contactPersonName || '-'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Contact Email</p>
                      <p className="text-gray-900 font-medium">{companyDetails?.contactEmail || '-'}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Contact Phone</p>
                      <p className="text-gray-900 font-medium">{companyDetails?.contactPhone || '-'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-gray-500">Company Address</p>
                      <p className="text-gray-900 font-medium">{companyDetails?.companyAddress || '-'}</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {isDetailsPage && canAssignCompanyAdmin && (
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4 mt-6">
            <h2 className="text-xl font-semibold text-gray-800">Company Admin Assignment</h2>
            <p className="text-sm text-gray-500">Assign or change company admin for this company.</p>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select User</label>
                <select
                  value={selectedAdminId}
                  onChange={(event) => setSelectedAdminId(event.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">Select a user</option>
                  {candidates.map((candidate) => (
                    <option key={candidate._id} value={candidate._id}>
                      {candidate.name} ({candidate.email}) - {candidate.role}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleAssignCompanyAdmin}
                disabled={assigningAdmin || !selectedAdminId}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                {assigningAdmin ? 'Assigning...' : 'Assign Company Admin'}
              </button>
            </div>
            <div className="text-sm text-gray-600">
              Current Company Admin:{' '}
              <span className="font-medium text-gray-800">
                {companyDetails?.companyAdminId?.name ? `${companyDetails.companyAdminId.name} (${companyDetails.companyAdminId.email})` : 'Not assigned'}
              </span>
            </div>
          </div>
        )}

        {isDetailsPage && (
          <div className="bg-white rounded-lg shadow-md p-6 space-y-4 mt-6">
            <h2 className="text-xl font-semibold text-gray-800">Company Analytics</h2>
            <p className="text-sm text-gray-500">Quick stats for users and reports under this company.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalUsers ?? 0}</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500">Agents</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalAgents ?? 0}</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500">Company Admins</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalCompanyAdmins ?? 0}</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500">Total Reports</p>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalReports ?? 0}</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500">Pending Validation</p>
                <p className="text-2xl font-bold text-yellow-600">{analytics?.pendingValidationReports ?? 0}</p>
              </div>
              <div className="rounded-lg border border-gray-200 p-4">
                <p className="text-xs text-gray-500">Approved Reports</p>
                <p className="text-2xl font-bold text-green-600">{analytics?.approvedReports ?? 0}</p>
              </div>
            </div>
          </div>
        )}

        {isDetailsPage && (
          <div className="bg-white rounded-lg shadow-md p-6 space-y-6 mt-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Company Users</h2>
              <p className="text-sm text-gray-500">Create new users, add existing users, and manage assignments.</p>
            </div>

            <form onSubmit={handleCreateCompanyUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  name="name"
                  value={newUserForm.name}
                  onChange={handleNewUserChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  name="email"
                  type="email"
                  value={newUserForm.email}
                  onChange={handleNewUserChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  name="password"
                  type="password"
                  value={newUserForm.password}
                  onChange={handleNewUserChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  name="phone"
                  value={newUserForm.phone}
                  onChange={handleNewUserChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  name="role"
                  value={newUserForm.role}
                  onChange={handleNewUserChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="user">User</option>
                  <option value="agent">Agent</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
                >
                  {creatingUser ? 'Creating...' : 'Create New User'}
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-base font-semibold text-gray-800 mb-2">Add Existing User</h3>
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Existing User</label>
                  <select
                    value={selectedExistingUserId}
                    onChange={(event) => setSelectedExistingUserId(event.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="">Select user</option>
                    {existingUserCandidates.map((user) => (
                      <option key={user._id} value={user._id}>
                        {user.name} ({user.email}) — {user.role}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleAddExistingUser}
                  disabled={addingExistingUser || !selectedExistingUserId}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-60"
                >
                  {addingExistingUser ? 'Adding...' : 'Add Existing User'}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto border border-gray-200 rounded-lg">
              {usersLoading ? (
                <div className="p-6 text-sm text-gray-500">Loading users...</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {companyUsers.map((user) => (
                      <tr key={user._id}>
                        <td className="px-4 py-2 text-sm text-gray-900">
                          <div className="font-medium">{user.name || '-'}</div>
                          <div className="text-xs text-gray-500">{user.email || '-'}</div>
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-700">{user.role || '-'}</td>
                        <td className="px-4 py-2 text-sm">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${user.is_active === false ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {user.is_active === false ? 'Inactive' : 'Active'}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleUserStatus(user)}
                              className="px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                            >
                              {user.is_active === false ? 'Activate' : 'Deactivate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleAgentRole(user)}
                              className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                            >
                              {user.role === 'agent' ? 'Demote to User' : 'Promote to Agent'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveUserFromCompany(user)}
                              className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!companyUsers.length && (
                      <tr>
                        <td colSpan="4" className="px-4 py-6 text-center text-sm text-gray-500">
                          No users found for this company.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {isDetailsPage && (
        <div className="bg-white rounded-lg shadow-md p-6 space-y-6 mt-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Logos</h2>
            <p className="text-gray-500 text-sm mt-1">
              Logo 1 is the default Andhra Pradesh branding for all companies. Upload Logo 2 for this company’s own branding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-lg border border-gray-200 p-4 bg-gray-50">
              <p className="text-sm font-semibold text-gray-800 mb-1">Logo 1 (default)</p>
              <p className="text-xs text-gray-500 mb-3">Bundled asset — same for every company. No upload.</p>
              <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white p-4 min-h-[200px]">
                <img
                  src={defaultLogo1}
                  alt="Logo 1 — Andhra Pradesh default"
                  className="max-h-48 w-auto object-contain"
                />
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-4">
              <p className="text-sm font-semibold text-gray-800 mb-1">Logo 2 (company)</p>
              <p className="text-xs text-gray-500 mb-3">Upload your company / franchise logo (stored in cloud).</p>
              <label htmlFor="companyLogoFile" className="block text-sm font-medium text-gray-700 mb-1">
                Image file
              </label>
              <input
                id="companyLogoFile"
                name="companyLogoFile"
                type="file"
                accept="image/*"
                onChange={handleCompanyLogoFileChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={handleCompanyLogoUpload}
                disabled={companyLogoUploading}
                className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                {companyLogoUploading ? 'Uploading...' : 'Upload Logo 2'}
              </button>
              {(companyDetails?.companyLogoDisplayUrl || companyDetails?.companyLogoUrl || companyLogoLocalPreview) ? (
                <img
                  src={companyDetails?.companyLogoDisplayUrl || companyDetails?.companyLogoUrl || companyLogoLocalPreview}
                  alt="Logo 2 — company"
                  className="mt-4 max-h-48 mx-auto rounded-lg border border-gray-200 object-contain"
                />
              ) : (
                <p className="mt-4 text-center text-sm text-gray-400">No Logo 2 uploaded yet</p>
              )}
            </div>
          </div>
        </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCreateCompanyPage;
