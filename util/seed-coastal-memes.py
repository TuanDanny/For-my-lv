import os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "src", "web", "cat meme")
)

CARDS = [
    {
        "path": os.path.join(BASE, "meo-ngam-hoa-anh-dao.png"),
        "size": (640, 760),
        "bg": ((248, 253, 252), (218, 241, 236)),
        "accent": (34, 124, 157),
        "ear": (176, 224, 211),
        "mood": "blush",
        "top_text": "Sáng nay gió biển dịu êm",
        "bot_text": "chỉ muốn làm mèo lười ngắm mây xanh",
    },
    {
        "path": os.path.join(BASE, "Mèo Ngơ", "meo-ngo-ngac-khong-hieu-gi.png"),
        "size": (640, 620),
        "bg": ((247, 252, 254), (214, 236, 246)),
        "accent": (19, 78, 111),
        "ear": (184, 224, 240),
        "mood": "shock",
        "top_text": "Ủa alo?",
        "bot_text": "Ai dễ thương ngang qua đây vậy ta??",
    },
    {
        "path": os.path.join(BASE, "Mèo Ngơ", "meo-doi-tra-sua.png"),
        "size": (640, 800),
        "bg": ((249, 253, 251), (222, 243, 234)),
        "accent": (46, 134, 108),
        "ear": (186, 228, 209),
        "mood": "plead",
        "top_text": "Nhìn đôi mắt long lanh này đi...",
        "bot_text": "Hôm nay đi uống matcha biển xanh nha",
    },
    {
        "path": os.path.join(BASE, "Mèo Ngủ", "meo-ngu-say-giac-hong.png"),
        "size": (640, 560),
        "bg": ((246, 251, 254), (219, 239, 247)),
        "accent": (34, 124, 157),
        "ear": (190, 226, 240),
        "mood": "sleep",
        "top_text": "Zzz... 5 phút nữa thôi",
        "bot_text": "Mơ thấy đang đi dạo dưới trời xanh biếc",
    },
    {
        "path": os.path.join(BASE, "Mèo Ngủ", "meo-om-trai-tim-hong.png"),
        "size": (640, 720),
        "bg": ((248, 253, 252), (216, 240, 239)),
        "accent": (27, 108, 132),
        "ear": (175, 224, 218),
        "mood": "love",
        "top_text": "Gửi người thương chút bình yên",
        "bot_text": "Chúc một ngày dịu mát như sóng biển xanh",
    },
]


def load_font(size):
    candidates = [
        r"C:\Windows\Fonts\segoeui.ttf",
        r"C:\Windows\Fonts\arial.ttf",
        r"C:\Windows\Fonts\calibri.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def draw_gradient(img, top_rgb, bot_rgb):
    w, h = img.size
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / max(1, h - 1)
        r = int(top_rgb[0] + (bot_rgb[0] - top_rgb[0]) * t)
        g = int(top_rgb[1] + (bot_rgb[1] - top_rgb[1]) * t)
        b = int(top_rgb[2] + (bot_rgb[2] - top_rgb[2]) * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b))


