interface FullScreenLoaderProps {
  message?: string;
}

const FullScreenLoader = ({
  message = "Please wait...",
}: FullScreenLoaderProps) => {
  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white/40 backdrop-blur-sm"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-gray-300 border-t-[#B88E2F]" />
        <p className="text-sm font-medium text-gray-800">{message}</p>
      </div>
    </div>
  );
};

export default FullScreenLoader;
