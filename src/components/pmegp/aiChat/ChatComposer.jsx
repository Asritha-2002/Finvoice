import { forwardRef, useEffect, useRef } from 'react';

const ChatComposer = forwardRef(function ChatComposer(
  { value, onChange, onSend, disabled, placeholder = 'Ask about PMEGP Scheme' },
  forwardedRef,
) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!disabled) textareaRef.current?.focus();
  }, [disabled]);

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (disabled || !String(value || '').trim()) return;
      onSend?.();
    }
  };

  return (
    <div className="border-t border-gray-200 bg-white p-3 sm:p-4">
      <div ref={forwardedRef} className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder={placeholder}
          className="flex-1 resize-none rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-400"
          disabled={disabled}
        />
        <button
          type="button"
          onClick={onSend}
          disabled={disabled || !String(value || '').trim()}
          className="rounded-xl bg-gray-900 text-white px-4 py-2 text-sm font-semibold shrink-0 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-800 transition"
        >
          Send
        </button>
      </div>
      <p className="mt-2 text-[11px] text-gray-500">
        Enter to send • Shift+Enter for a new line
      </p>
    </div>
  );
});

export default ChatComposer;
