import os
import shutil

src_dir = r"C:\Users\Blacker\.gemini\antigravity\brain\850cb1cb-26bd-4e85-94da-1d03b6e41502"
dest_dir = r"C:\Users\Blacker\.gemini\antigravity\scratch\customizer-app\public\mockups"

os.makedirs(dest_dir, exist_ok=True)

# Map prefix to standard name
mappings = {
    'ls_front': 'ls_front.png',
    'ls_back': 'ls_back.png',
    'ls_right': 'ls_right.png',
    'ls_left': 'ls_left.png',
    'hoodie_front': 'hoodie_front.png',
    'hoodie_back': 'hoodie_back.png'
}

for filename in os.listdir(src_dir):
    if filename.endswith(".png"):
        for prefix, new_name in mappings.items():
            if filename.startswith(prefix + "_"):
                shutil.copy2(os.path.join(src_dir, filename), os.path.join(dest_dir, new_name))
                print(f"Copied {filename} to {new_name}")

# For hoodie_side, fallback to hoodie_front since generation failed
if os.path.exists(os.path.join(dest_dir, 'hoodie_front.png')):
    shutil.copy2(os.path.join(dest_dir, 'hoodie_front.png'), os.path.join(dest_dir, 'hoodie_side.png'))

print("Finished copying images.")
