import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  onConfirm,
  onCancel
}: ConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCancel}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          {/* Dialog Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="bg-white w-full max-w-[400px] rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.15)] overflow-hidden border border-gray-100 relative z-10 p-6 flex flex-col items-center text-center"
          >
            {/* Warning Icon */}
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <AlertTriangle className="text-red-500" size={24} />
            </div>

            {/* Title */}
            <h3 className="text-[17px] font-bold text-gray-900 mb-1.5">{title}</h3>

            {/* Message */}
            <p className="text-[13px] text-gray-500 leading-relaxed mb-6">{message}</p>

            {/* Buttons */}
            <div className="flex w-full gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 h-[42px] border border-gray-200 hover:bg-gray-50 active:bg-gray-100 text-gray-700 text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {cancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="flex-1 h-[42px] bg-red-500 hover:bg-red-600 active:bg-red-700 text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                {confirmText}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
