import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, Sparkles, X } from 'lucide-react';

export default function QrShareModal({ loveConfig, onClose }) {
  const [targetUrl, setTargetUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : ''
  );
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const clean = targetUrl.trim();
    if (!clean) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(clean, {
      width: 900,
      margin: 2,
      color: {
        dark: '#134E6F',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [targetUrl]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadFrameCard = () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Soft pearl-white card background for shadow-box frame
    ctx.fillStyle = '#FCFDFD';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#D5E8EA';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

    ctx.fillStyle = '#15323E';
    ctx.font = '600 66px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Gửi ${loveConfig?.recipientName || 'Cậu'}`, canvas.width / 2, 210);

    ctx.fillStyle = '#3D9970';
    ctx.font = '500 30px sans-serif';
    ctx.fillText('♥', canvas.width / 2, 275);

    ctx.fillStyle = '#43626D';
    ctx.font = '32px sans-serif';
    const lines = [
      'Mong mỗi lần nhìn thấy góc nhỏ này,',
      'cậu đều có lý do để mỉm cười thật nhẹ.',
      'Quét mã QR bên dưới để mở điều bí mật nhé.',
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, canvas.width / 2, 390 + idx * 54);
    });

    const qrImg = new Image();
    qrImg.onload = () => {
      const size = 470;
      const x = (canvas.width - size) / 2;
      const y = 650;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x - 24, y - 24, size + 48, size + 48);
      ctx.strokeStyle = '#D5E8EA';
      ctx.lineWidth = 4;
      ctx.strokeRect(x - 24, y - 24, size + 48, size + 48);
      ctx.drawImage(qrImg, x, y, size, size);

      ctx.fillStyle = '#227C9D';
      ctx.font = 'italic 30px Georgia, serif';
      ctx.fillText('Quét bằng Camera iPhone để mở bất ngờ ✨', canvas.width / 2, 1245);

      const link = document.createElement('a');
      link.download = 'thiep-khung-anh-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    qrImg.src = qrDataUrl;
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Mã QR mở nhanh trang web" onClick={onClose}>
      <div className="upload-dialog" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Đóng">
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <QrCode size={20} style={{ color: 'var(--ocean-azure)' }} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', margin: 0 }}>
            Mã QR vào thẳng trang
          </h2>
        </div>
        <p style={{ margin: '0.3rem 0 1rem', fontSize: '0.84rem', color: 'var(--plum-muted)' }}>
          Quét bằng camera iPhone để mở ngay trang quà tặng này.
        </p>

        <div style={{ textAlign: 'center', padding: '1rem', borderRadius: '20px', background: 'var(--bg-blush)', border: '1px solid var(--rose-petal)' }}>
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt="Mã QR truy cập Neko Biển"
              style={{
                width: '210px',
                height: '210px',
                borderRadius: '14px',
                background: '#ffffff',
                padding: '10px',
                border: '1px solid var(--rose-petal)',
              }}
            />
          )}
        </div>

        <div style={{ marginTop: '0.9rem' }}>
          <label className="field-label" htmlFor="qr-url-input">
            Link đích của mã QR
          </label>
          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <input
              id="qr-url-input"
              className="dream-input"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
            />
            <button type="button" className="pill-btn" onClick={handleCopyUrl} title="Copy link">
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginTop: '1.1rem' }}>
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download="neko-bien-qr.png"
              className="pill-btn"
              style={{ flex: 1, justifyContent: 'center', textDecoration: 'none' }}
            >
              <Download size={15} />
              <span>Tải mã QR</span>
            </a>
          )}
          <button
            type="button"
            className="pill-btn primary"
            onClick={handleDownloadFrameCard}
            disabled={!qrDataUrl}
            style={{ flex: 1, justifyContent: 'center' }}
          >
            <Sparkles size={15} />
            <span>Tải thiệp khung ảnh</span>
          </button>
        </div>
      </div>
    </div>
  );
}
