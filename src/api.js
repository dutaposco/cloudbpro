const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const api = {
  // Ambil list file
  getFiles: async () => {
    const response = await fetch(`${API_BASE_URL}/files`);
    if (!response.ok) throw new Error('Gagal mengambil data file');
    return response.json();
  },

  // Upload satu atau banyak file
  uploadFiles: async (files) => {
    const formData = new FormData();
    // Append each file to the 'files' field (matching backend multer config)
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error('Gagal upload file');
    return response.json();
  },

  // Hapus file
  deleteFile: async (filename) => {
    const response = await fetch(`${API_BASE_URL}/files/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Gagal menghapus file');
    return response.json();
  },

  // Tambahan helper jika dibutuhkan fetch konten text (untuk notepad)
  getTextContent: async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Gagal mengambil konten file');
    return response.text();
  }
};
