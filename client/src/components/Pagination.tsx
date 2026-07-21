import React, { useState } from 'react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange
}: PaginationProps) {
  const [jumpVal, setJumpVal] = useState('');

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(jumpVal, 10);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      onPageChange(pageNum);
      setJumpVal('');
    }
  };

  // Generate page numbers, up to totalPages
  const getPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="mt-8 py-4 sm:py-0 sm:h-[90px] border border-[#E5E5E5] bg-white rounded-[4px] px-4 sm:px-5 flex flex-col sm:flex-row gap-4 items-center justify-between select-none">
      {/* Left: 1/20 Pages + Jump Input */}
      <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
        <span className="text-[13px] sm:text-[14px] font-medium text-[#333333]">
          {currentPage}/{totalPages} Pages
        </span>

        <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
          <input
            type="text"
            placeholder={String(currentPage).padStart(2, '0')}
            value={jumpVal}
            onChange={(e) => setJumpVal(e.target.value)}
            className="w-[50px] sm:w-[56px] h-[36px] sm:h-[40px] border border-[#D9D9D9] rounded-[4px] text-center text-[13px] sm:text-[14px] font-medium text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] transition-colors"
          />
          <button
            type="submit"
            className="h-[36px] sm:h-[40px] px-3.5 sm:px-4 bg-[#4565F4] hover:bg-[#3251dc] text-white rounded-[4px] text-[13px] sm:text-[14px] font-semibold transition-colors cursor-pointer"
          >
            Jump
          </button>
        </form>
      </div>

      {/* Right: Prev, Pages, Next */}
      <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
        {/* Previous Button */}
        <button
          onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`text-[13px] sm:text-[14px] font-semibold px-2 py-1 transition-colors ${
            currentPage === 1
              ? 'text-[#999999] cursor-not-allowed'
              : 'text-[#4565F4] hover:text-[#3251dc] cursor-pointer'
          }`}
        >
          &lt;&lt; Prev
        </button>

        {/* Page Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {getPageNumbers().map((pageNum) => {
            const isActive = pageNum === currentPage;
            const displayNum = String(pageNum).padStart(2, '0');
            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`w-[40px] sm:w-[56px] h-[36px] sm:h-[48px] rounded-[4px] text-[13px] sm:text-[14px] font-semibold flex items-center justify-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#4565F4] text-white shadow-xs'
                    : 'bg-white border border-[#D9D9D9] text-[#333333] hover:bg-gray-50'
                }`}
              >
                {displayNum}
              </button>
            );
          })}
        </div>

        {/* Next Button */}
        <button
          onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`text-[13px] sm:text-[14px] font-semibold px-2 py-1 transition-colors ${
            currentPage === totalPages
              ? 'text-[#999999] cursor-not-allowed'
              : 'text-[#4565F4] hover:text-[#3251dc] cursor-pointer'
          }`}
        >
          Next &gt;&gt;
        </button>
      </div>
    </div>
  );
}
