import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MediaAsset } from '../types';
import { ChevronDown, Check, Trash2, X, Play } from 'lucide-react';
import Pagination from './Pagination';
import { mediaApi, mapImage, mapVideo } from '../api';
import toast from 'react-hot-toast';
import { useConfirm } from '../context/ConfirmContext';

interface MediaManagerProps {
  media: MediaAsset[];
  setMedia: React.Dispatch<React.SetStateAction<MediaAsset[]>>;
}

export default function MediaManager({ media, setMedia }: MediaManagerProps) {
  const { confirm } = useConfirm();
  const [currentPage, setCurrentPage] = useState(1);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [mediaName, setMediaName] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // UI Dropdown states
  const [typeSelectOpen, setTypeSelectOpen] = useState(false);
  const [deleteDropdownOpen, setDeleteDropdownOpen] = useState(false);

  // Dialog/Modal states
  const [previewImage, setPreviewImage] = useState<MediaAsset | null>(null);
  const [playingVideo, setPlayingVideo] = useState<MediaAsset | null>(null);

  // Replacement state
  const [replacingAssetId, setReplacingAssetId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);

  // Form file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  // Replace file handler — calls API
  const handleReplaceFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !replacingAssetId) return;
    const file = e.target.files[0];
    const asset = media.find(m => m.id === replacingAssetId);
    if (!asset) return;

    try {
      const formData = new FormData();
      formData.append('image', file);

      let updatedAsset: MediaAsset;
      if (asset.type === 'image') {
        const res = await mediaApi.replaceImage(replacingAssetId, formData);
        updatedAsset = mapImage(res.data.image);
      } else {
        const vFormData = new FormData();
        vFormData.append('videoFile', file);
        const res = await mediaApi.replaceVideo(replacingAssetId, vFormData);
        updatedAsset = mapVideo(res.data.video);
      }
      setMedia(prev => prev.map(m => m.id === replacingAssetId ? { ...updatedAsset, checked: m.checked } : m));
      toast.success('Media replaced successfully');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Replace failed');
    } finally {
      setReplacingAssetId(null);
    }
  };

  const triggerReplace = (id: string) => {
    setReplacingAssetId(id);
    setTimeout(() => replaceInputRef.current?.click(), 50);
  };

  // Submit media upload
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaName.trim()) { toast.error('Please enter a name'); return; }
    if (mediaType === 'image' && !selectedFile) { toast.error('Please choose an image file'); return; }
    if (mediaType === 'video' && !selectedFile && !videoUrl.trim()) { toast.error('Please choose a video file or enter a video link'); return; }

    setSubmitting(true);
    try {
      if (mediaType === 'image') {
        const formData = new FormData();
        formData.append('name', mediaName.trim());
        formData.append('image', selectedFile!);
        const res = await mediaApi.uploadImage(formData);
        const newAsset = mapImage(res.data.image);
        setMedia(prev => [newAsset, ...prev]);
      } else {
        if (selectedFile) {
          const formData = new FormData();
          formData.append('name', mediaName.trim());
          formData.append('videoFile', selectedFile);
          const res = await mediaApi.addVideo(formData);
          const newAsset = mapVideo(res.data.video);
          setMedia(prev => [newAsset, ...prev]);
        } else {
          const res = await mediaApi.addVideo({ name: mediaName.trim(), videoLink: videoUrl.trim() });
          const newAsset = mapVideo(res.data.video);
          setMedia(prev => [newAsset, ...prev]);
        }
      }
      setMediaName('');
      setVideoUrl('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setCurrentPage(1);
      toast.success(`${mediaType === 'image' ? 'Image' : 'Video'} added successfully`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle checkbox
  const handleToggleCheck = (id: string) => {
    setMedia(prev => prev.map(m => m.id === id ? { ...m, checked: !m.checked } : m));
  };

  // Delete specific item
  const handleDeleteAsset = async (id: string) => {
    const asset = media.find(m => m.id === id);
    if (!asset) return;

    const isConfirmed = await confirm({
      title: 'Delete Media',
      message: `Are you sure you want to delete "${asset.name}"?`
    });
    if (!isConfirmed) return;

    try {
      if (asset.type === 'image') {
        await mediaApi.deleteImage(id);
      } else {
        await mediaApi.deleteVideo(id);
      }
      setMedia(prev => prev.filter(m => m.id !== id));
      toast.success('Media asset deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  // Bulk delete selected
  const handleDeleteSelected = async () => {
    const selected = media.filter(m => m.checked);
    if (selected.length === 0) { toast.error('No media checked.'); return; }
    
    const isConfirmed = await confirm({
      title: 'Delete Selected Media',
      message: `Are you sure you want to delete the ${selected.length} selected assets? This action cannot be undone.`
    });
    if (!isConfirmed) return;

    try {
      const imageIds = selected.filter(m => m.type === 'image').map(m => m.id);
      const videoIds = selected.filter(m => m.type === 'video').map(m => m.id);
      await Promise.all([
        imageIds.length > 0 ? mediaApi.bulkDeleteImages(imageIds) : Promise.resolve(),
        videoIds.length > 0 ? mediaApi.bulkDeleteVideos(videoIds) : Promise.resolve(),
      ]);
      setMedia(prev => prev.filter(m => !m.checked));
      toast.success(`${selected.length} assets deleted`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Bulk delete failed');
    }
  };

  // Delete all
  const handleDeleteAll = async () => {
    const imageIds = media.filter(m => m.type === 'image').map(m => m.id);
    const videoIds = media.filter(m => m.type === 'video').map(m => m.id);
    if (imageIds.length === 0 && videoIds.length === 0) return;

    const isConfirmed = await confirm({
      title: 'Delete All Media',
      message: 'Are you sure you want to delete all media assets? This action cannot be undone.'
    });
    if (!isConfirmed) return;

    try {
      await Promise.all([
        imageIds.length > 0 ? mediaApi.bulkDeleteImages(imageIds) : Promise.resolve(),
        videoIds.length > 0 ? mediaApi.bulkDeleteVideos(videoIds) : Promise.resolve(),
      ]);
      setMedia([]);
      setCurrentPage(1);
      toast.success('All media assets deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Delete all failed');
    }
  };

  // Pagination
  const images = media.filter(m => m.type === 'image');
  const videos = media.filter(m => m.type === 'video');
  const itemsPerPage = 4;
  const totalPages = Math.max(1, Math.ceil(images.length / itemsPerPage), Math.ceil(videos.length / itemsPerPage));
  const indexOfFirst = (currentPage - 1) * itemsPerPage;
  const currentImages = images.slice(indexOfFirst, indexOfFirst + itemsPerPage);
  const currentVideos = videos.slice(indexOfFirst, indexOfFirst + itemsPerPage);
  const selectedCount = media.filter(m => m.checked).length;

  // YouTube helper
  const getYouTubeId = (url: string) => {
    const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
    return match && match[2].length === 11 ? match[2] : null;
  };

  return (
    <div className="flex flex-col flex-1 bg-white select-none">

      {/* Hidden replace input */}
      <input ref={replaceInputRef} type="file" accept="image/*,video/*" onChange={handleReplaceFileChange} className="hidden" />

      <h2 className="text-[22px] font-bold text-[#222222] mb-5">Gallery</h2>

      {/* Action Row */}
      <form onSubmit={handleSubmit} className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 mb-8">

        {/* Type Select */}
        <div className="relative z-10">
          <div onClick={() => setTypeSelectOpen(!typeSelectOpen)} className="w-full lg:w-[135px] h-[48px] border border-[#DADADA] rounded-[4px] px-4 flex items-center justify-between text-[14px] font-semibold text-[#333333] bg-white cursor-pointer select-none">
            <span>{mediaType === 'image' ? 'Images' : 'Video'}</span>
            <ChevronDown size={14} className="text-[#333333]" />
          </div>
          {typeSelectOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setTypeSelectOpen(false)} />
              <div className="absolute left-0 top-13 bg-white border border-[#DADADA] rounded-[4px] shadow-lg py-1 z-20 min-w-[135px]">
                <button type="button" onClick={() => { setMediaType('image'); setTypeSelectOpen(false); }} className="w-full px-4 py-2 text-[14px] text-left text-[#333] hover:bg-gray-50 font-medium cursor-pointer">Images</button>
                <button type="button" onClick={() => { setMediaType('video'); setTypeSelectOpen(false); }} className="w-full px-4 py-2 text-[14px] text-left text-[#333] hover:bg-gray-50 font-medium cursor-pointer">Video</button>
              </div>
            </>
          )}
        </div>

        {/* Media Name */}
        <input
          type="text"
          placeholder={mediaType === 'image' ? 'Image Name' : 'Video Name'}
          value={mediaName}
          onChange={e => setMediaName(e.target.value)}
          className="w-full lg:w-[193px] h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] transition-colors bg-white"
        />

        {/* Choose File */}
        <div className="relative">
          <input
            ref={fileInputRef}
            type="file"
            accept={mediaType === 'image' ? 'image/*' : 'video/*'}
            onChange={handleFileChange}
            className="hidden"
          />
          <div onClick={() => fileInputRef.current?.click()} className="w-full lg:w-[210px] h-[48px] border border-[#DADADA] rounded-[4px] px-4 flex items-center justify-between text-[14px] text-gray-400 bg-white cursor-pointer hover:border-gray-400 select-none transition-colors">
            <span className={selectedFile ? 'text-[#333] font-semibold truncate max-w-[120px]' : 'text-[#999999]'}>
              {selectedFile ? selectedFile.name : 'Choose file..'}
            </span>
            <span className="text-[12px] text-gray-400 shrink-0 font-sans">
              {selectedFile ? `${(selectedFile.size / 1024).toFixed(0)}kb` : 'No file chosen'}
            </span>
          </div>
        </div>

        {/* Video Link */}
        <input
          type="text"
          placeholder="Video Link.."
          value={videoUrl}
          onChange={e => setVideoUrl(e.target.value)}
          disabled={mediaType === 'image'}
          className="w-full lg:w-[193px] h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] disabled:bg-[#F8F9FA] disabled:text-[#CCCCCC] disabled:cursor-not-allowed transition-colors bg-white"
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className="w-full lg:w-[155px] h-[48px] bg-[#4565F4] hover:bg-[#3251dc] text-white rounded-[4px] text-[15px] font-bold flex items-center justify-center transition-colors cursor-pointer shadow-sm shrink-0 disabled:opacity-60"
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
              Uploading…
            </span>
          ) : 'Submit'}
        </button>

        {/* Delete Dropdown */}
        <div className="relative z-10 shrink-0">
          <button type="button" onClick={() => setDeleteDropdownOpen(!deleteDropdownOpen)} className="w-full lg:w-[165px] h-[48px] bg-[#102E63] hover:bg-[#0c244c] text-white rounded-[4px] text-[15px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none">
            <span>Delete</span>
            <ChevronDown size={14} className="text-white" />
          </button>
          {deleteDropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDeleteDropdownOpen(false)} />
              <div className="absolute right-0 top-13 bg-white border border-[#DADADA] rounded-[4px] shadow-lg py-1 z-20 min-w-[165px]">
                <button type="button" onClick={() => { handleDeleteSelected(); setDeleteDropdownOpen(false); }} className="w-full px-4 py-2.5 text-[13px] text-left text-[#333] hover:bg-gray-50 flex items-center gap-2 cursor-pointer font-medium">
                  <Trash2 size={13} className="text-[#F44336]" />
                  <span>Delete Selected ({selectedCount})</span>
                </button>
                <button type="button" onClick={() => { handleDeleteAll(); setDeleteDropdownOpen(false); }} className="w-full px-4 py-2.5 text-[13px] text-left text-[#F44336] hover:bg-red-50 flex items-center gap-2 cursor-pointer border-t border-gray-100 font-medium">
                  <Trash2 size={13} />
                  <span>Delete All</span>
                </button>
              </div>
            </>
          )}
        </div>
      </form>

      {/* Images Grid */}
      {currentImages.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <AnimatePresence initial={false}>
            {currentImages.map((asset) => (
              <motion.div
                key={asset.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`border border-[#DADADA] rounded-[4px] overflow-hidden flex flex-col relative shadow-sm transition-all duration-200 ${
                  asset.checked 
                    ? 'bg-[#4565F4]/5 ring-2 ring-[#4565F4]/60 shadow-[0_0_12px_rgba(69,101,244,0.15)]' 
                    : 'bg-white'
                }`}
              >
                {/* Full card blue inner gradient when checked */}
                {asset.checked && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#4565F4]/5 via-transparent to-[#4565F4]/10 pointer-events-none z-5"></div>
                )}
                <div className="absolute top-3 right-3 z-10">
                  <label className="relative flex items-center justify-center cursor-pointer">
                    <input type="checkbox" checked={!!asset.checked} onChange={() => handleToggleCheck(asset.id)} className="sr-only peer" />
                    <div className="w-[18px] h-[18px] bg-white border border-[#DADADA] rounded-[3px] flex items-center justify-center transition-all peer-checked:bg-[#4565F4] peer-checked:border-[#4565F4] peer-checked:scale-105 shadow-xs">
                      <Check size={12} className={`text-white transition-opacity ${asset.checked ? 'opacity-100' : 'opacity-0'}`} strokeWidth={3} />
                    </div>
                  </label>
                </div>
                <div className="w-full aspect-square bg-gray-50 overflow-hidden relative">
                  <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                </div>
                <div className={`p-4 border-t border-[#E5E5E5] space-y-2 text-[14px] transition-colors duration-200 ${
                  asset.checked ? 'bg-[#4565F4]/5' : 'bg-white'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-sans font-normal">Name</span>
                    <span className="font-bold text-[#333333] truncate max-w-[140px]" title={asset.name}>{asset.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-sans font-normal">Action</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <button onClick={() => setPreviewImage(asset)} className="text-[#4565F4] hover:underline cursor-pointer">View</button>
                      <span className="text-gray-300 font-normal">|</span>
                      <button onClick={() => triggerReplace(asset.id)} className="text-[#333] hover:underline cursor-pointer">Replace</button>
                      <span className="text-gray-300 font-normal">|</span>
                      <button onClick={() => handleDeleteAsset(asset.id)} className="text-[#F44336] hover:underline cursor-pointer">Delete</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Videos Section */}
      <h2 className="text-[20px] font-bold text-[#222222] mt-4 mb-5">Video</h2>
      {currentVideos.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <AnimatePresence initial={false}>
            {currentVideos.map((asset) => (
              <motion.div
                key={asset.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`border border-[#DADADA] rounded-[4px] overflow-hidden flex flex-col relative shadow-sm transition-all duration-200 ${
                  asset.checked 
                    ? 'bg-[#4565F4]/5 ring-2 ring-[#4565F4]/60 shadow-[0_0_12px_rgba(69,101,244,0.15)]' 
                    : 'bg-white'
                }`}
              >
                {/* Full card blue inner gradient when checked */}
                {asset.checked && (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#4565F4]/5 via-transparent to-[#4565F4]/10 pointer-events-none z-5"></div>
                )}
                <div className="absolute top-3 right-3 z-10">
                  <label className="relative flex items-center justify-center cursor-pointer">
                    <input type="checkbox" checked={!!asset.checked} onChange={() => handleToggleCheck(asset.id)} className="sr-only peer" />
                    <div className="w-[18px] h-[18px] bg-white border border-[#DADADA] rounded-[3px] flex items-center justify-center transition-all peer-checked:bg-[#4565F4] peer-checked:border-[#4565F4] peer-checked:scale-105 shadow-xs">
                      <Check size={12} className={`text-white transition-opacity ${asset.checked ? 'opacity-100' : 'opacity-0'}`} strokeWidth={3} />
                    </div>
                  </label>
                </div>
                <div onClick={() => setPlayingVideo(asset)} className="w-full aspect-square bg-gray-900 overflow-hidden relative cursor-pointer group">
                  {asset.url ? (
                    getYouTubeId(asset.url) ? (
                      <img src={`https://img.youtube.com/vi/${getYouTubeId(asset.url)}/hqdefault.jpg`} alt={asset.name} className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity" />
                    ) : (
                      <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                        <Play size={32} className="text-white opacity-50" />
                      </div>
                    )
                  ) : null}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex items-center justify-center">
                    <div className="w-[54px] h-[54px] rounded-full border-2 border-white flex items-center justify-center bg-black/20 hover:scale-110 transition-transform shadow-md">
                      <Play size={20} className="text-white fill-white ml-0.5" />
                    </div>
                  </div>
                </div>
                <div className={`p-4 border-t border-[#E5E5E5] space-y-2 text-[14px] transition-colors duration-200 ${
                  asset.checked ? 'bg-[#4565F4]/5' : 'bg-white'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-sans font-normal">Name</span>
                    <span className="font-bold text-[#333333] truncate max-w-[140px]" title={asset.name}>{asset.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-sans font-normal">Action</span>
                    <div className="flex items-center gap-1.5 font-bold">
                      <button onClick={() => triggerReplace(asset.id)} className="text-[#333] hover:underline cursor-pointer">Replace</button>
                      <span className="text-gray-300 font-normal">|</span>
                      <button onClick={() => handleDeleteAsset(asset.id)} className="text-[#F44336] hover:underline cursor-pointer">Delete</button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 bg-gray-50/50 rounded-[4px] border border-dashed border-[#DADADA]">
          <span className="text-[14px] text-gray-500 font-medium">No videos listed yet.</span>
        </div>
      )}

      {images.length === 0 && videos.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50 rounded-[4px] border border-dashed border-[#DADADA]">
          <span className="text-[14px] text-gray-500 font-medium">Your media gallery is completely empty.</span>
          <p className="text-[12px] text-gray-400 mt-1">Use the gallery form at the top to add images and videos.</p>
        </div>
      )}

      {media.length > 0 && <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />}

      {/* Image Lightbox */}
      <AnimatePresence>
        {previewImage && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="absolute inset-0" onClick={() => setPreviewImage(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-white rounded-lg shadow-2xl w-full max-w-xl overflow-hidden relative z-10 border border-[#DADADA]">
              <div className="px-6 py-4 border-b border-[#E5E5E5] bg-gray-50 flex justify-between items-center">
                <h3 className="text-[15px] font-bold text-[#222222] truncate max-w-[80%]">{previewImage.name}</h3>
                <button onClick={() => setPreviewImage(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer p-1 rounded-full hover:bg-gray-200"><X size={18} /></button>
              </div>
              <div className="p-6 flex flex-col items-center justify-center bg-gray-100 min-h-[300px]">
                <img src={previewImage.url} alt={previewImage.name} className="max-h-[400px] object-contain rounded border border-gray-200 shadow-sm" />
              </div>
              <div className="px-6 py-4 border-t border-[#E5E5E5] bg-gray-50 flex justify-between items-center text-[12px] text-gray-500 font-mono">
                <span>Uploaded: {previewImage.uploadedAt}</span>
                <button onClick={() => setPreviewImage(null)} className="px-4 py-2 bg-[#102E63] text-white font-semibold rounded-[4px] hover:bg-[#0c244c] cursor-pointer">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Video Player Modal */}
      <AnimatePresence>
        {playingVideo && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="absolute inset-0" onClick={() => setPlayingVideo(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="bg-black rounded-lg shadow-2xl w-full max-w-2xl overflow-hidden relative z-10 border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-900 bg-gray-950 flex justify-between items-center text-white">
                <h3 className="text-[14px] font-bold truncate max-w-[80%]">{playingVideo.name}</h3>
                <button onClick={() => setPlayingVideo(null)} className="text-gray-400 hover:text-gray-200 cursor-pointer p-1"><X size={20} /></button>
              </div>
              <div className="aspect-video w-full bg-black flex items-center justify-center relative">
                {getYouTubeId(playingVideo.url) ? (
                  <iframe src={`https://www.youtube.com/embed/${getYouTubeId(playingVideo.url)}?autoplay=1`} className="w-full h-full" allowFullScreen allow="autoplay" />
                ) : playingVideo.url ? (
                  <video src={playingVideo.url} controls autoPlay className="w-full h-full" />
                ) : (
                  <div className="text-gray-400 text-sm">No playable source</div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
