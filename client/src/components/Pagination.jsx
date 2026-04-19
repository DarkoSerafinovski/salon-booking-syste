import React from "react";

const Pagination = ({ meta, onPageChange }) => {
  if (!meta || meta.last_page <= 1) return null;

  const { current_page, last_page } = meta;

  const pageNumbers = [];
  for (let i = 1; i <= last_page; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="mt-12 flex justify-center flex-wrap gap-2">
      <button
        disabled={current_page === 1}
        onClick={() => onPageChange(current_page - 1)}
        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
          ${
            current_page === 1
              ? "opacity-30 cursor-not-allowed bg-white text-gray-400"
              : "bg-white text-gray-500 hover:bg-pink-50 cursor-pointer"
          }`}
      >
        &laquo; Prethodna
      </button>

      {pageNumbers.map((page) => (
        <button
          key={page}
          disabled={page === current_page}
          onClick={() => onPageChange(page)}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
            ${
              page === current_page
                ? "bg-pink-800 text-white shadow-md cursor-default"
                : "bg-white text-gray-500 hover:bg-pink-50 cursor-pointer"
            }
          `}
        >
          {page}
        </button>
      ))}

      <button
        disabled={current_page === last_page}
        onClick={() => onPageChange(current_page + 1)}
        className={`px-4 py-2 rounded-xl text-sm font-bold transition-all
          ${
            current_page === last_page
              ? "opacity-30 cursor-not-allowed bg-white text-gray-400"
              : "bg-white text-gray-500 hover:bg-pink-50 cursor-pointer"
          }`}
      >
        Sledeća &raquo;
      </button>
    </div>
  );
};

export default Pagination;
