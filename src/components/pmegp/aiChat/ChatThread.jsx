import { useEffect, useRef } from 'react';
import ChatMessage from './ChatMessage';

const ChatThread = ({ messages, isLoading }) => {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="space-y-3 p-4 sm:p-6">
        {messages.map((m) => (
          <ChatMessage key={m.id} role={m.role} content={m.content} />
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm bg-white border border-gray-200 shadow-sm text-gray-700">
              Thinking…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default ChatThread;

