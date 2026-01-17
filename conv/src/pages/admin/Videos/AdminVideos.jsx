import React, { useState, useEffect } from 'react';
import apiClient from '../../../api/client';
import { useNotification } from '../../../context/NotificationContext';
import { FaTrash, FaUpload, FaVideo } from 'react-icons/fa';

/**
 * AdminVideos Component
 * Allows uploading and managing videos for the About page.
 */
const AdminVideos = () => {
    const { success, error: showError } = useNotification();
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    
    // Form State
    const [title, setTitle] = useState('');
    const [file, setFile] = useState(null);

    useEffect(() => {
        fetchVideos();
    }, []);

    const fetchVideos = async () => {
        try {
            const response = await apiClient.get('/api/admin/videos.php');
            if (response.data.success) {
                setVideos(response.data.videos);
            }
        } catch (err) {
            console.error('Failed to load videos', err);
            showError('Failed to load videos');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        
        if (!file) {
            showError('Please select a video file');
            return;
        }

        const formData = new FormData();
        formData.append('video', file);
        // Title is optional, backend handles it

        // Basic client-side size check (informational)
        const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
        if (file.size > 20 * 1024 * 1024) { // 20MB warning
             console.warn(`Large file upload: ${sizeInMB}MB. This might fail on some servers.`);
        }

        setUploading(true);
        try {
            const response = await apiClient.post('/api/admin/videos.php', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.success) {
                success('Video uploaded successfully!');
                setFile(null);
                // Reset file input
                document.getElementById('videoInput').value = '';
                fetchVideos(); // Refresh list
            }
        } catch (err) {
            console.error('Upload failed', err);
            showError(err.response?.data?.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this video?')) return;

        try {
            const response = await apiClient.delete(`/api/admin/videos.php?id=${id}`);
            if (response.data.success) {
                success('Video deleted');
                setVideos(videos.filter(v => v.id !== id));
            }
        } catch (err) {
            console.error('Delete failed', err);
            showError('Failed to delete video');
        }
    };

    return (
        <div className="admin-page">
            <div className="admin-header">
                <div className="admin-header-title">
                    <h2>Content Management › Videos</h2>
                </div>
            </div>

            <div className="admin-main">
                <div className="admin-content-grid" style={{display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px'}}>
                    
                    {/* Upload Card */}
                    <div className="admin-card upload-zone-wrapper">
                        <h3>Upload New Video</h3>
                        <p style={{fontSize: '13px', color: '#666', marginBottom: '20px'}}>Add videos to the "Our Story" section.</p>
                        
                        <form onSubmit={handleUpload}>
                            <div 
                                className="upload-zone"
                                onClick={() => document.getElementById('videoInput').click()}
                            >
                                <div className="upload-icon">
                                    <FaUpload />
                                </div>
                                <h4 style={{margin: '0', color: '#555'}}>Click to Upload</h4>
                                <p style={{margin: '5px 0 0', fontSize: '13px', color: '#999'}}>MP4 or WebM (Max 100MB)</p>
                                
                                <input 
                                    id="videoInput"
                                    type="file" 
                                    accept="video/mp4,video/webm"
                                    onChange={handleFileChange}
                                    style={{display: 'none'}}
                                />
                            </div>

                            {file && (
                                <div className="file-info">
                                    <FaVideo style={{marginRight: '8px'}} />
                                    {file.name}
                                </div>
                            )}

                            <button 
                                type="submit" 
                                className="btn btn-primary"
                                disabled={uploading || !file}
                                style={{
                                    width: '100%', 
                                    padding: '12px', 
                                    marginTop: '20px',
                                    background: uploading || !file ? '#ccc' : '#d4a574', 
                                    color: 'white', 
                                    border: 'none', 
                                    borderRadius: '6px',
                                    cursor: uploading || !file ? 'not-allowed' : 'pointer',
                                    fontWeight: '600'
                                }}
                            >
                                {uploading ? 'Uploading...' : 'Publish Video'}
                            </button>
                        </form>
                    </div>

                    {/* Video Grid */}
                    <div className="admin-video-list-wrapper">
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px'}}>
                            <h3 style={{margin: 0}}>Video Library ({videos.length})</h3>
                        </div>
                        
                        {loading ? (
                            <p>Loading videos...</p>
                        ) : videos.length === 0 ? (
                            <div className="admin-card" style={{textAlign: 'center', padding: '50px', color: '#888'}}>
                                <FaVideo size={48} style={{opacity: 0.2, marginBottom: '20px'}} />
                                <p>No videos uploaded yet.</p>
                            </div>
                        ) : (
                            <div className="admin-video-grid">
                                {videos.map(video => (
                                    <div key={video.id} className="admin-video-card">
                                        <div className="card-video-preview">
                                            <video src={`/${video.video_path}`} />
                                            <div style={{
                                                position: 'absolute', 
                                                top: '10px', 
                                                right: '10px', 
                                                background: 'rgba(0,0,0,0.6)', 
                                                color: 'white', 
                                                padding: '2px 8px', 
                                                borderRadius: '4px',
                                                fontSize: '11px',
                                                fontWeight: '600'
                                            }}>MP4</div>
                                        </div>
                                        <div className="card-video-info">
                                            <div className="card-video-title" title={video.title}>{video.title}</div>
                                            <div className="card-video-date">Added {new Date(video.created_at).toLocaleDateString()}</div>
                                            <button 
                                                className="btn-delete-video"
                                                onClick={() => handleDelete(video.id)}
                                            >
                                                <FaTrash size={12} /> Remove Video
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminVideos;
