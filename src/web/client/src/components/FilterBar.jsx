import { FolderHeart, RefreshCw } from 'lucide-react';

export default function FilterBar({
  folders,
  selectedFolder,
  onSelectFolder,
  folderCounts,
  totalCount,
  sortBy,
  onSortChange,
  onRefresh,
  isRefreshing,
}) {
  return (
    <section className="filter-bar" aria-label="Bộ lọc album">
      <div className="folder-pills">
        <button
          type="button"
          className={`folder-pill ${selectedFolder === '__ALL__' ? 'active' : ''}`}
          onClick={() => onSelectFolder('__ALL__')}
        >
          <FolderHeart size={14} />
          <span>Tất cả</span>
          <span className="folder-count">{totalCount}</span>
        </button>

        {folderCounts[''] > 0 && folders.length > 0 && (
          <button
            type="button"
            className={`folder-pill ${selectedFolder === '' ? 'active' : ''}`}
            onClick={() => onSelectFolder('')}
          >
            <span>Thư mục chính</span>
            <span className="folder-count">{folderCounts['']}</span>
          </button>
        )}

        {folders.map((folder) => (
          <button
            key={folder}
            type="button"
            className={`folder-pill ${selectedFolder === folder ? 'active' : ''}`}
            onClick={() => onSelectFolder(folder)}
          >
            <span>{folder}</span>
            <span className="folder-count">{folderCounts[folder] || 0}</span>
          </button>
        ))}
      </div>

      <div className="filter-controls">
        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sắp xếp ảnh"
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="title">Tên A → Z</option>
          <option value="favorites">Yêu thích trước</option>
        </select>

        <button
          type="button"
          className="icon-btn"
          onClick={onRefresh}
          title="Quét lại thư mục cat meme"
          aria-label="Làm mới danh sách ảnh"
        >
          <RefreshCw size={15} className={isRefreshing ? 'spin' : ''} />
        </button>
      </div>
    </section>
  );
}
