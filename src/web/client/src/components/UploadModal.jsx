import { useRef, useState } from 'react';
import { FolderPlus, ImagePlus, Upload, X } from 'lucide-react';

export default function UploadModal({
  folders,
  defaultFolder,
  isStaticMode = false,
  onClose,
  onUploaded,
  onCreateFolder,
}) {
  const inputRef = useRef(null);
  const [selectedFolder, setSelectedFolder] = useState(
    defaultFolder && defaultFolder !== '__ALL__' ? defaultFolder : ''
  );
  const [newFolderName, setNewFolderName] = useState('');
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = (fileList) => {
    const picked = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!picked.length) {
      setError('Vui lòng chọn tệp hình ảnh (JPG, PNG, GIF, WebP...).');
      return;
    }
    setError('');
    setFiles((prev) => [...prev, ...picked].slice(0, 20));
  };

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    setError('');
    const created = await onCreateFolder(trimmed);
    if (created) {
      setSelectedFolder(created);
      setNewFolderName('');
    }
  };

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setError('');
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('files', f));
      const query = selectedFolder ? `?folder=${encodeURIComponent(selectedFolder)}` : '';
      const res = await fetch(`/api/upload${query}`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Tải lên thất bại');
      }
      onUploaded(data.count);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Thêm ảnh mới" onClick={onClose}>
      <div className="upload-dialog" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', margin: '0 0 0.25rem' }}>
          Thêm khoảnh khắc mèo mới
        </h2>
        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--plum-muted)' }}>
          {isStaticMode
            ? 'Trang đang chạy trên Vercel Cloud. Để thêm ảnh mới vào link QR, chép ảnh vào thư mục src/web/cat meme trên máy rồi deploy lại nhé.'
            : 'Ảnh sẽ được lưu trực tiếp vào thư mục cat meme của bạn.'}
        </p>

        {isStaticMode ? (
          <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="pill-btn primary" onClick={onClose}>
              Đã hiểu
            </button>
          </div>
        ) : (
          <>
        <div style={{ marginTop: '1rem' }}>
          <label className="field-label" htmlFor="upload-folder-select">
            Lưu vào thư mục con
          </label>
          <select
            id="upload-folder-select"
            className="dream-input"
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
          >
            <option value="">Thư mục chính (cat meme)</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.55rem' }}>
            <input
              type="text"
              className="dream-input"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Hoặc tạo thư mục con mới (vd: Mèo Ngủ)..."
            />
            <button
              type="button"
              className="pill-btn"
              onClick={handleCreateFolder}
              disabled={!newFolderName.trim()}
            >
              <FolderPlus size={15} />
              <span>Tạo</span>
            </button>
          </div>
        </div>

        <div
          className={`dropzone ${dragging ? 'dragging' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*"
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
          <ImagePlus size={30} style={{ color: 'var(--rose-ink)' }} />
          <p style={{ margin: '0.6rem 0 0.2rem', fontWeight: 500 }}>
            Kéo thả ảnh vào đây hoặc bấm để chọn
          </p>
          <span style={{ fontSize: '0.76rem', color: 'var(--plum-muted)' }}>
            Hỗ trợ JPG, PNG, GIF, WebP (tối đa 20 ảnh/lần)
          </span>
        </div>

        {files.length > 0 && (
          <div style={{ marginTop: '0.85rem', maxHeight: '120px', overflowY: 'auto', fontSize: '0.8rem' }}>
            {files.map((f, idx) => (
              <div
                key={`${f.name}-${idx}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '8px',
                  background: 'var(--bg-blush)',
                  marginBottom: '0.3rem',
                }}
              >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {f.name}
                </span>
                <button
                  type="button"
                  style={{ border: 'none', background: 'transparent', color: 'var(--rose-deep)' }}
                  onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Xóa khỏi danh sách"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {error && (
          <p style={{ color: '#b4234e', fontSize: '0.82rem', margin: '0.65rem 0 0' }}>{error}</p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem', marginTop: '1.1rem' }}>
          <button type="button" className="pill-btn" onClick={onClose}>
            Hủy
          </button>
          <button
            type="button"
            className="pill-btn primary"
            disabled={!files.length || uploading}
            onClick={handleUpload}
          >
            <Upload size={15} />
            <span>{uploading ? 'Đang tải lên...' : `Tải ${files.length || ''} ảnh lên`}</span>
          </button>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
