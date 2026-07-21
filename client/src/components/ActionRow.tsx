import React, { useRef, useState } from 'react';
import { ChevronDown, Upload, Trash2, AlertCircle } from 'lucide-react';
import { sliderApi, mapSlider } from '../api';
import type { Slider } from '../types';
import toast from 'react-hot-toast';

interface ActionRowProps {
  onSliderCreated: (slider: Slider) => void;
  onDeleteSelected: () => void;
  onDeleteAll: () => void;
  selectedCount: number;
}

export default function ActionRow({
  onSliderCreated,
  onDeleteSelected,
  onDeleteAll,
  selectedCount
}: ActionRowProps) {
  const [sliderName, setSliderName] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showDeleteDropdown, setShowDeleteDropdown] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle local file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Please select an image file (PNG/JPG).');
        toast.error('Please select an image file (PNG/JPG).');
        return;
      }
      setErrorMsg('');
      setSelectedFileName(file.name);
      setSelectedFile(file);
    }
  };

  // Drag and drop event handlers
  const [isDragging, setIsDragging] = useState(false);
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Please drop an image file (PNG/JPG).');
        toast.error('Please drop an image file (PNG/JPG).');
        return;
      }
      setErrorMsg('');
      setSelectedFileName(file.name);
      setSelectedFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sliderName.trim()) { setErrorMsg('Please enter a slider name.'); toast.error('Please enter a slider name.'); return; }
    if (!selectedFile) { setErrorMsg('Please choose an image file.'); toast.error('Please choose an image file.'); return; }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', sliderName.trim());
      formData.append('image', selectedFile);

      const res = await sliderApi.create(formData);
      const newSlider = mapSlider(res.data.slider);
      onSliderCreated(newSlider);

      // Reset fields
      setSliderName('');
      setSelectedFileName('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create slider';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-4 md:gap-6 mb-7">
        {/* Input: Slider Name - 193px x 48px */}
        <input
          type="text"
          placeholder="Slider Name"
          value={sliderName}
          onChange={(e) => {
            setSliderName(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
          className="w-full sm:w-[193px] h-[48px] border border-[#D9D9D9] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] transition-colors"
        />

        {/* Upload Button acting as File Picker - 193px x 48px */}
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`w-full sm:w-[193px] h-[48px] border border-[#D9D9D9] rounded-[4px] flex items-center justify-between px-4 cursor-pointer select-none transition-all ${
            isDragging ? 'border-[#4565F4] bg-blue-50/50' : 'bg-white hover:bg-gray-50'
          }`}
          title="Click or drag and drop an image file here"
        >
          <span className={`text-[14px] truncate max-w-[130px] ${selectedFileName ? 'text-[#333] font-medium' : 'text-[#999999]'}`}>
            {selectedFileName || 'Choose file..'}
          </span>
          <Upload size={16} className="text-[#999999]" />
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </div>

        {/* Submit Button - 155px x 48px */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-[155px] h-[48px] bg-[#4565F4] hover:bg-[#3251dc] active:bg-[#203fcc] text-white rounded-[4px] text-[15px] font-semibold flex items-center justify-center transition-colors shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Uploading…
            </span>
          ) : 'Submit'}
        </button>

        {/* Delete Button with Dropdown - 165px x 48px */}
        <div className="relative w-full sm:w-[165px]">
          <button
            type="button"
            onClick={() => setShowDeleteDropdown(!showDeleteDropdown)}
            className="w-full h-[48px] bg-[#102E63] hover:bg-[#0c244c] text-white rounded-[4px] px-4 flex items-center justify-between transition-colors cursor-pointer text-[15px] font-semibold"
          >
            <span>Delete</span>
            <span className="flex items-center gap-1">
              {selectedCount > 0 && (
                <span className="bg-[#F44336] text-[11px] px-1.5 py-0.5 rounded-full font-bold">
                  {selectedCount}
                </span>
              )}
              <ChevronDown size={16} className={`transition-transform duration-200 ${showDeleteDropdown ? 'rotate-180' : ''}`} />
            </span>
          </button>

          {/* Delete Dropdown Options */}
          {showDeleteDropdown && (
            <>
              {/* Backdrop to close dropdown */}
              <div className="fixed inset-0 z-10" onClick={() => setShowDeleteDropdown(false)} />
              <div className="absolute top-[52px] left-0 w-full bg-white border border-[#DADADA] rounded-[4px] shadow-lg z-20 overflow-hidden py-1">
                <button
                  type="button"
                  onClick={() => { onDeleteSelected(); setShowDeleteDropdown(false); }}
                  className="w-full text-left px-4 py-2.5 text-[14px] text-[#333] hover:bg-gray-50 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Trash2 size={14} className="text-[#F44336]" />
                  <span>Delete Selected ({selectedCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => { onDeleteAll(); setShowDeleteDropdown(false); }}
                  className="w-full text-left px-4 py-2.5 text-[14px] text-[#F44336] hover:bg-red-50 flex items-center gap-2 cursor-pointer transition-colors border-t border-gray-100 font-medium"
                >
                  <Trash2 size={14} />
                  <span>Delete All</span>
                </button>
              </div>
            </>
          )}
        </div>
      </form>

      {/* Error message bubble */}
      {errorMsg && (
        <div className="absolute -bottom-6 left-0 flex items-center gap-1.5 text-[13px] text-[#F44336] font-medium bg-red-50 px-3 py-1 rounded border border-red-200/50">
          <AlertCircle size={14} />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
