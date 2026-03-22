from PIL import Image, ImageDraw, ImageFont
import os

colors = { "bg": (57, 73, 171), "fg": (255, 255, 255) }

os.makedirs("chrome extension/icons", exist_ok=True)

def rounded_rectangle(draw, xy, cornerradius, fill):
    x1, y1, x2, y2 = xy
    draw.rectangle([x1, y1+cornerradius, x2, y2-cornerradius], fill=fill)
    draw.rectangle([x1+cornerradius, y1, x2-cornerradius, y2], fill=fill)
    draw.pieslice([x1, y1, x1+cornerradius*2, y1+cornerradius*2], 180, 270, fill=fill)
    draw.pieslice([x2-cornerradius*2, y2-cornerradius*2, x2, y2], 0, 90, fill=fill)
    draw.pieslice([x1, y2-cornerradius*2, x1+cornerradius*2, y2], 90, 180, fill=fill)
    draw.pieslice([x2-cornerradius*2, y1, x2, y1+cornerradius*2], 270, 360, fill=fill)

for size in [16, 48, 128]:
    img = Image.new("RGBA", (size, size), (0,0,0,0))
    draw = ImageDraw.Draw(img)
    corner = max(2, size // 8)
    rounded_rectangle(draw, (0, 0, size, size), corner, colors["bg"])
    
    try:
        font = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", int(size * 0.7))
    except:
        font = ImageFont.load_default()
    
    text = "S"
    left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
    w, h = right - left, bottom - top
    # Fine tune vertical alignment visually
    offset = size * 0.05
    draw.text(((size-w)/2 - left, (size-h)/2 - top - offset), text, fill=colors["fg"], font=font)
    
    img.save(f"chrome extension/icons/icon{size}.png")
    print(f"Generated icon{size}.png")
