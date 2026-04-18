import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/layouts';
import { companyAPI } from '../../api/endpoints';
import toast from 'react-hot-toast';
import defaultLogo1 from '../../assets/Andhra_Logo.webp';

const Logo2Thumb = ({ url }) => {
  const [broken, setBroken] = useState(false);
  if (!url || broken) {
    return (
      <span className="flex h-10 w-[72px] items-center justify-center rounded border border-dashed border-gray-200 bg-gray-50 text-[10px] text-gray-400">
        None
      </span>
    );
  }
  return (
    <img
      src={url}
      alt="Company logo"
      className="h-10 w-auto max-w-[72px] object-contain rounded border border-gray-200 bg-gray-50"
      onError={() => setBroken(true)}
    />
  );
};

const AdminCompaniesPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await companyAPI.getAllCompanies();
      setCompanies(response?.data || []);
    } catch (error) {
      toast.error(error || 'Failed to fetch companies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);
      toast.success(location.state.successMessage);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const handleDeleteCompany = async (company) => {
    const name = company.companyName || 'this company';
    const confirmed = window.confirm(
      `Delete "${name}"?\n\nUser accounts will NOT be removed — they are only unassigned from this company. Former company admins become regular users. Reports stay in the system but are no longer linked to this company.\n\nThis cannot be undone.`
    );
    if (!confirmed) return;
    try {
      setDeletingId(company._id);
      await companyAPI.deleteCompany(company._id);
      toast.success('Company deleted');
      setSuccessMessage('');
      await fetchCompanies();
    } catch (error) {
      toast.error(error || 'Failed to delete company');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Company Management</h1>
          <p className="text-gray-500 mt-1">Manage all companies</p>
        </div>
        <button
          onClick={() => navigate('/admin/company/create')}
          className="mt-4 md:mt-0 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create Company
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {successMessage && (
          <div className="mx-6 mt-6 rounded-lg bg-green-50 text-green-700 px-4 py-3 text-sm">
            {successMessage}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-52">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Company Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Logos
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact Person
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {companies.map((company) => (
                  <tr key={company._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{company.companyName || '-'}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="text-[10px] uppercase text-gray-400">Logo 1</span>
                          <img
                            src={defaultLogo1}
                            alt="Default AP logo"
                            className="h-10 w-auto max-w-[72px] object-contain rounded border border-gray-100 bg-white"
                          />
                        </div>
                        <div className="flex flex-col items-center gap-0.5">
                          <span className="text-[10px] uppercase text-gray-400">Logo 2</span>
                          <Logo2Thumb
                            key={`${company._id}-${company.companyLogoUrl || ''}`}
                            url={company.companyLogoDisplayUrl || company.companyLogoUrl}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{company.contactPersonName || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{company.contactEmail || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {company.createdAt ? new Date(company.createdAt).toLocaleString() : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${company.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {company.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/companies/${company._id}`)}
                          className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCompany(company)}
                          disabled={deletingId === company._id}
                          className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-60"
                        >
                          {deletingId === company._id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!companies.length && (
              <div className="text-center py-12 text-gray-500">No companies found.</div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminCompaniesPage;
