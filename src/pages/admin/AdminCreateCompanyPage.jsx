import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '../../components/layouts';
import { companyAPI } from '../../api/endpoints';
import { useAuth } from '../../hooks';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  User as UserIcon,
  Upload,
  Image as ImageIcon,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  Pencil,
  X,
  CheckCircle2,
  Users,
  BarChart3,
  UserCog,
  UserPlus,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

const initialFormState = {
  companyName: '',
  companyAddress: '',
  contactPersonName: '',
  contactEmail: '',
  contactPhone: ''
};

const ACCEPTED_IMAGE_TYPES = 'image/png,image/jpeg,image/webp';

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-gray-500">
      {Icon && <Icon size={14} className="text-gray-400" />}
      {label}
    </div>
    <p className="mt-1.5 text-sm font-medium text-gray-900 break-words">{value || '—'}</p>
  </div>
);

const StatCard = ({ icon: Icon, label, value, tone = 'gray' }) => {
  const toneMap = {
    gray: 'text-gray-900 bg-gray-100 text-gray-600',
    blue: 'text-blue-700 bg-blue-50 text-blue-600',
    green: 'text-green-700 bg-green-50 text-green-600',
    yellow: 'text-yellow-700 bg-yellow-50 text-yellow-600',
    purple: 'text-purple-700 bg-purple-50 text-purple-600',
    indigo: 'text-indigo-700 bg-indigo-50 text-indigo-600'
  };
  const [textTone, bgTone, iconTone] = toneMap[tone].split(' ');
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 flex items-center gap-3">
      <div className={`h-10 w-10 rounded-lg ${bgTone} flex items-center justify-center ${iconTone}`}>
        {Icon && <Icon size={18} />}
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-wider text-gray-500 font-medium">{label}</p>
        <p className={`text-2xl font-bold leading-tight ${textTone}`}>{value ?? 0}</p>
      </div>
    </div>
  );
};

const LogoSlot = ({
  title,
  description,
  storedUrl,
  localPreview,
  onFileChange,
  onUpload,
  uploading,
  inputId,
  required = false,
  hasFile,
  badge
}) => {
  const previewUrl = localPreview || storedUrl;
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
            <ImageIcon size={16} className="text-gray-500" />
            {title}
            {required && <span className="text-xs font-medium text-red-600">*</span>}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">{description}</p>
        </div>
        {badge}
      </div>

      <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 min-h-[140px]">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={title}
            className="max-h-32 w-auto object-contain"
          />
        ) : (
          <div className="text-center text-xs text-gray-400">
            <ImageIcon size={28} className="mx-auto text-gray-300 mb-1" />
            No image yet
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor={inputId}
          className="flex-1 cursor-pointer text-center text-xs font-medium px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5"
        >
          <Upload size={14} />
          Choose file
        </label>
        <input
          id={inputId}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES}
          onChange={onFileChange}
          className="hidden"
        />
        {onUpload && (
          <button
            type="button"
            onClick={onUpload}
            disabled={uploading || !hasFile}
            className="px-3 py-2 text-xs font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            {uploading ? 'Uploading…' : 'Save'}
          </button>
        )}
      </div>
    </div>
  );
};

const AdminCreateCompanyPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { companyId } = useParams();
  const isDetailsPage = Boolean(companyId);
  const normalizedRole = String(user?.role || '').toLowerCase();
  const isPlatformAdmin = normalizedRole === 'admin';
  const isCompanyAdmin = normalizedRole === 'company_admin';
  const canAssignCompanyAdmin = isPlatformAdmin;

  const [formData, setFormData] = useState(initialFormState);

  const [companyDetails, setCompanyDetails] = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const [apLogoFile, setApLogoFile] = useState(null);
  const [apLogoUploading, setApLogoUploading] = useState(false);
  const [apLogoLocalPreview, setApLogoLocalPreview] = useState('');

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
  const [userSearch, setUserSearch] = useState('');
  const [showCreateUserForm, setShowCreateUserForm] = useState(false);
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

  const handleApLogoFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setApLogoFile(file);
    setApLogoLocalPreview(file ? URL.createObjectURL(file) : '');
  };

  const handleCompanyLogoFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setCompanyLogoFile(file);
    setCompanyLogoLocalPreview(file ? URL.createObjectURL(file) : '');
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
      setNewUserForm({ name: '', email: '', password: '', phone: '', role: 'user' });
      setShowCreateUserForm(false);
      await fetchCompanyUsers();
      await fetchCompanyAnalytics();
      await fetchCompanyUserCandidates();
    } catch (error) {
      toast.error(error || 'Failed to create company user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleToggleUserStatus = async (memberUser) => {
    try {
      await companyAPI.updateCompanyUser(memberUser._id, { is_active: !memberUser.is_active });
      toast.success(`User ${memberUser.is_active ? 'disabled' : 'enabled'} successfully`);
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

  const handleRemoveUserFromCompany = async (memberUser) => {
    try {
      await companyAPI.updateCompanyUser(memberUser._id, { companyId: null });
      toast.success('User removed from company');
      await fetchCompanyUsers();
      await fetchCompanyUserCandidates();
      await fetchCompanyAnalytics();
    } catch (error) {
      toast.error(error || 'Failed to remove user');
    }
  };

  const handleToggleAgentRole = async (memberUser) => {
    const nextRole = memberUser.role === 'agent' ? 'user' : 'agent';
    try {
      await companyAPI.updateCompanyUser(memberUser._id, { role: nextRole });
      toast.success(`User role updated to ${nextRole}`);
      await fetchCompanyUsers();
      await fetchCompanyUserCandidates();
    } catch (error) {
      toast.error(error || 'Failed to update role');
    }
  };

  const uploadLogoForField = async ({ file, type, setUploading, clearLocal }) => {
    if (!file) {
      toast.error('Please select an image file');
      return;
    }
    try {
      setUploading(true);
      const uploadFormData = new FormData();
      uploadFormData.append('companyId', companyId);
      uploadFormData.append('file', file);
      uploadFormData.append('type', type);

      await companyAPI.uploadLogo(uploadFormData);
      toast.success(`${type === 'apLogo' ? 'Logo 1' : 'Logo 2'} uploaded successfully`);
      clearLocal();
      await fetchCompanyDetails();
    } catch (error) {
      toast.error(error || 'Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleApLogoUpload = () =>
    uploadLogoForField({
      file: apLogoFile,
      type: 'apLogo',
      setUploading: setApLogoUploading,
      clearLocal: () => {
        setApLogoFile(null);
        setApLogoLocalPreview('');
      }
    });

  const handleCompanyLogoUpload = () =>
    uploadLogoForField({
      file: companyLogoFile,
      type: 'companyLogo',
      setUploading: setCompanyLogoUploading,
      clearLocal: () => {
        setCompanyLogoFile(null);
        setCompanyLogoLocalPreview('');
      }
    });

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, canAssignCompanyAdmin]);

  const filteredCompanyUsers = useMemo(() => {
    if (!userSearch.trim()) return companyUsers;
    const term = userSearch.trim().toLowerCase();
    return companyUsers.filter((u) =>
      [u.name, u.email, u.role].filter(Boolean).some((v) => String(v).toLowerCase().includes(term))
    );
  }, [companyUsers, userSearch]);

  const headerTitle = companyDetails?.companyName || 'Company Details';
  const headerSubtitle = 'Manage company branding, users, and settings';

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-3">
            {isPlatformAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin/companies')}
                className="mt-1 inline-flex items-center justify-center h-9 w-9 rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                title="Back to companies"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Building2 size={24} className="text-purple-600" />
                {headerTitle}
              </h1>
              <p className="text-sm text-gray-500 mt-1">{headerSubtitle}</p>
            </div>
          </div>

          {isDetailsPage && (
            <div className="flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                  companyDetails?.isActive
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {companyDetails?.isActive ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                {companyDetails?.isActive ? 'Active' : 'Inactive'}
              </span>
              {isCompanyAdmin && (
                <Link
                  to="/company/reports"
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-purple-200 text-purple-700 hover:bg-purple-50 inline-flex items-center gap-1.5"
                >
                  <ExternalLink size={14} /> Company Reports
                </Link>
              )}
              <button
                type="button"
                onClick={handleStatusToggle}
                disabled={statusUpdating}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg text-white disabled:opacity-50 ${
                  companyDetails?.isActive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {statusUpdating
                  ? 'Updating…'
                  : companyDetails?.isActive
                  ? 'Deactivate'
                  : 'Activate'}
              </button>
              {canAssignCompanyAdmin && (
                <button
                  type="button"
                  onClick={handleDeleteCompany}
                  disabled={deletingCompany}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-red-200 text-red-700 hover:bg-red-50 inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  {deletingCompany ? 'Deleting…' : 'Delete'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Details page sections */}
        {isDetailsPage && (
          <>
            {/* Overview + Edit card */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              {isLoadingDetails ? (
                <div className="flex items-center gap-2 text-gray-500">
                  <RefreshCw size={16} className="animate-spin" /> Loading company details…
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900">Company Overview</h2>
                      <p className="text-sm text-gray-500 mt-0.5">Basic information about this company.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing((prev) => !prev)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-indigo-200 text-indigo-700 hover:bg-indigo-50 inline-flex items-center gap-1.5"
                    >
                      {isEditing ? (
                        <>
                          <X size={14} /> Cancel
                        </>
                      ) : (
                        <>
                          <Pencil size={14} /> Edit
                        </>
                      )}
                    </button>
                  </div>

                  {isEditing ? (
                    <form
                      onSubmit={handleUpdateCompany}
                      className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm"
                    >
                      <div>
                        <label className="block text-gray-600 mb-1">Company Name</label>
                        <input
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Contact Person</label>
                        <input
                          name="contactPersonName"
                          value={formData.contactPersonName}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Contact Email</label>
                        <input
                          type="email"
                          name="contactEmail"
                          value={formData.contactEmail}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 mb-1">Contact Phone</label>
                        <input
                          name="contactPhone"
                          value={formData.contactPhone}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="block text-gray-600 mb-1">Company Address</label>
                        <textarea
                          rows={3}
                          name="companyAddress"
                          value={formData.companyAddress}
                          onChange={handleChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div className="md:col-span-2 flex justify-end">
                        <button
                          type="submit"
                          disabled={isUpdating}
                          className="px-4 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
                        >
                          {isUpdating ? 'Saving…' : 'Save Changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <InfoCard icon={Building2} label="Company Name" value={companyDetails?.companyName} />
                      <InfoCard icon={UserIcon} label="Contact Person" value={companyDetails?.contactPersonName} />
                      <InfoCard icon={Mail} label="Contact Email" value={companyDetails?.contactEmail} />
                      <InfoCard icon={Phone} label="Contact Phone" value={companyDetails?.contactPhone} />
                      <div className="md:col-span-2">
                        <InfoCard icon={MapPin} label="Address" value={companyDetails?.companyAddress} />
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* Logos */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <ImageIcon size={18} className="text-purple-600" /> Branding Logos
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Both logos are stored in Azure Blob Storage and used on report covers.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <LogoSlot
                  title="Logo 1"
                  description="Primary logo (e.g. government / authority emblem)"
                  storedUrl={companyDetails?.apLogoDisplayUrl || companyDetails?.apLogoUrl}
                  localPreview={apLogoLocalPreview}
                  onFileChange={handleApLogoFileChange}
                  onUpload={handleApLogoUpload}
                  uploading={apLogoUploading}
                  inputId="apLogoFile"
                  hasFile={Boolean(apLogoFile)}
                />
                <LogoSlot
                  title="Logo 2"
                  description="Company / franchise branding logo"
                  storedUrl={companyDetails?.companyLogoDisplayUrl || companyDetails?.companyLogoUrl}
                  localPreview={companyLogoLocalPreview}
                  onFileChange={handleCompanyLogoFileChange}
                  onUpload={handleCompanyLogoUpload}
                  uploading={companyLogoUploading}
                  inputId="companyLogoFile"
                  hasFile={Boolean(companyLogoFile)}
                />
              </div>
            </section>

            {/* Analytics */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <BarChart3 size={18} className="text-purple-600" /> Company Analytics
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">Quick stats for users and reports.</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <StatCard icon={Users} label="Total Users" value={analytics?.totalUsers} tone="blue" />
                <StatCard icon={UserCog} label="Agents" value={analytics?.totalAgents} tone="purple" />
                <StatCard icon={ShieldCheck} label="Company Admins" value={analytics?.totalCompanyAdmins} tone="indigo" />
                <StatCard icon={BarChart3} label="Total Reports" value={analytics?.totalReports} tone="gray" />
                <StatCard icon={RefreshCw} label="Pending" value={analytics?.pendingValidationReports} tone="yellow" />
                <StatCard icon={CheckCircle2} label="Approved" value={analytics?.approvedReports} tone="green" />
              </div>
            </section>

            {/* Company Admin Assignment (super admin only) */}
            {canAssignCompanyAdmin && (
              <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <ShieldCheck size={18} className="text-purple-600" /> Company Admin
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Assign or change the company admin for this company.
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm">
                  <p className="text-gray-500 text-xs uppercase tracking-wide font-medium">Current</p>
                  <p className="text-gray-900 font-medium mt-1">
                    {companyDetails?.companyAdminId?.name
                      ? `${companyDetails.companyAdminId.name} (${companyDetails.companyAdminId.email})`
                      : 'Not assigned'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Select User</label>
                    <select
                      value={selectedAdminId}
                      onChange={(event) => setSelectedAdminId(event.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                    >
                      <option value="">Select a user…</option>
                      {candidates.map((candidate) => (
                        <option key={candidate._id} value={candidate._id}>
                          {candidate.name} ({candidate.email}) — {candidate.role}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleAssignCompanyAdmin}
                    disabled={assigningAdmin || !selectedAdminId}
                    className="px-4 py-2.5 bg-purple-600 text-white text-sm font-semibold rounded-lg hover:bg-purple-700 disabled:opacity-50"
                  >
                    {assigningAdmin ? 'Assigning…' : 'Assign'}
                  </button>
                </div>
              </section>
            )}

            {/* Company Users */}
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Users size={18} className="text-purple-600" /> Company Users
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Manage users belonging to this company.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="search"
                    placeholder="Search users…"
                    value={userSearch}
                    onChange={(event) => setUserSearch(event.target.value)}
                    className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreateUserForm((prev) => !prev)}
                    className="px-3 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 inline-flex items-center gap-1.5"
                  >
                    <UserPlus size={14} /> {showCreateUserForm ? 'Close' : 'Create User'}
                  </button>
                </div>
              </div>

              {showCreateUserForm && (
                <form
                  onSubmit={handleCreateCompanyUser}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                    <input
                      name="name"
                      value={newUserForm.name}
                      onChange={handleNewUserChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                    <input
                      name="email"
                      type="email"
                      value={newUserForm.email}
                      onChange={handleNewUserChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
                    <input
                      name="password"
                      type="password"
                      value={newUserForm.password}
                      onChange={handleNewUserChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                    <input
                      name="phone"
                      value={newUserForm.phone}
                      onChange={handleNewUserChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                    <select
                      name="role"
                      value={newUserForm.role}
                      onChange={handleNewUserChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                      <option value="user">User</option>
                      <option value="agent">Agent</option>
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={creatingUser}
                      className="w-full px-3 py-2 text-sm font-semibold rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
                    >
                      {creatingUser ? 'Creating…' : 'Add User'}
                    </button>
                  </div>
                </form>
              )}

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <h3 className="text-sm font-semibold text-gray-800 mb-3">Add Existing User</h3>
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Select User</label>
                    <select
                      value={selectedExistingUserId}
                      onChange={(event) => setSelectedExistingUserId(event.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                    >
                      <option value="">Select user…</option>
                      {existingUserCandidates.map((candidate) => (
                        <option key={candidate._id} value={candidate._id}>
                          {candidate.name} ({candidate.email}) — {candidate.role}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddExistingUser}
                    disabled={addingExistingUser || !selectedExistingUserId}
                    className="px-4 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {addingExistingUser ? 'Adding…' : 'Add'}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-100">
                {usersLoading ? (
                  <div className="p-6 text-sm text-gray-500 flex items-center gap-2">
                    <RefreshCw size={14} className="animate-spin" /> Loading users…
                  </div>
                ) : filteredCompanyUsers.length === 0 ? (
                  <div className="text-center py-10 text-sm text-gray-500">
                    {companyUsers.length === 0
                      ? 'No users belong to this company yet.'
                      : 'No users match your search.'}
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-4 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-4 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-100">
                      {filteredCompanyUsers.map((memberUser) => {
                        const initial = memberUser.name?.[0]?.toUpperCase() || 'U';
                        return (
                          <tr key={memberUser._id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm">
                              <div className="flex items-center gap-3">
                                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 text-white flex items-center justify-center font-semibold">
                                  {initial}
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">
                                    {memberUser.name || '—'}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {memberUser.email || '—'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${
                                  memberUser.role === 'agent'
                                    ? 'bg-purple-50 text-purple-700'
                                    : memberUser.role === 'company_admin'
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {memberUser.role || '—'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                  memberUser.is_active === false
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-green-100 text-green-700'
                                }`}
                              >
                                {memberUser.is_active === false ? 'Inactive' : 'Active'}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserStatus(memberUser)}
                                  className="px-2.5 py-1 text-xs font-medium rounded-md border border-gray-200 text-gray-700 hover:bg-gray-100"
                                >
                                  {memberUser.is_active === false ? 'Activate' : 'Deactivate'}
                                </button>
                                {memberUser.role !== 'company_admin' && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAgentRole(memberUser)}
                                    className="px-2.5 py-1 text-xs font-medium rounded-md border border-purple-200 text-purple-700 hover:bg-purple-50"
                                  >
                                    {memberUser.role === 'agent' ? 'Demote' : 'Promote to Agent'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveUserFromCompany(memberUser)}
                                  className="px-2.5 py-1 text-xs font-medium rounded-md border border-red-200 text-red-700 hover:bg-red-50"
                                >
                                  Remove
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCreateCompanyPage;
