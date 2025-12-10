#!/usr/bin/env python3
"""Resize screenshots to 640x400 for Chrome Web Store"""

from PIL import Image
import os

# Source files on Desktop
screenshots = [
    ("Screenshot 2025-12-09 at 9.24.39 PM.png", "01-daily-digest.png"),
    ("Screenshot 2025-12-09 at 9.24.52 PM.png", "02-todo-manager.png"),
    ("Screenshot 2025-12-09 at 9.25.06 PM.png", "03-assignments.png"),
    ("Screenshot 2025-12-09 at 9.25.25 PM.png", "04-announcements.png"),
    ("Screenshot 2025-12-09 at 9.25.40 PM.png", "05-grades.png"),
    ("Screenshot 2025-12-09 at 9.25.54 PM.png", "06-settings.png"),
]

desktop = "/Users/johnmckinley/Desktop"
output_dir = "/Users/johnmckinley/newskoolbot/screenshots"

# Create output directory if it doesn't exist
os.makedirs(output_dir, exist_ok=True)

print("🔄 Resizing screenshots to 640x400...")
print()

for source_name, output_name in screenshots:
    source_path = os.path.join(desktop, source_name)
    output_path = os.path.join(output_dir, output_name)

    try:
        # Open image
        img = Image.open(source_path)
        original_size = img.size

        # Resize to 640x400
        img_resized = img.resize((640, 400), Image.Resampling.LANCZOS)

        # Save as PNG
        img_resized.save(output_path, "PNG", optimize=True)

        file_size = os.path.getsize(output_path) / 1024  # KB
        print(f"✅ {output_name}")
        print(f"   {original_size[0]}x{original_size[1]} → 640x400 ({file_size:.1f} KB)")

    except Exception as e:
        print(f"❌ Failed: {output_name}")
        print(f"   Error: {e}")

print()
print("🎉 Done! Screenshots saved to:")
print(f"   {output_dir}/")
print()
print("📋 Files created:")
for _, output_name in screenshots:
    output_path = os.path.join(output_dir, output_name)
    if os.path.exists(output_path):
        size = os.path.getsize(output_path) / 1024
        print(f"   ✓ {output_name} ({size:.1f} KB)")
