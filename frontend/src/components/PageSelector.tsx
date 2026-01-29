import { useWatermarkStore } from '../stores/watermarkStore';

export function PageSelector() {
  const pdfInfo = useWatermarkStore((s) => s.pdfInfo);
  const currentPage = useWatermarkStore((s) => s.currentPage);
  const setCurrentPage = useWatermarkStore((s) => s.setCurrentPage);
  const config = useWatermarkStore((s) => s.config);
  const togglePage = useWatermarkStore((s) => s.togglePage);
  const selectAllPages = useWatermarkStore((s) => s.selectAllPages);
  const deselectAllPages = useWatermarkStore((s) => s.deselectAllPages);

  if (!pdfInfo) return null;

  const pages = Array.from({ length: pdfInfo.pageCount }, (_, i) => i + 1);
  const selectedPages = config.pages;
  const allSelected = selectedPages.length === 0; // Empty means all pages

  return (
    <div className="bg-white border-t border-gray-200 px-4 py-3">
      <div className="flex items-center gap-4">
        {/* Page navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage <= 1}
            className="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ◀
          </button>
          <span className="text-sm">
            {currentPage} / {pdfInfo.pageCount}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(pdfInfo.pageCount, currentPage + 1))}
            disabled={currentPage >= pdfInfo.pageCount}
            className="px-2 py-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ▶
          </button>
        </div>

        <div className="h-6 w-px bg-gray-300" />

        {/* Page selection */}
        <div className="flex items-center gap-2 flex-1 overflow-x-auto">
          <span className="text-sm text-gray-600 whitespace-nowrap">워터마크 적용:</span>

          <button
            onClick={allSelected ? selectAllPages : deselectAllPages}
            className={`px-2 py-1 text-xs rounded whitespace-nowrap ${
              allSelected ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            전체
          </button>

          <div className="flex gap-1 overflow-x-auto">
            {pages.map((page) => {
              const isSelected = allSelected || selectedPages.includes(page);
              const isCurrent = page === currentPage;

              return (
                <button
                  key={page}
                  onClick={() => {
                    if (allSelected) {
                      // If "all" is selected, switch to individual selection
                      selectAllPages();
                    }
                    togglePage(page);
                  }}
                  onDoubleClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 text-xs rounded flex items-center justify-center ${
                    isSelected
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700'
                  } ${isCurrent ? 'ring-2 ring-blue-300' : ''}`}
                  title={`페이지 ${page} (더블클릭으로 이동)`}
                >
                  {page}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
