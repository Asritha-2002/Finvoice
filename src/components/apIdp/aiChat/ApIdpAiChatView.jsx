import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, ChevronDown, ChevronUp } from 'lucide-react';
import api, { REPORT_HEAVY_TIMEOUT } from '../../../api/apiClient';
import ChatComposer from '../../pmegp/aiChat/ChatComposer';
import ChatThread from '../../pmegp/aiChat/ChatThread';
import ChatEmptyState from './ChatEmptyState';
import ChatSuggestions from './ChatSuggestions';

/** apiClient rejects with a plain string (see response interceptor), not an AxiosError. */
function apiErrorMessage(err, fallback = 'Failed to get AI response') {
  if (typeof err === 'string' && err.trim()) return err;
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  );
}

/**
 * Shared AP IDP AI chat UI (wrapped by ClientLayout or public chrome).
 * @param {string} generatePath — "Back to form" target (logged-in vs `/schemes/ap-idp`).
 */
const ApIdpAiChatView = ({ generatePath }) => {
  const location = useLocation();
  const apIdpForm = location.state?.apIdpForm || null;

  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastError, setLastError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  /** Fixed scroll-to-top: same vertical line as composer row, flush right of viewport; hidden at page top */
  const [showScrollTopFab, setShowScrollTopFab] = useState(false);
  const [scrollTopFabBottom, setScrollTopFabBottom] = useState(16);

  const composerRowRef = useRef(null);

  const missingForm = !apIdpForm;

  const SCROLL_TOP_THRESHOLD_PX = 48;
  const updateScrollTopFabPosition = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (window.scrollY <= SCROLL_TOP_THRESHOLD_PX) {
      setShowScrollTopFab(false);
      return;
    }
    const row = composerRowRef.current;
    if (!row) {
      setScrollTopFabBottom(16);
      setShowScrollTopFab(true);
      return;
    }
    const r = row.getBoundingClientRect();
    const margin = 8;
    const bottom = Math.max(margin, window.innerHeight - r.bottom);
    setScrollTopFabBottom(bottom);
    setShowScrollTopFab(true);
  }, []);

  useEffect(() => {
    updateScrollTopFabPosition();
    window.addEventListener('scroll', updateScrollTopFabPosition, { passive: true });
    window.addEventListener('resize', updateScrollTopFabPosition);
    return () => {
      window.removeEventListener('scroll', updateScrollTopFabPosition);
      window.removeEventListener('resize', updateScrollTopFabPosition);
    };
  }, [updateScrollTopFabPosition]);

  useEffect(() => {
    const row = composerRowRef.current;
    if (!row || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => updateScrollTopFabPosition());
    ro.observe(row);
    return () => ro.disconnect();
  }, [updateScrollTopFabPosition, messages.length, showSuggestions, missingForm]);

  const canSend = useMemo(() => {
    return !missingForm && !isLoading && !!String(draft || '').trim();
  }, [missingForm, isLoading, draft]);

  const send = async (override) => {
    const isPreset = !!(override && override.questionText);
    const question = isPreset
      ? String(override.questionText || '').trim()
      : String(draft || '').trim();
    const display = isPreset
      ? String(override.displayText || override.questionText || '').trim()
      : question;

    if (!question) return;
    if (missingForm || isLoading) return;
    if (!isPreset && !canSend) return;

    if (!isPreset) setDraft('');
    setLastError(null);

    const userMsg = { id: `u_${Date.now()}`, role: 'user', content: display };
    setMessages((m) => [...m, userMsg]);
    setIsLoading(true);
    try {
      const res = await api.post(
        '/ap-idp-ai/chat',
        { question, apIdpForm },
        { timeout: REPORT_HEAVY_TIMEOUT },
      );
      const answer = res?.data?.answer || res?.data?.data?.answer || res?.data?.message;
      const aiMsg = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: String(answer || 'No answer returned.'),
      };
      setMessages((m) => [...m, aiMsg]);
    } catch (err) {
      const msg = apiErrorMessage(err);
      setLastError(msg);
      if (!isPreset) setDraft(question);
      setMessages((m) => [
        ...m,
        { id: `e_${Date.now()}`, role: 'assistant', content: `Error: ${msg}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickPreset = (preset) => {
    if (!preset) return;
    send({ questionText: preset.prompt, displayText: preset.heading });
  };

  const clear = () => {
    setMessages([]);
    setLastError(null);
    setDraft('');
  };

  return (
    <div className="bg-white flex-1 min-h-0 flex flex-col w-full max-w-5xl mx-auto rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-gray-200 bg-white">
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-gray-900 truncate">AP IDP AI Chat</h1>
          <p className="text-xs text-gray-600">
            Answers use the Finvois AP IDP 4.0 knowledge base plus the details you submitted in your AP IDP form.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSuggestions((s) => !s)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-gray-900 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
            aria-expanded={showSuggestions}
          >
            {showSuggestions ? (
              <>
                Hide suggestions <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                Show suggestions <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
          <Link
            to={generatePath}
            className="text-sm font-semibold text-gray-700 hover:text-gray-900 underline"
          >
            Back to form
          </Link>
          <button
            type="button"
            onClick={clear}
            className="text-sm font-semibold text-gray-700 hover:text-gray-900 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition"
          >
            Clear
          </button>
        </div>
      </div>

      {showSuggestions && (
        <ChatSuggestions onPick={handlePickPreset} disabled={missingForm || isLoading} />
      )}

      {!messages.length ? (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <ChatEmptyState missingForm={missingForm} apIdpFormPath={generatePath} />
        </div>
      ) : (
        <ChatThread messages={messages} isLoading={isLoading} />
      )}

      {lastError && (
        <div className="px-4 sm:px-6 py-2 text-xs text-red-700 bg-red-50 border-t border-red-100">
          {lastError}
        </div>
      )}

      <ChatComposer
        ref={composerRowRef}
        value={draft}
        onChange={setDraft}
        onSend={send}
        disabled={missingForm || isLoading}
        placeholder="Ask about AP IDP 4.0"
      />

      {showScrollTopFab
        ? createPortal(
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="fixed z-[60] right-4 h-11 w-11 rounded-full border border-gray-200 bg-white shadow-lg text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-200"
              style={{ bottom: scrollTopFabBottom }}
              aria-label="Scroll to top"
              title="Scroll to top"
            >
              <ArrowUp className="w-5 h-5" />
            </button>,
            document.body,
          )
        : null}
    </div>
  );
};

export default ApIdpAiChatView;
