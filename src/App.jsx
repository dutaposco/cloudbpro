import React, { useState, useEffect, useRef } from 'react';
import {
  Cloud,
  Files,
  HardDrive,
  Clock,
  Star,
  Trash2,
  Plus,
  Search,
  LayoutGrid,
  List,
  Bell,
  User,
  ChevronRight,
  ImageIcon,
  FileText,
  Video,
  Music,
  MoreVertical,
  Upload,
  Loader2,
  Download,
  RotateCcw,
  Save,
  FileEdit,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from './api';
import './App.css';

const BUCKET_NAME = 'files';

function App() {
  const [activeTab, setActiveTab] = useState('All Files');
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isNotepadOpen, setIsNotepadOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [editingNotePath, setEditingNotePath] = useState(null);
  const [previewFile, setPreviewFile] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const data = await api.getFiles();

      const formattedFiles = data.map(file => {
        const extension = file.name.split('.').pop().toLowerCase();
        let type = 'doc';
        if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(extension)) type = 'image';
        if (['mp4', 'mov', 'avi', 'webm'].includes(extension)) type = 'video';
        if (['mp3', 'wav', 'ogg'].includes(extension)) type = 'music';

        return {
          id: file.name, // Use name as ID since it's unique enough for now
          name: file.name,
          realPath: file.name,
          type,
          url: file.url,
          size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
          date: new Date(file.created_at).toLocaleDateString(),
          starred: false
        };
      });

      setFiles(formattedFiles);
    } catch (err) {
      console.error('Error fetching files:', err);
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    const fileList = e.target.files || e.dataTransfer.files;
    if (!fileList || fileList.length === 0) return;

    try {
      setIsUploading(true);
      await api.uploadFiles(fileList);
      fetchFiles();
    } catch (err) {
      alert(`Upload failed: ${err.message}. Pastikan backend Node.js Anda aktif dan folder uploads bisa diakses.`);
      console.error('Upload failed:', err);
    } finally {
      setIsUploading(false);
      setIsDragging(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteFile = async (realPath) => {
    if (!window.confirm('Hapus file ini secara permanen?')) return;

    try {
      await api.deleteFile(realPath);
      fetchFiles();
    } catch (err) {
      console.error('Delete failed:', err);
      alert('Gagal menghapus file: ' + err.message);
    }
  };

  const downloadFile = (url, fileName) => {
    const link = document.createElement('a');
    const cleanName = fileName || url.split('/').pop().split('-').slice(1).join('-') || 'download';

    link.href = url;
    link.download = cleanName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileClick = (file) => {
    // Single click logic can be kept simple or removed if double click is preferred
  };

  const handleDoubleClick = (file) => {
    if (file.type === 'doc' && file.name.toLowerCase().endsWith('.txt')) {
      openNoteInNotepad(file.realPath, file.url);
    } else {
      setPreviewFile(file);
    }
  };

  const openNoteInNotepad = async (realPath, url) => {
    try {
      setLoading(true);
      const text = await api.getTextContent(url);

      const fileName = realPath.split('-').slice(1).join('-') || realPath;
      setNoteTitle(fileName.replace('.txt', ''));
      setNoteContent(text);
      setEditingNotePath(realPath);
      setIsNotepadOpen(true);
    } catch (err) {
      console.error('Failed to open note:', err);
      alert('Gagal membuka catatan');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async () => {
    if (!noteTitle.trim()) {
      alert('Masukkan judul catatan!');
      return;
    }

    try {
      setIsSavingNote(true);
      const fileName = noteTitle.trim().endsWith('.txt')
        ? noteTitle.trim()
        : `${noteTitle.trim()}.txt`;

      const blob = new Blob([noteContent], { type: 'text/plain' });
      const file = new File([blob], fileName, { type: 'text/plain' });

      // If editing, delete old file first (or backend can handle upsert/overwrite)
      if (editingNotePath) {
        await api.deleteFile(editingNotePath);
      }

      await api.uploadFiles([file]);

      setIsNotepadOpen(false);
      setNoteTitle('');
      setNoteContent('');
      setEditingNotePath(null);
      fetchFiles();
    } catch (err) {
      console.error('Save note failed:', err);
      alert('Gagal menyimpan catatan: ' + err.message);
    } finally {
      setIsSavingNote(false);
    }
  };

  const createNewNote = () => {
    setNoteTitle('');
    setNoteContent('');
    setEditingNotePath(null);
    setIsNotepadOpen(true);
  };



  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleUpload(e);
  };

  const getFileIcon = (type, size = 20) => {
    switch (type) {
      case 'image': return <ImageIcon size={size} className="text-cyan-400" />;
      case 'video': return <Video size={size} className="text-purple-400" />;
      case 'music': return <Music size={size} className="text-pink-400" />;
      default: return <FileText size={size} className="text-indigo-400" />;
    }
  };



  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar glass">
        <div className="logo-container">
          <div className="logo-icon">
            <Cloud size={28} color="#6366f1" fill="#6366f1" fillOpacity={0.2} />
          </div>
          <span className="logo-text">CloudBPRO</span>
        </div>

        <input
          type="file"
          ref={fileInputRef}
          style={{ display: 'none' }}
          onChange={handleUpload}
          multiple
        />

        <button
          className="btn-primary upload-btn"
          onClick={() => fileInputRef.current.click()}
          disabled={isUploading}
        >
          {isUploading ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
          <span>{isUploading ? 'Uploading...' : 'Add New'}</span>
        </button>

        <nav className="side-nav">
          <NavItem active={activeTab === 'All Files'} onClick={() => setActiveTab('All Files')} icon={<Files size={20} />} label="All Files" />
          <NavItem active={false} onClick={createNewNote} icon={<FileEdit size={20} />} label="New Note" />
        </nav>

        <div className="storage-card glass">
          <div className="storage-info">
            <div className="storage-header">
              <HardDrive size={16} />
              <span>Storage</span>
            </div>
            <span className="storage-usage">
              {files.length > 0 ? (Math.min(files.length * 2, 100)).toString() + '%' : '0%'} used
            </span>
          </div>
          <div className="progress-bar">
            <motion.div
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: files.length > 0 ? (Math.min(files.length * 2, 100)).toString() + '%' : '0%' }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
          <span className="storage-detail">Ubuntu Server Ready</span>
        </div>


      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="main-header">
          <div className="search-bar glass">
            <Search size={18} className="text-secondary" />
            <input
              type="text"
              placeholder="Search your files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="header-actions">
            <button className="btn-icon"><Bell size={20} /></button>
            <div className="user-profile glass">
              <div className="avatar">
                <User size={20} />
              </div>
              <span className="username">BPRO</span>
            </div>
          </div>
        </header>

        <section className="content-section">
          <div className="section-header">
            <div className="breadcrumb">
              <span>Cloud Storage</span>
              <ChevronRight size={14} />
              <span className="active">{activeTab}</span>
            </div>

            <div className="view-controls">
              <button
                className={`btn-icon ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                className={`btn-icon ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <List size={18} />
              </button>
            </div>
          </div>

          <div
            className={`upload-dropzone glass ${isDragging ? 'dragging' : ''}`}
            onClick={() => fileInputRef.current.click()}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <Upload size={32} className={isDragging ? 'text-accent-primary animate-bounce' : 'text-accent-secondary'} />
            <h3>{isDragging ? 'Release to upload' : 'Drop your files here to upload'}</h3>
            <p>Direct upload to Ubuntu Server (Supports multiple files)</p>
          </div>

          {loading ? (
            <div className="loading-state">
              <Loader2 size={40} className="animate-spin text-accent-primary" />
              <p>Fetching your files...</p>
            </div>
          ) : (
            <div className={`file-display ${viewMode}`}>
              <AnimatePresence>
                {files
                  .filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((file, idx) => (
                    <motion.div
                      key={file.realPath}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: idx * 0.05 }}
                      className="file-card glass"
                      onDoubleClick={() => handleDoubleClick(file)}
                    >
                      <div className="file-icon-wrapper overflow-hidden">
                        {file.type === 'image' ? (
                          <img src={file.url} alt={file.name} className="file-preview-image" loading="lazy" />
                        ) : file.type === 'video' ? (
                          <video src={file.url} className="file-preview-video" muted />
                        ) : (
                          getFileIcon(file.type, viewMode === 'grid' ? 48 : 20)
                        )}
                      </div>
                      <div className="file-info">
                        <span className="file-name" title="Double-click to preview">
                          {file.name.split('-').slice(1).join('-') || file.name}
                        </span>
                        <span className="file-meta">{file.date} • {file.size}</span>
                      </div>
                      <div className="card-actions">
                        <button className="btn-icon" onClick={() => downloadFile(file.realPath, file.name.split('-').slice(1).join('-'))} title="Download to PC">
                          <Download size={16} className="text-accent-secondary" />
                        </button>
                        <button className="btn-icon" onClick={() => deleteFile(file.realPath)} title="Delete">
                          <Trash2 size={16} className="text-red-400" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
              </AnimatePresence>
              {!loading && files.length === 0 && (
                <div className="empty-state">
                  <Files size={64} className="text-secondary opacity-20" />
                  <p>No files found. Start by uploading some!</p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Notepad Modal */}
      <AnimatePresence>
        {isNotepadOpen && (
          <motion.div
            className="notepad-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="notepad-modal glass"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <header className="notepad-header">
                <div className="notepad-title-group">
                  <FileText className="text-accent-primary" size={24} />
                  <input
                    type="text"
                    placeholder="Judul Catatan..."
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="notepad-title-input"
                  />
                </div>
                <div className="notepad-actions">
                  <button
                    className="btn-primary"
                    onClick={handleSaveNote}
                    disabled={isSavingNote}
                  >
                    {isSavingNote ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Save size={18} />
                    )}
                    <span>{isSavingNote ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button className="btn-icon" onClick={() => setIsNotepadOpen(false)}>
                    <X size={20} />
                  </button>
                </div>
              </header>
              <textarea
                className="notepad-textarea"
                placeholder="Mulai mengetik di sini..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                autoFocus
              />
              <footer className="notepad-footer">
                <span>{noteContent.length} characters</span>
                <span>{noteContent.split(/\s+/).filter(Boolean).length} words</span>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* File Preview Modal */}
      <AnimatePresence>
        {previewFile && (
          <motion.div
            className="preview-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewFile(null)}
          >
            <motion.div
              className="preview-content glass"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <header className="preview-header">
                <div className="preview-title-info">
                  {getFileIcon(previewFile.type)}
                  <div className="preview-title-text">
                    <h3>{previewFile.name.split('-').slice(1).join('-') || previewFile.name}</h3>
                    <span>{previewFile.date} • {previewFile.size}</span>
                  </div>
                </div>
                <div className="preview-actions">
                  <button className="btn-icon" onClick={() => downloadFile(previewFile.realPath, previewFile.name.split('-').slice(1).join('-'))}>
                    <Download size={20} />
                  </button>
                  <button className="btn-icon" onClick={() => setPreviewFile(null)}>
                    <X size={20} />
                  </button>
                </div>
              </header>

              <div className="preview-body">
                {previewFile.type === 'image' && (
                  <img src={previewFile.url} alt={previewFile.name} className="preview-image" />
                )}
                {previewFile.type === 'video' && (
                  <video src={previewFile.url} controls autoPlay className="preview-video" />
                )}
                {previewFile.type === 'music' && (
                  <div className="audio-preview-container">
                    <Music size={64} className="text-pink-400 mb-4" />
                    <audio src={previewFile.url} controls autoPlay className="preview-audio" />
                  </div>
                )}
                {previewFile.type === 'doc' && !previewFile.name.toLowerCase().endsWith('.txt') && (
                  <div className="doc-preview-container">
                    <FileText size={64} className="text-indigo-400 mb-4" />
                    <p>Format file ini tidak dapat ditampilkan langsung.</p>
                    <button className="btn-primary" onClick={() => downloadFile(previewFile.realPath, previewFile.name)}>
                      Download untuk melihat
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <motion.div
      className={`nav-item ${active ? 'active' : ''}`}
      onClick={onClick}
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="nav-icon">{icon}</div>
      <span className="nav-label">{label}</span>
      {active && <motion.div className="active-indicator" layoutId="activeNav" />}
    </motion.div>
  );
}

export default App;
