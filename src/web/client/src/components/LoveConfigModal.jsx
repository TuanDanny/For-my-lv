import { useEffect, useState } from 'react';
import { Heart, Save, X } from 'lucide-react';

export default function LoveConfigModal({ loveConfig, onClose, onSave }) {
  const [form, setForm] = useState(loveConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(loveConfig);
  }, [loveConfig]);

  const updateField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const updateCard = (idx, side, val) => {
    setForm((prev) => ({
      ...prev,
      secretCards: prev.secretCards.map((c, i) => (i === idx ? { ...c, [side]: val } : c)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Tùy chỉnh lời nhắn bí mật" onClick={onClose}>
      <div className="upload-dialog love-config-dialog" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Heart size={20} style={{ color: 'var(--leaf-sage)' }} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', margin: 0 }}>
            Tùy chỉnh lời nhắn cho người yêu
          </h2>
        </div>
        <p style={{ margin: '0.3rem 0 1rem', fontSize: '0.83rem', color: 'var(--plum-muted)' }}>
          Điền tên người thương và những câu chữ riêng tư để tạo bất ngờ khi bạn ấy mở link.
        </p>

        <form onSubmit={handleSubmit} className="love-form-scroll">
          <div className="love-form-row">
            <div>
              <label className="field-label" htmlFor="lc-recipient">Tên người thương</label>
              <input
                id="lc-recipient"
                className="dream-input"
                value={form.recipientName}
                onChange={(e) => updateField('recipientName', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="lc-sender">Chữ ký của bạn</label>
              <input
                id="lc-sender"
                className="dream-input"
                value={form.senderName}
                onChange={(e) => updateField('senderName', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="lc-teaser">Lời gợi tò mò ngoài phong thư</label>
            <input
              id="lc-teaser"
              className="dream-input"
              value={form.envelopeTeaser}
              onChange={(e) => updateField('envelopeTeaser', e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="lc-hero">Tiêu đề chính đầu trang (xuống dòng được)</label>
            <textarea
              id="lc-hero"
              className="dream-textarea"
              style={{ minHeight: '68px' }}
              value={form.heroTitle}
              onChange={(e) => updateField('heroTitle', e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="lc-letter">Nội dung bức thư Frame 3 (120–150 chữ)</label>
            <textarea
              id="lc-letter"
              className="dream-textarea"
              style={{ minHeight: '140px' }}
              value={form.letterBody || ''}
              onChange={(e) => updateField('letterBody', e.target.value)}
              placeholder="Viết bức thư khoảng 120–150 chữ gửi chị Thảo tại đây..."
            />
          </div>

          <div>
            <label className="field-label" htmlFor="lc-quote">Câu trích dẫn khi cuộn trang</label>
            <textarea
              id="lc-quote"
              className="dream-textarea"
              value={form.storyQuote}
              onChange={(e) => updateField('storyQuote', e.target.value)}
            />
          </div>

          <div className="love-cards-edit">
            <span className="field-label">3 Thẻ lật bí mật</span>
            {form.secretCards.map((c, idx) => (
              <div key={idx} className="love-card-group">
                <input
                  className="dream-input"
                  value={c.front}
                  onChange={(e) => updateCard(idx, 'front', e.target.value)}
                  placeholder={`Mặt trước thẻ ${idx + 1}`}
                />
                <textarea
                  className="dream-textarea"
                  style={{ minHeight: '60px' }}
                  value={c.back}
                  onChange={(e) => updateCard(idx, 'back', e.target.value)}
                  placeholder={`Nội dung bí mật thẻ ${idx + 1}`}
                />
              </div>
            ))}
          </div>

          <div>
            <label className="field-label" htmlFor="lc-finale-title">Tiêu đề bất ngờ cuối trang</label>
            <input
              id="lc-finale-title"
              className="dream-input"
              value={form.finaleTitle}
              onChange={(e) => updateField('finaleTitle', e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="lc-finale-msg">Lời nhắn ngọt ngào cuối trang</label>
            <textarea
              id="lc-finale-msg"
              className="dream-textarea"
              value={form.finaleMessage}
              onChange={(e) => updateField('finaleMessage', e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.55rem', paddingTop: '0.4rem' }}>
            <button type="button" className="pill-btn" onClick={onClose}>
              Đóng
            </button>
            <button type="submit" className="pill-btn primary" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Đang lưu...' : 'Lưu lời nhắn'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
