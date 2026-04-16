import { useState } from "react";
import { api } from "../services/api";

function Pagination({ pagination, onPageChange }) {
  const { page, pages, total } = pagination;
  const [inputPage, setInputPage] = useState("");

  if (pages <= 1) return null;

  const handleGo = () => {
    const p = parseInt(inputPage);
    if (p >= 1 && p <= pages) {
      onPageChange(p);
      setInputPage("");
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 px-1">
      <p className="text-sm text-slate-500">
        Showing page <span className="font-semibold">{page}</span> of{" "}
        <span className="font-semibold">{pages}</span> ({total} total)
      </p>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 cursor-pointer bg-white transition-colors"
        >
          Prev
        </button>

        {Array.from({ length: Math.min(pages, 5) }, (_, i) => {
          let pageNum;
          if (pages <= 5) {
            pageNum = i + 1;
          } else if (page <= 3) {
            pageNum = i + 1;
          } else if (page >= pages - 2) {
            pageNum = pages - 4 + i;
          } else {
            pageNum = page - 2 + i;
          }

          return (
            <button
              key={pageNum}
              onClick={() => onPageChange(pageNum)}
              className={`w-8 h-8 text-sm rounded-lg cursor-pointer border-none transition-colors ${
                pageNum === page
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pages}
          className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-slate-50 cursor-pointer bg-white transition-colors"
        >
          Next
        </button>

        <div className="flex items-center gap-1 ml-2">
          <input
            type="number"
            min={1}
            max={pages}
            value={inputPage}
            onChange={(e) => setInputPage(e.target.value)}
            placeholder="Go to"
            className="w-16 px-2 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleGo}
            className="px-3 py-1.5 text-sm bg-slate-100 rounded-lg hover:bg-slate-200 cursor-pointer border-none transition-colors"
          >
            Go
          </button>
        </div>
      </div>
    </div>
  );
}

export default Pagination;