def draw_cat(draw, cx, cy, mood, ear_rgb, accent_rgb):
    draw.ellipse((cx - 170, cy - 170, cx + 170, cy + 170), fill=(255, 255, 255, 195))

    ear_l = [(cx - 105, cy - 35), (cx - 120, cy - 145), (cx - 32, cy - 95)]
    ear_r = [(cx + 105, cy - 35), (cx + 120, cy - 145), (cx + 32, cy - 95)]
    draw.polygon(ear_l, fill=(255, 255, 255), outline=(42, 82, 96))
    draw.polygon(ear_r, fill=(255, 255, 255), outline=(42, 82, 96))
    draw.polygon([(cx - 95, cy - 48), (cx - 106, cy - 122), (cx - 46, cy - 86)], fill=ear_rgb)
    draw.polygon([(cx + 95, cy - 48), (cx + 106, cy - 122), (cx + 46, cy - 86)], fill=ear_rgb)

    draw.ellipse((cx - 122, cy - 102, cx + 122, cy + 108), fill=(255, 255, 255), outline=(42, 82, 96), width=4)

    draw.ellipse((cx - 92, cy + 8, cx - 54, cy + 32), fill=(208, 235, 232))
    draw.ellipse((cx + 54, cy + 8, cx + 92, cy + 32), fill=(208, 235, 232))

    ink = (25, 62, 76)
    if mood == "sleep":
        draw.arc((cx - 64, cy - 22, cx - 24, cy + 2), 10, 170, fill=ink, width=4)
        draw.arc((cx + 24, cy - 22, cx + 64, cy + 2), 10, 170, fill=ink, width=4)
    elif mood == "shock":
        draw.ellipse((cx - 64, cy - 34, cx - 24, cy + 6), fill=(255, 255, 255), outline=ink, width=4)
        draw.ellipse((cx + 24, cy - 34, cx + 64, cy + 6), fill=(255, 255, 255), outline=ink, width=4)
        draw.ellipse((cx - 48, cy - 18, cx - 40, cy - 10), fill=ink)
        draw.ellipse((cx + 40, cy - 18, cx + 48, cy - 10), fill=ink)
    elif mood == "plead":
        draw.ellipse((cx - 64, cy - 34, cx - 22, cy + 10), fill=ink)
        draw.ellipse((cx + 22, cy - 34, cx + 64, cy + 10), fill=ink)
        draw.ellipse((cx - 54, cy - 26, cx - 36, cy - 8), fill=(255, 255, 255))
        draw.ellipse((cx + 32, cy - 26, cx + 50, cy - 8), fill=(255, 255, 255))
    else:
        draw.ellipse((cx - 58, cy - 28, cx - 28, cy + 2), fill=ink)
        draw.ellipse((cx + 28, cy - 28, cx + 58, cy + 2), fill=ink)
        draw.ellipse((cx - 50, cy - 22, cx - 40, cy - 12), fill=(255, 255, 255))
        draw.ellipse((cx + 36, cy - 22, cx + 46, cy - 12), fill=(255, 255, 255))

    draw.polygon([(cx - 8, cy + 12), (cx + 8, cy + 12), (cx, cy + 21)], fill=accent_rgb)
    if mood == "shock":
        draw.ellipse((cx - 9, cy + 26, cx + 9, cy + 44), fill=ear_rgb, outline=ink, width=3)
    else:
        draw.arc((cx - 18, cy + 16, cx, cy + 32), 0, 180, fill=ink, width=3)
        draw.arc((cx, cy + 16, cx + 18, cy + 32), 0, 180, fill=ink, width=3)

    for dy in (-6, 8):
        draw.line([(cx - 142, cy + dy), (cx - 98, cy + dy + 4)], fill=(96, 134, 146), width=3)
        draw.line([(cx + 98, cy + dy + 4), (cx + 142, cy + dy)], fill=(96, 134, 146), width=3)

    if mood == "love":
        hx, hy = cx, cy + 135
        draw.ellipse((hx - 24, hy - 14, hx + 2, hy + 12), fill=accent_rgb)
        draw.ellipse((hx - 2, hy - 14, hx + 24, hy + 12), fill=accent_rgb)
        draw.polygon([(hx - 22, hy + 4), (hx + 22, hy + 4), (hx, hy + 30)], fill=accent_rgb)


def draw_centered(draw, text, y, font, w, fill):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    draw.text(((w - tw) / 2, y), text, font=font, fill=fill)


for card in CARDS:
    os.makedirs(os.path.dirname(card["path"]), exist_ok=True)
    w, h = card["size"]
    img = Image.new("RGBA", (w, h))
    draw_gradient(img, card["bg"][0], card["bg"][1])
    draw = ImageDraw.Draw(img, "RGBA")

    draw.rounded_rectangle((18, 18, w - 18, h - 18), radius=28, outline=(182, 221, 224, 220), width=3)

    f_top = load_font(30)
    f_bot = load_font(26)
    draw_centered(draw, card["top_text"], 52, f_top, w, card["accent"])
    draw_cat(draw, w // 2, h // 2 - 10, card["mood"], card["ear"], card["accent"])
    draw_centered(draw, card["bot_text"], h - 98, f_bot, w, (21, 50, 62))

    img.convert("RGB").save(card["path"], "PNG")

print("Seeded", len(CARDS), "coastal memes into", BASE)
