export function LoadingIndicator() {
  return (
    <div className="flex items-start gap-3 max-w-3xl" aria-label="Loading response">
      <div className="w-8 h-8 rounded-full bg-navy-700 flex items-center justify-center flex-shrink-0">
        <span className="text-white text-xs font-bold">AI</span>
      </div>
      <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1.5 items-center h-5">
          <span className="w-2 h-2 rounded-full bg-navy-400 animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2 h-2 rounded-full bg-navy-400 animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2 h-2 rounded-full bg-navy-400 animate-bounce" />
        </div>
      </div>
    </div>
  );
}
