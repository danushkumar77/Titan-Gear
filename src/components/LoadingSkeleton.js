export default function LoadingSkeleton({ variant = 'card', count = 1 }) {
  const renderSkeleton = () => {
    switch (variant) {
      case 'card':
        return (
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4 bg-white dark:bg-slate-900/50 flex flex-col gap-4 animate-pulse">
            <div className="w-full aspect-square bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/3"></div>
            <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
            <div className="flex justify-between items-center mt-2">
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/3"></div>
            </div>
          </div>
        );
      
      case 'table':
        return (
          <div className="w-full flex flex-col gap-3 py-4 animate-pulse">
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
            <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-lg w-full"></div>
          </div>
        );
      
      case 'detail':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 animate-pulse">
            <div className="w-full aspect-square bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            <div className="flex flex-col gap-6">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/6"></div>
              <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
              <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
              <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
              <div className="flex gap-4 mt-4">
                <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/2"></div>
                <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/2"></div>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <span key={index} className="contents">
          {renderSkeleton()}
        </span>
      ))}
    </>
  );
}
