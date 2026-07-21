/**
 * api.ts — Token-aware API client for the jobhunt backend.
 *
 * Base URL is proxied by Vite dev server (/api/v1 → localhost:5000/api/v1).
 * All protected routes attach the JWT from localStorage automatically.
 */

const BASE = import.meta.env.VITE_API_BASE || '/api/v1';

// ─────────────────────────────────────────────────────────────────────────────
// Core fetch wrapper
// ─────────────────────────────────────────────────────────────────────────────

function getToken(): string | null {
  return localStorage.getItem('jh_token');
}

async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  // Do NOT set Content-Type for FormData — browser sets multipart boundary automatically.
  if (!(options.body instanceof FormData)) {
    (headers as Record<string, string>)['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  let json: unknown;
  try {
    json = await res.json();
  } catch {
    throw new Error(`Server returned non-JSON response (${res.status})`);
  }

  if (!res.ok) {
    const msg = (json as { message?: string })?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return json as T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Response types (server shapes)
// ─────────────────────────────────────────────────────────────────────────────

export interface ApiSlider {
  _id: string;
  name: string;
  image: string;
  status: boolean;
  order: number;
  createdAt: string;
}

export interface ApiJob {
  _id: string;
  title: string;
  designation: string;
  salary: string;
  jobType: string;
  category: string;
  location: string;
  deadline: string;
  image: string;
  skills: string[];
  description: string;
  status: boolean;
  createdAt: string;
}

export interface ApiGalleryImage {
  _id: string;
  name: string;
  image: string;
  status: boolean;
  createdAt: string;
}

export interface ApiGalleryVideo {
  _id: string;
  name: string;
  videoLink: string;
  videoFile: string;
  thumbnail: string;
  status: boolean;
  createdAt: string;
}

export interface ApiAdmin {
  _id: string;
  name: string;
  email: string;
  role: string;
}

interface ListResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface SingleResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ─────────────────────────────────────────────────────────────────────────────
// Auth API
// ─────────────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (body: { name?: string; email: string; password: string; role?: string }) =>
    apiFetch<SingleResponse<{ admin: ApiAdmin; token: string }>>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiFetch<SingleResponse<{ admin: ApiAdmin; token: string }>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  me: () =>
    apiFetch<SingleResponse<{ admin: ApiAdmin }>>('/auth/me'),

  logout: () =>
    apiFetch<SingleResponse<null>>('/auth/logout', { method: 'POST' }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Sliders API
// ─────────────────────────────────────────────────────────────────────────────

export const sliderApi = {
  list: (page = 1, limit = 50) =>
    apiFetch<ListResponse<ApiSlider>>(`/sliders?page=${page}&limit=${limit}`),

  create: (formData: FormData) =>
    apiFetch<SingleResponse<{ slider: ApiSlider }>>('/sliders', {
      method: 'POST',
      body: formData,
    }),

  toggleStatus: (id: string) =>
    apiFetch<SingleResponse<{ slider: ApiSlider }>>(`/sliders/${id}/status`, {
      method: 'PATCH',
    }),

  update: (id: string, formData: FormData) =>
    apiFetch<SingleResponse<{ slider: ApiSlider }>>(`/sliders/${id}`, {
      method: 'PUT',
      body: formData,
    }),

  delete: (id: string) =>
    apiFetch<SingleResponse<null>>(`/sliders/${id}`, { method: 'DELETE' }),

  bulkDelete: (ids: string[]) =>
    apiFetch<SingleResponse<{ deletedCount: number }>>('/sliders', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Jobs API
// ─────────────────────────────────────────────────────────────────────────────

export const jobApi = {
  list: (page = 1, limit = 50) =>
    apiFetch<ListResponse<ApiJob>>(`/jobs?page=${page}&limit=${limit}`),

  create: (formData: FormData) =>
    apiFetch<SingleResponse<{ job: ApiJob }>>('/jobs', {
      method: 'POST',
      body: formData,
    }),

  update: (id: string, formData: FormData) =>
    apiFetch<SingleResponse<{ job: ApiJob }>>(`/jobs/${id}`, {
      method: 'PUT',
      body: formData,
    }),

  toggleStatus: (id: string) =>
    apiFetch<SingleResponse<{ job: ApiJob }>>(`/jobs/${id}/status`, {
      method: 'PATCH',
    }),

  delete: (id: string) =>
    apiFetch<SingleResponse<null>>(`/jobs/${id}`, { method: 'DELETE' }),

  bulkDelete: (ids: string[]) =>
    apiFetch<SingleResponse<{ deletedCount: number }>>('/jobs', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Media API
// ─────────────────────────────────────────────────────────────────────────────

export const mediaApi = {
  listImages: (page = 1, limit = 50) =>
    apiFetch<ListResponse<ApiGalleryImage>>(`/media/images?page=${page}&limit=${limit}`),

  uploadImage: (formData: FormData) =>
    apiFetch<SingleResponse<{ image: ApiGalleryImage }>>('/media/images', {
      method: 'POST',
      body: formData,
    }),

  replaceImage: (id: string, formData: FormData) =>
    apiFetch<SingleResponse<{ image: ApiGalleryImage }>>(`/media/images/${id}`, {
      method: 'PUT',
      body: formData,
    }),

  deleteImage: (id: string) =>
    apiFetch<SingleResponse<null>>(`/media/images/${id}`, { method: 'DELETE' }),

  bulkDeleteImages: (ids: string[]) =>
    apiFetch<SingleResponse<{ deletedCount: number }>>('/media/images', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    }),

  listVideos: (page = 1, limit = 50) =>
    apiFetch<ListResponse<ApiGalleryVideo>>(`/media/videos?page=${page}&limit=${limit}`),

  addVideo: (body: { name: string; videoLink?: string } | FormData) =>
    apiFetch<SingleResponse<{ video: ApiGalleryVideo }>>('/media/videos', {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  replaceVideo: (id: string, body: { name?: string; videoLink?: string } | FormData) =>
    apiFetch<SingleResponse<{ video: ApiGalleryVideo }>>(`/media/videos/${id}`, {
      method: 'PUT',
      body: body instanceof FormData ? body : JSON.stringify(body),
    }),

  deleteVideo: (id: string) =>
    apiFetch<SingleResponse<null>>(`/media/videos/${id}`, { method: 'DELETE' }),

  bulkDeleteVideos: (ids: string[]) =>
    apiFetch<SingleResponse<{ deletedCount: number }>>('/media/videos', {
      method: 'DELETE',
      body: JSON.stringify({ ids }),
    }),
};

// ─────────────────────────────────────────────────────────────────────────────
// Shape mappers — convert server docs to frontend types
// ─────────────────────────────────────────────────────────────────────────────

import type { Slider, Job, MediaAsset } from './types';

export function mapSlider(s: ApiSlider): Slider {
  return {
    id: s._id,
    name: s.name,
    imageUrl: s.image,
    status: s.status,
    checked: false,
  };
}

export function mapJob(j: ApiJob): Job {
  return {
    id: j._id,
    title: j.title,
    designation: j.designation,
    salary: j.salary,
    category: j.category,
    jobType: j.jobType,
    location: j.location,
    deadline: j.deadline ? new Date(j.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
    status: j.status,
    checked: false,
    skills: j.skills?.join(', ') ?? '',
    imageUrl: j.image || '',
    details: j.description || '',
    // Store raw deadline for form editing
    _rawDeadline: j.deadline,
  } as Job;
}

export function mapImage(img: ApiGalleryImage): MediaAsset {
  return {
    id: img._id,
    name: img.name,
    url: img.image,
    type: 'image',
    size: '—',
    uploadedAt: new Date(img.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    checked: false,
  };
}

export function mapVideo(vid: ApiGalleryVideo): MediaAsset {
  return {
    id: vid._id,
    name: vid.name,
    url: vid.videoLink || vid.videoFile || '',
    type: 'video',
    size: '—',
    uploadedAt: new Date(vid.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    checked: false,
  };
}
