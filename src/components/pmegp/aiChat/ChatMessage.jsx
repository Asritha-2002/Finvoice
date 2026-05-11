import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const bubbleBase =
  'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm border';

/**
 * Markdown renderer for assistant replies.
 * Maps AI-generated `# heading`, `**bold**`, `* item`, etc. into styled
 * elements so users see formatted output instead of raw `#` / `*` symbols.
 * User messages are NOT passed through markdown — they're shown as plain
 * pre-wrapped text since the user typed them literally.
 */
const markdownComponents = {
  h1: (props) => <h1 className="text-base font-bold mt-3 mb-2 first:mt-0" {...props} />,
  h2: (props) => <h2 className="text-base font-bold mt-3 mb-2 first:mt-0" {...props} />,
  h3: (props) => <h3 className="text-sm font-bold mt-3 mb-2 first:mt-0" {...props} />,
  h4: (props) => <h4 className="text-sm font-semibold mt-2 mb-1 first:mt-0" {...props} />,
  h5: (props) => <h5 className="text-sm font-semibold mt-2 mb-1 first:mt-0" {...props} />,
  h6: (props) => <h6 className="text-sm font-semibold mt-2 mb-1 first:mt-0" {...props} />,
  p: (props) => <p className="mb-2 last:mb-0" {...props} />,
  ul: (props) => <ul className="list-disc pl-5 my-2 space-y-1" {...props} />,
  ol: (props) => <ol className="list-decimal pl-5 my-2 space-y-1" {...props} />,
  li: (props) => <li className="leading-relaxed" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  em: (props) => <em className="italic" {...props} />,
  blockquote: (props) => (
    <blockquote className="border-l-4 border-gray-300 pl-3 italic text-gray-700 my-2" {...props} />
  ),
  code: ({ inline, className, children, ...props }) =>
    inline ? (
      <code
        className="bg-gray-100 text-gray-800 px-1 py-0.5 rounded text-[0.85em] font-mono"
        {...props}
      >
        {children}
      </code>
    ) : (
      <pre className="bg-gray-100 text-gray-800 p-3 rounded-lg overflow-x-auto my-2 text-xs font-mono">
        <code className={className} {...props}>
          {children}
        </code>
      </pre>
    ),
  a: (props) => (
    <a
      className="text-purple-700 underline hover:text-purple-900"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),
  hr: () => <hr className="my-3 border-gray-200" />,
  table: (props) => (
    <div className="overflow-x-auto my-2">
      <table className="min-w-full text-xs border border-gray-200" {...props} />
    </div>
  ),
  thead: (props) => <thead className="bg-gray-50" {...props} />,
  th: (props) => (
    <th className="border border-gray-200 px-2 py-1 text-left font-semibold" {...props} />
  ),
  td: (props) => <td className="border border-gray-200 px-2 py-1 align-top" {...props} />,
};

const ChatMessage = ({ role, content }) => {
  const isUser = role === 'user';
  const text = String(content ?? '');
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={
          isUser
            ? `${bubbleBase} bg-gray-900 text-white border-gray-900 whitespace-pre-wrap`
            : `${bubbleBase} bg-white text-gray-900 border-gray-200`
        }
      >
        {isUser ? (
          text
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {text}
          </ReactMarkdown>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
