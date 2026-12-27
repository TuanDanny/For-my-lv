import { useEffect, useState } from 'react';
import { Heart, Send, Trash2, X } from 'lucide-react';

// Reply letter popup sharing the exact aesthetic and stationery layout of Frame 3's letter card.
export default function ReplyLetterModal({ initialReply, onClose, onSend, onClear }) {
  const [message, setMessage] = useState(initialReply?.message || '');
  const [sender, setSender] = useState(initialReply?.sender || 'Chị Thảo');
  const [sending, setSending] = useState(false);
  const hasExisting = Boolean(initialReply?.message?.trim());

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    setSending(true);
    try {
      await onSend({
        message: trimmed,
        sender: sender.trim() || 'Chị Thảo',
      });
      onClose();
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="modal-backdrop reply-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Viết thư nhắn lại cho Ân"
      onClick={onClose}
    >
      <div
        className="zoom-frame-card letter-card reply-letter-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Đóng"
        >
          <X size={18} />
        </button>

        <form onSubmit={handleSubmit} className="reply-letter-form">
          <div className="letter-card-head reply-letter-head">
            <span className="letter-salutation">Dear -Ân-,</span>
            <Heart size={18} className="letter-heart-icon" fill="currentColor" />
          </div>

          <textarea
            className="reply-stationery-textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Viết vài lời chị muốn nhắn lại ở đây nè..."
            rows={6}
            maxLength={1200}
            autoFocus
            aria-label="Nội dung thư nhắn lại"
          />

          <div className="reply-letter-footer">
            <label className="reply-sign-field">
              <span className="reply-sign-prefix">Từ</span>
              <input
                type="text"
                className="reply-sign-input"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="Chị Thảo"
                maxLength={40}
                aria-label="Tên người gửi"
              />
            </label>

            <div className="reply-footer-actions">
              {hasExisting && onClear && (
                <button
                  type="button"
                  className="reply-clear-btn"
                  onClick={async () => {
                    await onClear();
                    onClose();
                  }}
                >
                  <Trash2 size={13} strokeWidth={2} />
                  <span>Xóa</span>
                </button>
              )}

              <button
                type="submit"
                className="reply-send-btn"
                disabled={!message.trim() || sending}
              >
                <Send size={14} strokeWidth={2.2} />
                <span>{sending ? 'Đang gửi...' : 'Gửi'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
