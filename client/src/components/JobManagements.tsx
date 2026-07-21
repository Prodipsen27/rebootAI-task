import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Job } from '../types';
import { Plus, Trash2, X, ChevronDown, Check, Eye } from 'lucide-react';
import Pagination from './Pagination';
import { jobApi, mapJob } from '../api';
import toast from 'react-hot-toast';
import { useConfirm } from '../context/ConfirmContext';

const JOB_TYPES = ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Remote'];

interface JobManagementsProps {
  jobs: Job[];
  setJobs: React.Dispatch<React.SetStateAction<Job[]>>;
}

export default function JobManagements({ jobs, setJobs }: JobManagementsProps) {
  const { confirm } = useConfirm();
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [viewingJob, setViewingJob] = useState<Job | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Form Fields State
  const [title, setTitle] = useState('');
  const [designation, setDesignation] = useState('');
  const [salary, setSalary] = useState('');
  const [category, setCategory] = useState('');
  const [jobType, setJobType] = useState('Full-Time');
  const [location, setLocation] = useState('');
  const [deadline, setDeadline] = useState(''); // ISO date string for input
  const [skills, setSkills] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [details, setDetails] = useState('');

  const [deleteDropdownOpen, setDeleteDropdownOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Pagination calculation
  const itemsPerPage = 8;
  const totalPages = Math.max(1, Math.ceil(jobs.length / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentJobs = jobs.slice(indexOfFirstItem, indexOfLastItem);

  // Select/Unselect All on Current Page
  const isAllSelected = currentJobs.length > 0 && currentJobs.every(j => j.checked);

  const handleSelectAll = () => {
    const currentIds = currentJobs.map(j => j.id);
    setJobs(prev => prev.map(j => currentIds.includes(j.id) ? { ...j, checked: !isAllSelected } : j));
  };

  const handleToggleCheck = (id: string) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, checked: !j.checked } : j));
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const res = await jobApi.toggleStatus(id);
      const updated = mapJob(res.data.job);
      setJobs(prev => prev.map(j => j.id === id ? { ...updated, checked: j.checked } : j));
      toast.success(`Job status changed to ${updated.status ? 'Active' : 'Inactive'}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to toggle status');
    }
  };

  // Image Upload handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (event) => setImagePreview(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Submit add or edit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setFormError('Please fill out the Job Title'); return; }
    if (!designation.trim()) { setFormError('Please fill out Designation'); return; }
    if (!salary.trim()) { setFormError('Please fill out Salary'); return; }
    if (!category.trim()) { setFormError('Please fill out Category'); return; }
    if (!location.trim()) { setFormError('Please fill out Location'); return; }
    if (!deadline) { setFormError('Please fill out Deadline'); return; }
    if (!details.trim()) { setFormError('Please fill out Full Job Details'); return; }

    setFormError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('designation', designation.trim());
      formData.append('salary', salary.trim());
      formData.append('jobType', jobType || 'Full-Time');
      formData.append('category', category.trim());
      formData.append('location', location.trim());
      // Ensure deadline is ISO8601
      formData.append('deadline', new Date(deadline).toISOString());
      formData.append('description', details.trim());
      if (skills.trim()) formData.append('skills', skills.trim());
      if (imageFile) formData.append('image', imageFile);

      if (editingJob) {
        const res = await jobApi.update(editingJob.id, formData);
        const updated = mapJob(res.data.job);
        setJobs(prev => prev.map(j => j.id === editingJob.id ? { ...updated, checked: j.checked } : j));
        toast.success('Job details updated');
      } else {
        const res = await jobApi.create(formData);
        const newJob = mapJob(res.data.job);
        setJobs(prev => [newJob, ...prev]);
        setCurrentPage(1);
        toast.success('Job posted successfully');
      }
      resetForm();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save job';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setDesignation('');
    setSalary('');
    setCategory('');
    setJobType('Full-Time');
    setLocation('');
    setDeadline('');
    setSkills('');
    setImageFile(null);
    setImagePreview('');
    setDetails('');
    setFormError('');
    setIsFormOpen(false);
    setEditingJob(null);
  };

  const handleEditClick = (job: Job) => {
    setEditingJob(job);
    setTitle(job.title);
    setDesignation(job.designation);
    setSalary(job.salary);
    setCategory(job.category || '');
    setJobType(job.jobType || 'Full-Time');
    setLocation(job.location || '');
    // Use raw ISO date if available; otherwise try to parse the formatted one
    const raw = (job as Job & { _rawDeadline?: string })._rawDeadline;
    const dl = raw ? raw.split('T')[0] : '';
    setDeadline(dl);
    setSkills(job.skills || '');
    setImagePreview(job.imageUrl || '');
    setImageFile(null);
    setDetails(job.details || '');
    setFormError('');
    setIsFormOpen(true);
  };

  const handleDeleteClick = async (id: string) => {
    const isConfirmed = await confirm({
      title: 'Delete Job',
      message: 'Are you sure you want to delete this job posting?'
    });
    if (!isConfirmed) return;

    try {
      await jobApi.delete(id);
      setJobs(prev => {
        const updated = prev.filter(j => j.id !== id);
        const maxPage = Math.max(1, Math.ceil(updated.length / itemsPerPage));
        if (currentPage > maxPage) setCurrentPage(maxPage);
        return updated;
      });
      toast.success('Job deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete job');
    }
  };

  const handleDeleteSelected = async () => {
    const selected = jobs.filter(j => j.checked);
    if (selected.length === 0) { toast.error('No jobs selected.'); return; }
    
    const isConfirmed = await confirm({
      title: 'Delete Selected Jobs',
      message: `Are you sure you want to delete the ${selected.length} selected jobs? This action cannot be undone.`
    });
    if (!isConfirmed) return;

    try {
      await jobApi.bulkDelete(selected.map(j => j.id));
      setJobs(prev => {
        const updated = prev.filter(j => !j.checked);
        const maxPage = Math.max(1, Math.ceil(updated.length / itemsPerPage));
        if (currentPage > maxPage) setCurrentPage(maxPage);
        return updated;
      });
      toast.success(`${selected.length} jobs deleted`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete selected jobs');
    }
  };

  const handleDeleteAll = async () => {
    const ids = jobs.map(j => j.id);
    if (ids.length === 0) return;

    const isConfirmed = await confirm({
      title: 'Delete All Jobs',
      message: 'Are you sure you want to delete all job postings? This action cannot be undone.'
    });
    if (!isConfirmed) return;

    try {
      await jobApi.bulkDelete(ids);
      setJobs([]);
      setCurrentPage(1);
      toast.success('All jobs deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete all jobs');
    }
  };

  const selectedCount = jobs.filter(j => j.checked).length;

  // ─── Form View ────────────────────────────────────────────────────────────────
  if (isFormOpen) {
    return (
      <div className="w-full max-w-[980px] mx-auto bg-white py-2 px-4 md:px-6">
        <h2 className="text-[20px] md:text-[22px] font-bold text-[#102E63] mb-6">
          {editingJob ? 'Edit Job Details' : 'Add Job Details'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Row 1: Full-width Job Title */}
          <div>
            <input
              type="text"
              placeholder="Enter Job Title (Like Hotel Udaan Designer Team)"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
              required
            />
          </div>

          {/* Row 2: Designation & Salary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              type="text"
              placeholder="Designation (Like Sr. Graphic Designer)"
              value={designation}
              onChange={e => setDesignation(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            />
            <input
              type="text"
              placeholder="Salary (Like 15k)"
              value={salary}
              onChange={e => setSalary(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            />
          </div>

          {/* Row 3: Job Type & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <select
              value={jobType}
              onChange={e => setJobType(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            >
              {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <input
              type="text"
              placeholder="Category (Like Design & Architecture)"
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            />
          </div>

          {/* Row 4: Deadline & Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              type="date"
              placeholder="Deadline"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            />
            <input
              type="text"
              placeholder="Location (Like Darjeeling, India)"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            />
          </div>

          {/* Row 5: Choose Image & Skill Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="relative">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 flex items-center justify-between text-[14px] bg-white cursor-pointer hover:border-gray-400 select-none transition-all"
              >
                <span className={imagePreview ? 'text-[#333333] font-medium' : 'text-[#999999]'}>
                  {imagePreview ? 'Image selected' : 'Choose Image'}
                </span>
                {imagePreview ? (
                  <div className="flex items-center gap-2">
                    <img src={imagePreview} className="h-7 w-7 object-cover rounded border border-gray-200" alt="Job" />
                    <button type="button" onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview(''); }} className="text-red-500 hover:text-red-700 font-bold text-[12px] px-1">Clear</button>
                  </div>
                ) : (
                  <span className="text-[12px] text-gray-400 font-sans">No file chosen</span>
                )}
              </div>
            </div>
            <input
              type="text"
              placeholder="Skill Name (Like React, CSS, HTML)"
              value={skills}
              onChange={e => setSkills(e.target.value)}
              className="w-full h-[48px] border border-[#DADADA] rounded-[4px] px-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 transition-all bg-white"
            />
          </div>

          {/* Row 6: Full Job Details */}
          <div>
            <textarea
              placeholder="Full job details..."
              value={details}
              onChange={e => setDetails(e.target.value)}
              className="w-full border border-[#DADADA] rounded-[4px] p-4 text-[14px] text-[#333333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] focus:ring-2 focus:ring-[#4565F4]/15 resize-none transition-all bg-white"
              style={{ minHeight: '220px' }}
            />
          </div>

          {/* Form Error */}
          {formError && (
            <p className="text-[13px] text-red-500 bg-red-50 border border-red-100 rounded px-3 py-2">{formError}</p>
          )}

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-[150px] h-[48px] bg-[#4565F4] hover:bg-[#3251dc] text-white font-semibold text-[15px] rounded-[4px] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Saving…
                </span>
              ) : 'Submit'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="w-full sm:w-[150px] h-[48px] bg-white border border-[#4565F4] hover:bg-blue-50/40 text-[#4565F4] font-semibold text-[15px] rounded-[4px] flex items-center justify-center transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ─── Table View ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col flex-1">
      <h2 className="text-[16px] font-semibold text-[#222222] mb-5">All Live Jobs</h2>

      {/* Add Button */}
      <div className="flex items-center justify-between mb-7">
        <button
          onClick={() => { resetForm(); setIsFormOpen(true); }}
          className="w-full sm:w-[180px] h-[48px] bg-[#4565F4] hover:bg-[#3251dc] text-white rounded-[4px] text-[15px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
        >
          <Plus size={18} />
          <span>Add/Post a Job</span>
        </button>
      </div>

      {/* View Details Modal */}
      <AnimatePresence>
        {viewingJob && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="absolute inset-0" onClick={() => setViewingJob(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-lg shadow-xl overflow-hidden relative z-10 border border-[#DADADA]"
            >
              <div className="px-6 py-4 border-b border-[#E5E5E5] bg-gray-50 flex justify-between items-center">
                <h3 className="text-[16px] font-bold text-[#222222]">Job Details</h3>
                <button onClick={() => setViewingJob(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer"><X size={20} /></button>
              </div>
              {viewingJob.imageUrl && (
                <div className="h-[200px] w-full bg-gray-50 border-b border-gray-200">
                  <img src={viewingJob.imageUrl} className="w-full h-full object-cover" alt="Job banner" />
                </div>
              )}
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                <div className="border-b border-gray-100 pb-3">
                  <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Title</span>
                  <p className="text-[16px] font-bold text-[#102E63]">{viewingJob.title}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Designation</span>
                    <p className="text-[14px] font-semibold text-[#333]">{viewingJob.designation || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Salary</span>
                    <p className="text-[14px] font-semibold text-[#15C75A]">{viewingJob.salary || 'N/A'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Category</span>
                    <p className="text-[14px] font-semibold text-[#333]">{viewingJob.category || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Job Type</span>
                    <p className="text-[14px] font-semibold text-[#4565F4]">{viewingJob.jobType || 'N/A'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 border-b border-gray-100 pb-3">
                  <div>
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Location</span>
                    <p className="text-[14px] font-semibold text-[#333]">{viewingJob.location || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Deadline</span>
                    <p className="text-[14px] font-semibold text-[#F44336]">{viewingJob.deadline || 'N/A'}</p>
                  </div>
                </div>
                {viewingJob.skills && (
                  <div className="border-b border-gray-100 pb-3">
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Required Skills</span>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      {viewingJob.skills.split(',').map((s, i) => (
                        <span key={i} className="px-2.5 py-1 bg-blue-50 text-[#4565F4] text-[12px] font-semibold rounded-[4px]">{s.trim()}</span>
                      ))}
                    </div>
                  </div>
                )}
                {viewingJob.details && (
                  <div className="pb-1">
                    <span className="text-[12px] text-[#999] uppercase font-bold tracking-wider">Full Details</span>
                    <p className="text-[13px] text-[#555555] mt-1.5 whitespace-pre-line leading-relaxed">{viewingJob.details}</p>
                  </div>
                )}
              </div>
              <div className="px-6 py-4 border-t border-[#E5E5E5] bg-gray-50 flex justify-end">
                <button onClick={() => setViewingJob(null)} className="px-5 py-2 bg-[#102E63] text-white rounded-[4px] text-[14px] font-semibold hover:bg-[#0c244c] cursor-pointer">Close</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Table */}
      <div className="w-full bg-white border border-[#DADADA] rounded-[4px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" style={{ minWidth: '1080px' }}>
            <thead>
              <tr className="bg-[#F8F9FA] border-b border-[#DADADA] h-12 text-[#333333] text-[13px] font-semibold">
                {/* Checkbox */}
                <th className="w-10 px-3 text-center">
                  <label className="relative flex items-center justify-center cursor-pointer">
                    <input type="checkbox" checked={isAllSelected} onChange={handleSelectAll} className="sr-only peer" />
                    <div className="w-[18px] h-[18px] bg-white border border-[#DADADA] rounded-[3px] flex items-center justify-center transition-all peer-checked:bg-[#4565F4] peer-checked:border-[#4565F4]">
                      <Check size={12} className="text-white hidden peer-checked:block" strokeWidth={3} />
                    </div>
                  </label>
                </th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[180px]">Job Title</th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[130px]">Designation</th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[90px]">Salary</th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[130px]">Category</th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[100px]">Job Type</th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[110px]">Location</th>
                <th className="px-4 text-left font-semibold text-[#333333] w-[100px]">Deadline</th>
                <th className="px-4 text-right w-[230px] relative">
                  <div className="inline-block text-left">
                    <button
                      type="button"
                      onClick={() => setDeleteDropdownOpen(!deleteDropdownOpen)}
                      className="flex items-center gap-1.5 text-[14px] font-semibold text-[#4565F4] hover:text-[#3251dc] select-none cursor-pointer"
                    >
                      <span>Delete</span>
                      <ChevronDown size={14} className={`transition-transform duration-200 ${deleteDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {deleteDropdownOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setDeleteDropdownOpen(false)} />
                        <div className="absolute right-4 top-9 bg-white border border-[#DADADA] rounded-[4px] shadow-lg py-1 z-20 min-w-[150px] overflow-hidden text-left font-normal">
                          <button onClick={() => { handleDeleteSelected(); setDeleteDropdownOpen(false); }} className="w-full px-4 py-2 text-[13px] text-[#333] hover:bg-gray-50 flex items-center gap-2 cursor-pointer">
                            <Trash2 size={13} className="text-[#F44336]" />
                            <span>Delete Selected ({selectedCount})</span>
                          </button>
                          <button onClick={() => { handleDeleteAll(); setDeleteDropdownOpen(false); }} className="w-full px-4 py-2 text-[13px] text-[#F44336] hover:bg-red-50 flex items-center gap-2 cursor-pointer border-t border-gray-100">
                            <Trash2 size={13} />
                            <span>Delete All</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5E5] text-[14px] text-[#666666]">
              <AnimatePresence initial={false}>
                {currentJobs.map((job) => (
                  <motion.tr
                    key={job.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className={`transition-all duration-150 border-l-2 ${
                      job.checked 
                        ? 'bg-blue-50/40 border-l-[#4565F4] hover:bg-blue-50/60' 
                        : 'border-l-transparent hover:bg-gray-50/50'
                    }`}
                    style={{ height: '52px' }}
                  >
                    {/* Checkbox */}
                    <td className="px-3 text-center" style={{ verticalAlign: 'middle' }}>
                      <label className="relative flex items-center justify-center cursor-pointer mx-auto">
                        <input type="checkbox" checked={!!job.checked} onChange={() => handleToggleCheck(job.id)} className="sr-only peer" />
                        <div className="w-[18px] h-[18px] bg-white border border-[#DADADA] rounded-[3px] flex items-center justify-center transition-all peer-checked:bg-[#4565F4] peer-checked:border-[#4565F4] peer-checked:scale-105 shadow-xs">
                          <Check size={12} className="text-white hidden peer-checked:block" strokeWidth={3} />
                        </div>
                      </label>
                    </td>
                    {/* Title */}
                    <td className="px-4" style={{ verticalAlign: 'middle' }}>
                      <div className="flex items-center gap-2 overflow-hidden">
                        {job.imageUrl && <img src={job.imageUrl} className="w-7 h-7 rounded object-cover border border-gray-100 shrink-0" alt="" />}
                        <span className="truncate text-[13px] font-semibold text-[#333333]">{job.title}</span>
                      </div>
                    </td>
                    <td className="px-4 truncate text-[13px]" style={{ verticalAlign: 'middle' }}>{job.designation}</td>
                    <td className="px-4 truncate text-[13px]" style={{ verticalAlign: 'middle' }}>{job.salary}</td>
                    <td className="px-4 truncate text-[13px]" style={{ verticalAlign: 'middle' }}>{job.category}</td>
                    <td className="px-4 truncate text-[13px]" style={{ verticalAlign: 'middle' }}>{job.jobType}</td>
                    <td className="px-4 truncate text-[13px]" style={{ verticalAlign: 'middle' }}>{job.location}</td>
                    <td className="px-4 text-[13px] whitespace-nowrap" style={{ verticalAlign: 'middle' }}>{job.deadline}</td>
                    {/* Actions */}
                    <td className="px-4" style={{ verticalAlign: 'middle' }}>
                      <div className="flex items-center justify-end gap-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-[13px] font-semibold">
                          <button onClick={() => setViewingJob(job)} className="text-[#153B74] hover:underline cursor-pointer">View</button>
                          <span className="text-[#CCC] font-normal">|</span>
                          <button onClick={() => handleEditClick(job)} className="text-[#4565F4] hover:underline cursor-pointer">Edit</button>
                          <span className="text-[#CCC] font-normal">|</span>
                          <button onClick={() => { if (window.confirm(`Delete job "${job.title}"?`)) handleDeleteClick(job.id); }} className="text-[#F44336] hover:underline cursor-pointer">Delete</button>
                        </div>
                        {/* Toggle */}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(job.id)}
                          className="relative w-[28px] h-[16px] rounded-full transition-colors duration-200 outline-none cursor-pointer flex items-center shrink-0"
                          style={{ backgroundColor: job.status ? '#15C75A' : '#4565F4' }}
                        >
                          <motion.span
                            layout
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="absolute w-[10px] h-[10px] bg-white rounded-full shadow-xs"
                            style={{ left: job.status ? 'calc(100% - 13px)' : '3px' }}
                          />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        {jobs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-gray-50/50">
            <span className="text-[14px] text-[#666] font-medium">No live jobs posted</span>
            <p className="text-[12px] text-gray-400 mt-0.5">Click "Add/Post a Job" to list your first job posting.</p>
          </div>
        )}
      </div>

      {jobs.length > 0 && (
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      )}
    </div>
  );
}
