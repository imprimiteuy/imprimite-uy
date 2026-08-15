import os

canvas_file = 'src/components/ProductCanvas.tsx'
with open(canvas_file, 'r') as f:
    content = f.read()

# Replace imageUrl for right_sleeve to use ls_left.png
content = content.replace(
    "else if (activeView === 'right_sleeve') imageUrl = '/mockups/ls_right.png';",
    "else if (activeView === 'right_sleeve') imageUrl = '/mockups/ls_left.png';"
)

# Add scale-x-[-1] to the img element if right_sleeve
content = content.replace(
    "className=\"max-w-full max-h-full object-contain drop-shadow-2xl z-10 transition-all duration-300\"",
    "className={`max-w-full max-h-full object-contain drop-shadow-2xl z-10 transition-all duration-300 ${activeView === 'right_sleeve' ? '-scale-x-100' : ''}`}"
)

with open(canvas_file, 'w') as f:
    f.write(content)

selector_file = 'src/components/ViewSelector.tsx'
with open(selector_file, 'r') as f:
    sel_content = f.read()

# Replace img tag in ViewSelector
old_img = """             <img 
                src={`/mockups/${selectedProduct === 'hoodie' ? 'hoodie' : 'ls'}_${v.id === 'sleeves' ? 'side' : v.id === 'left_sleeve' ? 'left' : v.id === 'right_sleeve' ? 'right' : v.id}.png`} 
                alt={v.label} 
                className="w-full h-full object-cover"
              />"""

new_img = """             <img 
                src={`/mockups/${selectedProduct === 'hoodie' ? 'hoodie' : 'ls'}_${v.id === 'sleeves' ? 'side' : v.id === 'left_sleeve' ? 'left' : v.id === 'right_sleeve' ? 'left' : v.id}.png`} 
                alt={v.label} 
                className={`w-full h-full object-cover ${v.id === 'right_sleeve' ? '-scale-x-100' : ''}`}
              />"""

sel_content = sel_content.replace(old_img, new_img)

with open(selector_file, 'w') as f:
    f.write(sel_content)

print("Updated ProductCanvas and ViewSelector to mirror the left sleeve image for the right sleeve.")
