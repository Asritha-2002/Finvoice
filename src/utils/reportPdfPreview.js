import apiClient from '../api/apiClient';

const PDF_PREVIEW_TIMEOUT_MS = 120000;

/** Cloud / SAS URLs from the reports list — load PDF directly (avoids multi-MB API + dev proxy). */
export function isHostedReportPdfUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('http')) return false;
  return (
    url.includes('blob.core.windows.net') ||
    url.includes('r2.cloudflarestorage.com') ||
    /[?&](sig|Signature|X-Amz-Signature)=/i.test(url)
  );
}

/**
 * Preview URL for admin / company_admin report viewer.
 * Prefer presigned storage URL; fall back to authenticated API stream.
 */
export async function resolveAdminReportPdfPreviewUrl(report) {
  const direct = report?.pdf_file_url;
  if (isHostedReportPdfUrl(direct)) {
    return direct;
  }
  if (!report?._id) {
    throw new Error('Report id is missing');
  }
  return fetchAdminReportPdfPreviewUrl(report._id);
}

async function parseBlobErrorMessage(blob) {
  if (!(blob instanceof Blob)) return 'Invalid PDF response';
  try {
    const text = await blob.text();
    if (!text) return 'Empty PDF response (try refreshing the page)';
    const parsed = JSON.parse(text);
    return parsed.error || parsed.message || 'PDF not available';
  } catch {
    return 'Server did not return a valid PDF';
  }
}

export async function responseToPdfBlob(data, contentType) {
  let blob =
    data instanceof Blob
      ? data
      : new Blob([data], { type: contentType || 'application/pdf' });

  if (blob.size < 5) {
    throw new Error(await parseBlobErrorMessage(blob));
  }

  const header = await blob.slice(0, 5).text();
  if (!header.startsWith('%PDF')) {
    throw new Error(await parseBlobErrorMessage(blob));
  }

  if (!blob.type || blob.type === 'application/octet-stream') {
    blob = new Blob([blob], { type: 'application/pdf' });
  }

  return blob;
}

export async function blobToPdfObjectUrl(data, contentType) {
  const blob = await responseToPdfBlob(data, contentType);
  return URL.createObjectURL(blob);
}

export function revokePdfObjectUrl(url) {
  if (url && String(url).startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

/**
 * Admin report PDF preview — bypasses browser cache (avoids 304 empty body).
 */
export async function fetchAdminReportPdfPreviewUrl(reportId) {
  const response = await apiClient.get(`/admin-reports/${reportId}/pdf`, {
    responseType: 'blob',
    timeout: PDF_PREVIEW_TIMEOUT_MS,
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
    params: { inline: 'true', _t: Date.now() },
    headers: {
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
    },
  });

  const contentType = response.headers?.['content-type'] || 'application/pdf';
  return blobToPdfObjectUrl(response.data, contentType);
}

export async function fetchAdminReportPdfBlob(reportId, report) {
  if (report && isHostedReportPdfUrl(report.pdf_file_url)) {
    const res = await fetch(report.pdf_file_url, { credentials: 'omit' });
    if (!res.ok) {
      throw new Error(`Failed to download PDF (${res.status})`);
    }
    return responseToPdfBlob(await res.blob(), res.headers.get('content-type'));
  }

  const response = await apiClient.get(`/admin-reports/${reportId}/pdf`, {
    responseType: 'blob',
    timeout: PDF_PREVIEW_TIMEOUT_MS,
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
    params: { _t: Date.now() },
    headers: {
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
    },
  });

  const contentType = response.headers?.['content-type'] || 'application/pdf';
  return responseToPdfBlob(response.data, contentType);
}
