import { X, FileText } from 'lucide-react';

export default function ImagePreview({ files, onRemove }) {
  if (!files || files.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 p-2 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800">
      {files.map((file, index) => {
        const isImage = file.type.startsWith('image/');
        const url = isImage ? URL.createObjectURL(file) : null;

        return (
          <div
            key={index}
            className="relative flex items-center gap-2 p-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm max-w-xs"
          >
            {isImage ? (
              <img
                src={url}
                alt="Upload preview"
                className="w-12 h-12 object-cover rounded-md"
              />
            ) : (
              <div className="w-12 h-12 rounded-md bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-500">
                <FileText size={24} />
              </div>
            )}
            
            <div className="flex-1 min-w-0 pr-6">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                {file.name}
              </p>
              <p className="text-[10px] text-slate-400">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>

            <button
              type="button"
              onClick={() => onRemove(index)}
              className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 dark:bg-slate-700 dark:hover:bg-rose-950 transition"
            >
              <X size={12} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
