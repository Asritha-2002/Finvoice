import { useEffect, useState } from 'react';
import { Upload, RefreshCw, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/layouts';
import api from '../../api/apiClient';

const AdminApIdpPdfUploadPage = () => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [doc, setDoc] = useState(null);
  const [file, setFile] = useState(null);

  const loadStatus = async () => {
    setStatusLoading(true);
    try {
      const res = await api.get('/ap-idp-ai/knowledge/status');
      setDoc(res?.data?.document || null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load AP IDP knowledge status');
    } finally {
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uploadPdf = async () => {
    if (!file) {
      toast.error('Please select a PDF file');
      return;
    }
    setUploading(true);
    setProcessing(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/ap-idp-ai/knowledge/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDoc(res?.data?.document || null);
      toast.success('PDF uploaded. Processing started.');
    } catch (err) {
      const apiMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        'Upload failed';
      toast.error(apiMsg);
    } finally {
      setUploading(false);
      // Ingest may still be running server-side; keep processing=true until status says ready/failed.
      await loadStatus();
      setProcessing(false);
    }
  };

  const status = doc?.status || 'missing';
  const badge =
    status === 'ready'
      ? 'bg-green-100 text-green-700'
      : status === 'processing'
        ? 'bg-amber-100 text-amber-800'
        : status === 'failed'
          ? 'bg-red-100 text-red-700'
          : 'bg-gray-100 text-gray-700';

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-6 h-6 text-purple-700" />
                AP IDP 4.0 PDF Upload
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Upload a single global AP IDP 4.0 PDF. It is processed once (extract → chunk → embed) and then used for AI chat.
              </p>
            </div>
            <button
              type="button"
              onClick={loadStatus}
              disabled={statusLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${statusLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badge}`}>
              Status: {status}
            </span>
            {doc?.stats?.chunkCount != null && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                Chunks: {doc.stats.chunkCount}
              </span>
            )}
            {doc?.stats?.pages != null && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                Pages: {doc.stats.pages}
              </span>
            )}
          </div>

          {status === 'failed' && (
            <div className="mt-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {doc?.error || 'Processing failed.'}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Select AP IDP 4.0 PDF</label>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm"
            />
            {file && (
              <p className="mt-2 text-xs text-gray-600">
                Selected: <span className="font-mono">{file.name}</span> • {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={uploadPdf}
              disabled={uploading || !file}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading…' : 'Upload & Process'}
            </button>

            {processing && (
              <span className="text-sm text-gray-600">Processing may take a few minutes depending on PDF size.</span>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminApIdpPdfUploadPage;
