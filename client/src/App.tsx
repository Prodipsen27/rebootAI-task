import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import toast, { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar';
import ActionRow from './components/ActionRow';
import SliderCard from './components/SliderCard';
import Pagination from './components/Pagination';
import ViewModal from './components/ViewModal';
import JobManagements from './components/JobManagements';
import MediaManager from './components/MediaManager';
import LoginPage from './components/LoginPage';
import { Slider, Job, MediaAsset } from './types';
import { sliderApi, jobApi, mediaApi, mapSlider, mapJob, mapImage, mapVideo } from './api';
import { useAuth } from './context/AuthContext';
import { useConfirm } from './context/ConfirmContext';

export default function App() {
  const { admin, loading: authLoading, logout } = useAuth();
  const { confirm } = useConfirm();

  const [activeTab, setActiveTab] = useState<'slider' | 'jobs' | 'media'>('slider');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Tab State: Sliders
  const [sliders, setSliders] = useState<Slider[]>([]);
  const [sliderPage, setSliderPage] = useState(1);
  const [selectedSliderForView, setSelectedSliderForView] = useState<Slider | null>(null);

  // Tab State: Jobs
  const [jobs, setJobs] = useState<Job[]>([]);

  // Tab State: Media
  const [media, setMedia] = useState<MediaAsset[]>([]);

  // Handle Tab Change
  const handleTabChange = (tab: 'slider' | 'jobs' | 'media') => {
    setActiveTab(tab);
    setSearchQuery('');
  };

  // ─── Load data from API on mount (once authenticated) ───────────────────────
  useEffect(() => {
    if (!admin) return;
    setApiLoading(true);

    Promise.all([
      sliderApi.list(1, 100),
      jobApi.list(1, 100),
      mediaApi.listImages(1, 100),
      mediaApi.listVideos(1, 100),
    ])
      .then(([slidersRes, jobsRes, imagesRes, videosRes]) => {
        setSliders((slidersRes.data || []).map(mapSlider));
        setJobs((jobsRes.data || []).map(mapJob));
        const imgs = (imagesRes.data || []).map(mapImage);
        const vids = (videosRes.data || []).map(mapVideo);
        setMedia([...imgs, ...vids]);
        toast.success('All data loaded successfully');
      })
      .catch((err) => {
        const msg = err instanceof Error ? err.message : 'Failed to load data';
        setApiError(msg);
        toast.error(msg);
      })
      .finally(() => setApiLoading(false));
  }, [admin]);

  // ─── Slider Action Handlers ─────────────────────────────────────────────────

  const handleSliderCreated = (newSlider: Slider) => {
    setSliders((prev) => [newSlider, ...prev]);
    setSliderPage(1);
    toast.success('Slider created successfully');
  };

  const handleToggleSliderStatus = async (id: string) => {
    try {
      const res = await sliderApi.toggleStatus(id);
      const updated = mapSlider(res.data.slider);
      setSliders((prev) => prev.map((s) => (s.id === id ? { ...updated, checked: s.checked } : s)));
      if (selectedSliderForView?.id === id) {
        setSelectedSliderForView({ ...updated, checked: false });
      }
      toast.success(`Slider is now ${updated.status ? 'Active' : 'Inactive'}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle status');
    }
  };

  const handleToggleSliderCheck = (id: string) => {
    setSliders((prev) => prev.map((s) => (s.id === id ? { ...s, checked: !s.checked } : s)));
  };

  const handleDeleteSlider = async (id: string) => {
    try {
      await sliderApi.delete(id);
      setSliders((prev) => {
        const updated = prev.filter((s) => s.id !== id);
        const maxPage = Math.max(1, Math.ceil(updated.length / 8));
        if (sliderPage > maxPage) setSliderPage(maxPage);
        return updated;
      });
      toast.success('Slider deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete slider');
    }
  };

  const handleDeleteSelectedSliders = async () => {
    const checked = sliders.filter((s) => s.checked);
    if (checked.length === 0) { toast.error('No sliders are checked.'); return; }
    
    const isConfirmed = await confirm({
      title: 'Delete Selected Sliders',
      message: `Are you sure you want to delete the ${checked.length} selected sliders? This action cannot be undone.`
    });
    if (!isConfirmed) return;

    try {
      await sliderApi.bulkDelete(checked.map((s) => s.id));
      setSliders((prev) => {
        const updated = prev.filter((s) => !s.checked);
        const maxPage = Math.max(1, Math.ceil(updated.length / 8));
        if (sliderPage > maxPage) setSliderPage(maxPage);
        return updated;
      });
      toast.success(`${checked.length} sliders deleted`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete sliders');
    }
  };

  const handleDeleteAllSliders = async () => {
    const ids = sliders.map((s) => s.id);
    if (ids.length === 0) return;

    const isConfirmed = await confirm({
      title: 'Delete All Sliders',
      message: 'Are you sure you want to delete all sliders? This action cannot be undone.'
    });
    if (!isConfirmed) return;

    try {
      await sliderApi.bulkDelete(ids);
      setSliders([]);
      setSliderPage(1);
      toast.success('All sliders deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete all sliders');
    }
  };

  // ─── Filtering & Pagination ─────────────────────────────────────────────────
  const filteredSliders = sliders.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const itemsPerPage = 8;
  const totalSliderPages = Math.max(1, Math.ceil(filteredSliders.length / itemsPerPage));
  const currentSliders = filteredSliders.slice((sliderPage - 1) * itemsPerPage, sliderPage * itemsPerPage);
  const selectedSliderCount = sliders.filter((s) => s.checked).length;

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredMedia = media.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ─── Auth loading / gate ────────────────────────────────────────────────────
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-[#4565F4]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
          </svg>
          <span className="text-[13px] text-[#666]">Loading…</span>
        </div>
      </div>
    );
  }

  if (!admin) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* Top Navigation Panel */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        admin={admin}
        onLogout={logout}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 pt-8 pb-16 flex flex-col justify-between">

        {/* API Error Banner */}
        {apiError && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-[13px] text-red-600 flex items-center justify-between">
            <span>⚠️ {apiError}</span>
            <button onClick={() => setApiError('')} className="ml-4 text-red-400 hover:text-red-600 cursor-pointer font-bold">✕</button>
          </div>
        )}

        {/* API Loading Spinner (overlay when refreshing data) */}
        {apiLoading && (
          <div className="flex items-center gap-2 mb-4 text-[13px] text-[#4565F4]">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
            Loading data…
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* TAB 1: SLIDER */}
          {activeTab === 'slider' && (
            <motion.div
              key="slider-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <h1 className="text-[16px] font-semibold text-[#222222]">Slider</h1>
                </div>

                <ActionRow
                  onSliderCreated={handleSliderCreated}
                  onDeleteSelected={handleDeleteSelectedSliders}
                  onDeleteAll={handleDeleteAllSliders}
                  selectedCount={selectedSliderCount}
                />

                {currentSliders.length > 0 ? (
                  <div className="slider-grid">
                    <AnimatePresence mode="popLayout">
                      {currentSliders.map((slider) => (
                        <SliderCard
                          key={slider.id}
                          slider={slider}
                          onToggleStatus={handleToggleSliderStatus}
                          onToggleCheck={handleToggleSliderCheck}
                          onView={setSelectedSliderForView}
                          onDelete={handleDeleteSlider}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#DADADA] rounded-md bg-gray-50/50">
                    <span className="text-[14px] text-[#666] font-medium mb-1">No sliders found</span>
                    <p className="text-[12px] text-gray-400">Add a new slider above or clear search filters.</p>
                  </div>
                )}
              </div>

              {filteredSliders.length > 0 && (
                <Pagination
                  currentPage={sliderPage}
                  totalPages={totalSliderPages}
                  onPageChange={setSliderPage}
                />
              )}
            </motion.div>
          )}

          {/* TAB 2: JOB MANAGEMENTS */}
          {activeTab === 'jobs' && (
            <motion.div
              key="jobs-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col"
            >
              <JobManagements
                jobs={filteredJobs}
                setJobs={setJobs}
              />
            </motion.div>
          )}

          {/* TAB 3: MEDIA */}
          {activeTab === 'media' && (
            <motion.div
              key="media-tab"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col"
            >
              <MediaManager
                media={filteredMedia}
                setMedia={setMedia}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* View Details Overlay Modal for Slider */}
      <ViewModal
        slider={selectedSliderForView}
        onClose={() => setSelectedSliderForView(null)}
        onToggleStatus={handleToggleSliderStatus}
      />

      {/* Global Hot Toast Container */}
      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
}
