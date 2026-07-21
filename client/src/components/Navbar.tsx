import React from 'react';
import { Search, Bell, FileText, Sliders, FolderOpen, PlusSquare, User, LogOut } from 'lucide-react';
import type { Admin } from '../types';

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: 'slider' | 'jobs' | 'media';
  setActiveTab: (tab: 'slider' | 'jobs' | 'media') => void;
  admin?: Admin | null;
  onLogout?: () => void;
}

export default function Navbar({ searchQuery, setSearchQuery, activeTab, setActiveTab, admin, onLogout }: NavbarProps) {
  // Dynamic search placeholder based on active tab
  const getSearchPlaceholder = () => {
    switch (activeTab) {
      case 'slider':
        return 'Search sliders by name...';
      case 'jobs':
        return 'Search jobs by title or category...';
      case 'media':
        return 'Search media files...';
      default:
        return 'Search...';
    }
  };

  return (
    <header className="border-b border-[#E5E7EB] bg-white sticky top-0 z-50 flex flex-col">
      {/* Main Row: Logo & Icons */}
      <div className="h-[64px] px-4 md:px-6 flex items-center justify-between w-full">
        {/* Left: Logo & Breadcrumbs (desktop only) */}
        <div className="flex items-center gap-4 md:gap-6">
          {/* Logo */}
          <div className="flex flex-col select-none cursor-pointer" onClick={() => setActiveTab('slider')}>
            <div className="flex items-center gap-1">
              <span className="text-[#102E63] font-extrabold text-[20px] md:text-[22px] tracking-tight leading-none">job</span>
              <span className="text-[#4565F4] font-extrabold text-[20px] md:text-[22px] tracking-tight leading-none">hunt</span>
            </div>
            <span className="text-[8px] text-[#666666] font-medium tracking-wider leading-none mt-1 uppercase">
              Powered by Reboot AI
            </span>
          </div>

          {/* Divider (desktop only) */}
          <div className="hidden lg:block h-6 w-[1px] bg-gray-200"></div>

          {/* Breadcrumbs / Dynamic Tab Selectors (desktop only) */}
          <nav className="hidden lg:flex items-center gap-5">
            <button
              onClick={() => setActiveTab('slider')}
              className={`flex items-center gap-2 text-[14px] font-semibold transition-colors cursor-pointer outline-none ${
                activeTab === 'slider' ? 'text-[#4565F4]' : 'text-[#333333] hover:text-[#4565F4]'
              }`}
            >
              <Sliders size={16} />
              <span>Slider</span>
              <span className="text-[#999] ml-1 font-semibold select-none">
                {activeTab === 'slider' ? '⌄' : '>'}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('jobs')}
              className={`flex items-center gap-2 text-[14px] font-semibold transition-colors cursor-pointer outline-none ${
                activeTab === 'jobs' ? 'text-[#4565F4]' : 'text-[#333333] hover:text-[#4565F4]'
              }`}
            >
              <FileText size={16} className={activeTab === 'jobs' ? 'text-[#4565F4]' : 'text-[#666]'} />
              <span>Job Managements</span>
              <span className="text-[#999] ml-1 font-semibold select-none">
                {activeTab === 'jobs' ? '⌄' : '>'}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('media')}
              className={`flex items-center gap-2 text-[14px] font-semibold transition-colors cursor-pointer outline-none ${
                activeTab === 'media' ? 'text-[#4565F4]' : 'text-[#333333] hover:text-[#4565F4]'
              }`}
            >
              <FolderOpen size={16} className={activeTab === 'media' ? 'text-[#4565F4]' : 'text-[#666]'} />
              <span>Media</span>
              <span className="text-[#999] ml-1 font-semibold select-none">
                {activeTab === 'media' ? '⌄' : '>'}
              </span>
            </button>
          </nav>
        </div>

        {/* Right side contents */}
        <div className="flex items-center gap-4 lg:gap-8">
          {/* Search Bar - Width: 470px, Height: 38px, Radius: 20px (Desktop only) */}
          <div className="relative w-[320px] xl:w-[470px] h-[38px] hidden lg:block">
            <input
              type="text"
              placeholder={getSearchPlaceholder()}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-full bg-white border border-[#E5E7EB] rounded-[20px] pl-4 pr-10 text-[14px] text-[#333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] transition-colors"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
              <Search size={16} />
            </div>
          </div>

          {/* Action Icons - Spacing: 24px */}
          <div className="flex items-center gap-4 md:gap-6">
            <button
              title="Create Document"
              className="text-[#333] hover:text-[#4565F4] transition-colors cursor-pointer"
            >
              <PlusSquare size={20} />
            </button>

            <button
              title="Notifications"
              className="relative text-[#333] hover:text-[#4565F4] transition-colors cursor-pointer"
            >
              <Bell size={20} />
              <span className="absolute top-0.5 right-0.5 w-[7px] h-[7px] bg-[#F44336] rounded-full"></span>
            </button>

            {/* User Profile Avatar */}
            <button
              title={admin ? `${admin.name || admin.email} (${admin.role})` : 'Profile'}
              className="w-8 h-8 rounded-full bg-[#102E63] text-white flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer border border-[#E5E7EB] relative"
            >
              {admin?.name ? (
                <span className="text-[11px] font-bold uppercase leading-none">
                  {admin.name.slice(0, 2)}
                </span>
              ) : (
                <User size={16} />
              )}
            </button>

            {/* Logout Button */}
            {onLogout && (
              <button
                title="Logout"
                onClick={onLogout}
                className="text-[#333] hover:text-[#F44336] transition-colors cursor-pointer"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Header for Navigation and Search (Visible only on Tablet & Mobile) */}
      <div className="lg:hidden border-t border-[#E5E7EB] px-4 py-2.5 bg-[#F9FAFB] flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        {/* Navigation Tabs - Always visible with scroll indicator */}
        <nav className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('slider')}
            className={`flex items-center gap-1.5 text-[13px] font-bold transition-colors cursor-pointer outline-none whitespace-nowrap px-2.5 py-1.5 rounded-[4px] ${
              activeTab === 'slider' 
                ? 'bg-blue-50 text-[#4565F4]' 
                : 'text-[#333333] hover:text-[#4565F4]'
            }`}
          >
            <Sliders size={14} />
            <span>Slider</span>
            <span className="text-gray-400 font-normal">&gt;</span>
          </button>

          <button
            onClick={() => setActiveTab('jobs')}
            className={`flex items-center gap-1.5 text-[13px] font-bold transition-colors cursor-pointer outline-none whitespace-nowrap px-2.5 py-1.5 rounded-[4px] ${
              activeTab === 'jobs' 
                ? 'bg-blue-50 text-[#4565F4]' 
                : 'text-[#333333] hover:text-[#4565F4]'
            }`}
          >
            <FileText size={14} className={activeTab === 'jobs' ? 'text-[#4565F4]' : 'text-[#666]'} />
            <span>Job Managements</span>
            <span className="text-gray-400 font-bold">⌄</span>
          </button>

          <button
            onClick={() => setActiveTab('media')}
            className={`flex items-center gap-1.5 text-[13px] font-bold transition-colors cursor-pointer outline-none whitespace-nowrap px-2.5 py-1.5 rounded-[4px] ${
              activeTab === 'media' 
                ? 'bg-blue-50 text-[#4565F4]' 
                : 'text-[#333333] hover:text-[#4565F4]'
            }`}
          >
            <FolderOpen size={14} className={activeTab === 'media' ? 'text-[#4565F4]' : 'text-[#666]'} />
            <span>Media</span>
            <span className="text-gray-400 font-bold">⌄</span>
          </button>
        </nav>

        {/* Search Input for Mobile/Tablet */}
        <div className="relative w-full sm:w-[240px] md:w-[320px] h-[36px] shrink-0">
          <input
            type="text"
            placeholder={getSearchPlaceholder()}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-full bg-white border border-[#E5E7EB] rounded-[18px] pl-3.5 pr-8 text-[13px] text-[#333] placeholder-[#999999] focus:outline-none focus:border-[#4565F4] transition-colors shadow-sm"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <Search size={14} />
          </div>
        </div>
      </div>
    </header>
  );
}
