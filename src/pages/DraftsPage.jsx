import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Card, Loading } from '../components/common';
import { useAuth } from '../hooks';
import finvoisLogo from '../assets/finvois.png';
import UserSidebarDrawer from '../components/common/UserSidebarDrawer';
import { Menu, FileStack, User as UserIcon, Trash2, Pencil, CheckCircle2, Clock3 } from 'lucide-react';
import {
  deleteDraftV2,
  fetchDrafts,
  selectDrafts,
  selectDraftsLoading,
  updateDraftV2,
} from '../store/slices/draftSlice';
import { setFormData } from '../store/slices/reportSlice';
import PaymentModal from '../components/common/PaymentModal';

const DraftsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const drafts = useSelector(selectDrafts);
  const loading = useSelector(selectDraftsLoading);

  const [formTypeFilter, setFormTypeFilter] = useState('');
  const [paymentDraft, setPaymentDraft] = useState(null);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const KNOWN_FORM_TYPES = useMemo(() => ([
    'frcc1',
    'frcc2',
    'frcc3',
    'frcc4',
    'frcc5',
    'frcc6',
    'frcc7',
    'TERM_LOAN_SERVICE_WITHOUT_STOCK',
    'TERM_LOAN_MANUFACTURING_SERVICE_WITH_STOCK',
    'TERM_LOAN_CC',
  ]), []);

  const formatFormTypeLabel = (formType) => {
    if (!formType) return '';
    const ft = String(formType);

    const explicit = {
      frcc1: 'Format CC1',
      frcc2: 'Format CC2',
      frcc3: 'Format CC3',
      frcc4: 'Format CC4',
      frcc5: 'Format CC5',
      frcc6: 'Format CC6',
      frcc7: 'Format CC7',
      TERM_LOAN_SERVICE_WITHOUT_STOCK: 'Term Loan (Service, Without Stock)',
      TERM_LOAN_MANUFACTURING_SERVICE_WITH_STOCK: 'Term Loan (Manufacturing/Service, With Stock)',
      TERM_LOAN_CC: 'Term Loan + CC',
    };

    if (explicit[ft]) return explicit[ft];

    return ft
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getAuthorisedPersonName = (formData) => {
    const general = formData?.['General Information'] || formData?.formData?.['General Information'];
    // CC1 uses i6 for authorised person
    const name =
      general?.i6 ||
      general?.['Name of Authorised Person'] ||
      general?.R5C2 || // some templates store name here
      formData?.authorisedPerson ||
      formData?.authorizedPerson ||
      null;

    const s = name ? String(name).trim() : '';
    return s.length ? s : null;
  };

  const isDraftSubmittable = (formType, formData) => {
    if (!formData || typeof formData !== 'object') return false;

    // Basic heuristics: require authorised person + a couple of key general info fields.
    const general = formData?.['General Information'] || {};
    const authorised = getAuthorisedPersonName(formData);
    if (!authorised) return false;

    // For common CC templates, these exist frequently
    const firmName = (general?.i4 || general?.R3C2 || '').toString().trim();
    const address = (general?.i7 || general?.R6C2 || '').toString().trim();
    const contact = (general?.i8 || '').toString().trim();

    // If the user filled at least the above, we consider it "ready to submit"
    return firmName.length > 1 && address.length > 5 && contact.length >= 8;
  };

  const myReportsPath =
    user?.role === 'admin' || user?.role === 'super_admin'
      ? '/admin/reports'
      : user?.role === 'agent'
        ? '/agent/reports'
        : '/reports';

  const handleLogout = () => {
    logout();
    navigate('/auth');
    toast.success('Logged out successfully');
  };

  useEffect(() => {
    dispatch(fetchDrafts({ status: 'draft' }));
  }, [dispatch]);

  const formTypes = useMemo(() => {
    const present = (drafts || []).map((d) => d.formType).filter(Boolean);
    const set = new Set([...KNOWN_FORM_TYPES, ...present]);
    return Array.from(set).sort((a, b) => formatFormTypeLabel(a).localeCompare(formatFormTypeLabel(b)));
  }, [drafts]);

  const visibleDrafts = useMemo(() => {
    if (!formTypeFilter) return drafts || [];
    return (drafts || []).filter((d) => d.formType === formTypeFilter);
  }, [drafts, formTypeFilter]);

  const handleEdit = (draft) => {
    if (!draft?.formType) return;
    dispatch(setFormData(draft.formData || {}));
    navigate(`/generate?templateId=${encodeURIComponent(draft.formType)}&draftId=${draft._id}`);
  };

  const handleDelete = async (draftId) => {
    try {
      await dispatch(deleteDraftV2(draftId)).unwrap();
      toast.success('Draft deleted');
    } catch (e) {
      toast.error(e || 'Failed to delete draft');
    }
  };

  const handleSubmit = (draft) => {
    if (!draft?.formType) return;
    // PaymentModal reads formData from Redux, so hydrate it first.
    dispatch(setFormData(draft.formData || {}));
    setPaymentDraft(draft);
  };

  const handlePaymentSuccess = async ({ report_id }) => {
    if (!paymentDraft?._id) return;
    try {
      await dispatch(updateDraftV2({
        draftId: paymentDraft._id,
        patch: { status: 'submitted', paymentStatus: 'success', reportId: report_id }
      })).unwrap();
      toast.success('Payment successful. Draft submitted.');
      setPaymentDraft(null);
      // Refresh list (show remaining drafts only)
      dispatch(fetchDrafts({ status: 'draft' }));
    } catch (e) {
      toast.error(e || 'Payment success, but failed to update draft status');
    }
  };

  if (loading) return <Loading fullScreen text="Loading drafts..." />;

  
  return (
    <div className="min-h-screen bg-gray-50 font-['Inter']">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-gray-900 hover:opacity-80 transition-opacity"
              type="button"
            >
              <img src={finvoisLogo} alt="Finvois Logo" className="h-9 w-auto" />
            </button>

            <div className="flex items-center gap-3">
              

              <button
                onClick={() => navigate(myReportsPath)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200"
                type="button"
              >
                <FileStack className="w-4 h-4 mr-2" />
                My Reports
              </button>

              <div className="hidden sm:flex items-center gap-2 text-gray-700">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-semibold">
                  {user?.name?.[0]?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                </div>
                <span className="font-medium">{user?.name || 'Guest'}</span>
              </div>
              <button
                onClick={() => setIsRightSidebarOpen((v) => !v)}
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors duration-200"
                aria-label={isRightSidebarOpen ? 'Close menu' : 'Open menu'}
                type="button"
              >
                <Menu className="w-5 h-5 text-gray-700" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <UserSidebarDrawer
        isOpen={isRightSidebarOpen}
        onClose={() => setIsRightSidebarOpen(false)}
        userName={user?.name}
        myReportsPath={myReportsPath}
        onLogout={handleLogout}
        onGenerateReport={() => navigate('/dashboard')}
      />

      <div className="p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Drafts</h1>
              <p className="text-sm text-gray-600">Manage your saved drafts.</p>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                toast.success('Select a template to start a new draft.');
                navigate('/dashboard');
              }}
            >
              Create New
            </Button>
          </div>

          <Card className="mb-6">
            <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
              <div className="text-sm font-medium text-gray-800">Filter</div>
              <div className="flex gap-3">
                <select
                  value={formTypeFilter}
                  onChange={(e) => setFormTypeFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="">All form types</option>
                  {formTypes.map((t) => (
                    <option key={t} value={t}>{formatFormTypeLabel(t)}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {visibleDrafts.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="text-gray-700 font-medium">No drafts found.</div>
              <div className="text-sm text-gray-500 mt-1">Click “Create New” to start.</div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {visibleDrafts.map((d) => (
                <Card key={d._id} className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="text-lg font-semibold text-gray-900 truncate">{d.formType}</div>
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          d.paymentStatus === 'success'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : d.paymentStatus === 'failed'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-gray-50 text-gray-700 border border-gray-200'
                        }`}>
                          {d.paymentStatus === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock3 className="w-3.5 h-3.5" />}
                          {d.paymentStatus || 'pending'}
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                        <div className="text-gray-600">
                          <span className="font-medium text-gray-900">Authorised:</span>{' '}
                          {getAuthorisedPersonName(d.formData) || <span className="text-gray-400">Not filled</span>}
                        </div>
                        <div className="text-gray-600">
                          <span className="font-medium text-gray-900">Updated:</span>{' '}
                          {new Date(d.updatedAt).toLocaleString()}
                        </div>
                      </div>

                      {!isDraftSubmittable(d.formType, d.formData) && (
                        <div className="mt-3 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                          Complete the form (General Information) to enable Submit.
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleEdit(d)}
                        className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm font-medium"
                      >
                        <Pencil className="w-4 h-4" />
                        Edit
                      </button>

                      {isDraftSubmittable(d.formType, d.formData) && (
                        <button
                          type="button"
                          onClick={() => handleSubmit(d)}
                          className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium"
                        >
                          Submit
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(d)}
                        className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <PaymentModal
            isOpen={!!paymentDraft}
            onClose={() => setPaymentDraft(null)}
            templateId={paymentDraft?.formType}
            reportTitle={null}
            initialSelections={null}
            analysisOptions={null}
            onPaymentSuccess={handlePaymentSuccess}
          />
        </div>
      </div>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/40"
            onClick={() => setDeleteTarget(null)}
            aria-label="Close delete modal"
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <div className="text-lg font-semibold text-gray-900">Delete draft?</div>
              <div className="text-sm text-gray-600 mt-1">
                This will permanently delete the draft for <span className="font-medium text-gray-900">{deleteTarget.formType}</span>.
              </div>
            </div>
            <div className="p-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm font-medium"
              >
                No
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = deleteTarget._id;
                  setDeleteTarget(null);
                  await handleDelete(id);
                }}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
              >
                Yes, delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DraftsPage;

