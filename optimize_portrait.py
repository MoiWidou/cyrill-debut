
from PIL import Image

input_file = "public/photos/g5.jpg"
output_file = "public/photos/g5-optimized.jpg"

with Image.open(input_file) as img:
    # Crop to 3:4, matching your portrait container
    width, height = img.size
    target_ratio = 3 / 4

    if width / height > target_ratio:
        new_width = int(height * target_ratio)
        left = (width - new_width) // 2
        img = img.crop((left, 0, left + new_width, height))
    else:
        new_height = int(width / target_ratio)
        top = (height - new_height) // 2
        img = img.crop((0, top, width, top + new_height))

    # Resize using high-quality Lanczos resampling
    img = img.resize((1200, 1600), Image.Resampling.LANCZOS)

    # Save with high JPEG quality
    img.save(output_file, "JPEG", quality=95, optimize=True)

print(f"Optimized image saved to: {output_file}")
