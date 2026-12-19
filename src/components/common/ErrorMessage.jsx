import { AlertCircle } from 'lucide-react';

function ErrorMessage({ title = 'אופס, משהו השתבש', message, onRetry }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
        <div className="flex-1">
          <p className="text-red-800 font-bold">{title}</p>
          {message && <p className="text-red-600 text-sm mt-1">{message}</p>}
          {onRetry && (
            <button onClick={onRetry} className="text-red-700 text-sm font-bold mt-2 hover:underline">
              לנסות שוב
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ErrorMessage;
