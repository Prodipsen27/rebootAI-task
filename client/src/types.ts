export interface Slider {
  id: string;
  name: string;
  imageUrl: string;
  status: boolean; // true = Active (Green), false = Inactive (Blue)
  checked?: boolean; // top-right checkbox state
}

export interface Job {
  id: string;
  title: string;
  designation: string;
  salary: string;
  category: string;
  jobType: string;
  location: string;
  deadline: string;
  status: boolean; // true = Active (Green), false = Inactive (Blue)
  checked?: boolean;
  skills?: string;
  imageUrl?: string;
  details?: string;
  /** Raw ISO date string from API — used when pre-filling the edit form */
  _rawDeadline?: string;
}

export interface MediaAsset {
  id: string;
  name: string;
  url: string;
  type: string;
  size: string;
  dimensions?: string;
  uploadedAt: string;
  checked?: boolean;
}

export interface Admin {
  _id: string;
  name: string;
  email: string;
  role: string;
}
