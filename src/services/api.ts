const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export interface ResourceData {
  id?: number;
  file_name: string;
  course: string;
  teacher?: string;
  type: string;
  drive_url: string;
  upload_date?: string;
  downloads?: number;
}

export const resourceApi = {
  /**
   * Upload a resource file
   */
  async uploadResource(formData: FormData) {
    const response = await fetch(`${API_BASE_URL}/resources/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to upload file');
    }

    return response.json();
  },

  /**
   * Get all resources
   */
  async getResources(params?: { search?: string; type?: string; course?: string }) {
    const queryParams = new URLSearchParams();
    if (params?.search) queryParams.append('search', params.search);
    if (params?.type) queryParams.append('type', params.type);
    if (params?.course) queryParams.append('course', params.course);

    const url = `${API_BASE_URL}/resources${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch resources');
    }

    const result = await response.json();
    return result.data as ResourceData[];
  },

  /**
   * Get single resource by ID
   */
  async getResourceById(id: number) {
    const response = await fetch(`${API_BASE_URL}/resources/${id}`);

    if (!response.ok) {
      throw new Error('Failed to fetch resource');
    }

    const result = await response.json();
    return result.data as ResourceData;
  },

  /**
   * Delete a resource
   */
  async deleteResource(id: number) {
    const response = await fetch(`${API_BASE_URL}/resources/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Failed to delete resource');
    }

    return response.json();
  },

  /**
   * Get download URL for a resource
   */
  async getDownloadUrl(id: number) {
    const response = await fetch(`${API_BASE_URL}/resources/${id}/download`);

    if (!response.ok) {
      throw new Error('Failed to get download URL');
    }

    const result = await response.json();
    return result.downloadUrl as string;
  },
};
