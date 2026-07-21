import React from 'react';
import { X, CheckCircle, HelpCircle, Sliders } from 'lucide-react';
import { Slider } from '../types';

interface ViewModalProps {
  slider: Slider | null;
  onClose: () => void;
  onToggleStatus: (id: string) => void;
}

export default function ViewModal({
  slider,
  onClose,
  onToggleStatus
}: ViewModalProps) {
  if (!slider) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      {/* Backdrop click close */}
      <div className="absolute inset-0" onClick={onClose}></div>

      {/* Modal Container */}
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden relative z-10 border border-[#DADADA]">
        {/* Top bar with image details */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] bg-gray-50">
          <div className="flex items-center gap-2">
            <Sliders size={18} className="text-[#4565F4]" />
            <h3 className="text-[16px] font-semibold text-[#222]">Slider Details</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-200 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal content */}
        <div className="p-6 space-y-6">
          {/* Main Image Banner */}
          <div className="w-full h-[250px] bg-gray-100 rounded-md overflow-hidden border border-[#E5E5E5]">
            <img
              src={slider.imageUrl}
              alt={slider.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Slider properties */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50/50 p-4 rounded-md border border-gray-100">
            <div className="space-y-4">
              <div>
                <span className="block text-[12px] text-[#666] font-medium uppercase tracking-wider mb-0.5">Slider Name</span>
                <span className="text-[15px] font-semibold text-[#222]">{slider.name}</span>
              </div>

              <div>
                <span className="block text-[12px] text-[#666] font-medium uppercase tracking-wider mb-1">Status</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(slider.id)}
                    className="relative w-[34px] h-[20px] rounded-full transition-colors duration-200 outline-none cursor-pointer flex items-center"
                    style={{
                      backgroundColor: slider.status ? '#15C75A' : '#4565F4'
                    }}
                  >
                    <span
                      className="absolute w-[14px] h-[14px] bg-white rounded-full shadow-xs transition-all"
                      style={{
                        left: slider.status ? 'calc(100% - 17px)' : '3px'
                      }}
                    />
                  </button>
                  <span className="text-[14px] font-semibold">
                    {slider.status ? (
                      <span className="text-[#15C75A]">Active</span>
                    ) : (
                      <span className="text-[#4565F4]">Inactive</span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-l border-gray-200/60 pl-6">
              <div>
                <span className="block text-[12px] text-[#666] font-medium uppercase tracking-wider mb-0.5">Slider ID</span>
                <span className="text-[13px] font-mono font-medium text-gray-500">{slider.id}</span>
              </div>
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
}
