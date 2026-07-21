import React from 'react';
import { motion } from 'motion/react';
import { Slider } from '../types';
import { useConfirm } from '../context/ConfirmContext';

interface SliderCardProps {
  key?: string;
  slider: Slider;
  onToggleStatus: (id: string) => void;
  onToggleCheck: (id: string) => void;
  onView: (slider: Slider) => void;
  onDelete: (id: string) => void;
}

export default function SliderCard({
  slider,
  onToggleStatus,
  onToggleCheck,
  onView,
  onDelete
}: SliderCardProps) {
  const { confirm } = useConfirm();
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className={`slider-card flex flex-col relative overflow-hidden transition-all duration-250 ${
        slider.checked 
          ? 'ring-2 ring-[#4565F4]/60 shadow-[0_0_15px_rgba(69,101,244,0.2)]' 
          : ''
      }`}
      id={`slider-card-${slider.id}`}
    >
      {/* Blue inner gradient overlay over the FULL card when checked */}
      {slider.checked && (
        <div className="absolute inset-0 bg-gradient-to-br from-[#4565F4]/5 via-transparent to-[#4565F4]/10 pointer-events-none z-5 transition-opacity duration-200"></div>
      )}

      {/* Absolute Checkbox Top Right - 18x18 */}
      <div className="absolute top-2 right-2 z-10">
        <label className="relative flex items-center justify-center cursor-pointer">
          <input
            type="checkbox"
            checked={!!slider.checked}
            onChange={() => onToggleCheck(slider.id)}
            className="sr-only peer"
            id={`checkbox-${slider.id}`}
          />
          <div className="w-[18px] h-[18px] bg-white/95 backdrop-blur-xs border border-[#DADADA] rounded-[3px] flex items-center justify-center transition-all peer-checked:bg-[#4565F4] peer-checked:border-[#4565F4]">
            <svg
              className={`w-3 h-3 text-white transition-opacity ${slider.checked ? 'opacity-100' : 'opacity-0'}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
        </label>
      </div>

      {/* Card Image - Height 132px, object-fit cover */}
      <div className="relative w-full h-[132px] overflow-hidden bg-gray-100">
        <img
          src={slider.imageUrl}
          alt={slider.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
        />
        {/* Subtle dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent pointer-events-none"></div>
      </div>

      {/* Card Content - Padding 16px, Row spacing 12px */}
      <div className={`slider-content p-4 flex-1 flex flex-col justify-between transition-colors duration-200 ${
        slider.checked ? 'bg-[#4565F4]/5' : 'bg-white'
      }`}>
        <div className="space-y-3">
          {/* Row 1: Name & Value */}
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-normal text-[#333333]">Name</span>
            <span className="text-[14px] font-semibold text-[#333333] truncate max-w-[180px]" title={slider.name}>
              {slider.name}
            </span>
          </div>

          {/* Row 2: Status & Switch */}
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-normal text-[#333333]">Status</span>
            
            {/* Custom switch toggle matching the design: width 28px, height 16px */}
            <button
              type="button"
              onClick={() => onToggleStatus(slider.id)}
              className={`relative w-[28px] h-[16px] rounded-full transition-colors duration-200 outline-none cursor-pointer flex items-center`}
              style={{
                backgroundColor: slider.status ? '#15C75A' : '#4565F4'
              }}
              id={`switch-${slider.id}`}
            >
              {/* Sliding Dot */}
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute w-[10px] h-[10px] bg-white rounded-full shadow-xs"
                style={{
                  left: slider.status ? 'calc(100% - 13px)' : '3px'
                }}
              />
            </button>
          </div>
        </div>

        {/* Row 3: Action Links - View | Delete */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <span className="text-[14px] font-normal text-[#333333]">Action</span>
          <div className="flex items-center gap-3 text-[14px] font-semibold">
            <button
              onClick={() => onView(slider)}
              className="text-[#153B74] hover:underline cursor-pointer"
              id={`view-btn-${slider.id}`}
            >
              View
            </button>
            <span className="text-[#999] font-normal">|</span>
            <button
              onClick={async () => {
                const isConfirmed = await confirm({
                  title: 'Delete Slider',
                  message: `Are you sure you want to delete the slider "${slider.name}"?`
                });
                if (isConfirmed) {
                  onDelete(slider.id);
                }
              }}
              className="text-[#F44336] hover:underline cursor-pointer"
              id={`delete-btn-${slider.id}`}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
