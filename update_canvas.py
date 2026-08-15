import os

canvas_file = 'src/components/ProductCanvas.tsx'
with open(canvas_file, 'r') as f:
    content = f.read()

old_canvas_logic = """  // Dynamic images based on view/product
  let imageUrl = '';
  const text = selectedProduct === 'hoodie' ? 'Hoodie' : 'Long Sleeve';
  
  if (activeView === 'front') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Front`;
  } else if (activeView === 'back') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Back`;
  } else if (activeView === 'left_sleeve') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Left+Sleeve`;
  } else if (activeView === 'right_sleeve') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Right+Sleeve`;
  } else if (activeView === 'sleeves') {
    imageUrl = `https://placehold.co/800x800/1E1E28/7c3aed?text=${text}+Sleeves`;
  }"""

new_canvas_logic = """  let imageUrl = '';
  if (selectedProduct === 'hoodie') {
    if (activeView === 'front') imageUrl = '/mockups/hoodie_front.png';
    else if (activeView === 'back') imageUrl = '/mockups/hoodie_back.png';
    else if (activeView === 'sleeves') imageUrl = '/mockups/hoodie_side.png';
  } else {
    if (activeView === 'front') imageUrl = '/mockups/ls_front.png';
    else if (activeView === 'back') imageUrl = '/mockups/ls_back.png';
    else if (activeView === 'left_sleeve') imageUrl = '/mockups/ls_left.png';
    else if (activeView === 'right_sleeve') imageUrl = '/mockups/ls_right.png';
  }"""

content = content.replace(old_canvas_logic, new_canvas_logic)

with open(canvas_file, 'w') as f:
    f.write(content)


selector_file = 'src/components/ViewSelector.tsx'
with open(selector_file, 'r') as f:
    sel_content = f.read()

old_img_tag = """<img 
                src={`https://placehold.co/100x100/1E1E28/7c3aed?text=${v.label}`} 
                alt={v.label} 
                className="w-full h-full object-cover"
              />"""

new_img_tag = """<img 
                src={`/mockups/${selectedProduct === 'hoodie' ? 'hoodie' : 'ls'}_${v.id === 'sleeves' ? 'side' : v.id === 'left_sleeve' ? 'left' : v.id === 'right_sleeve' ? 'right' : v.id}.png`} 
                alt={v.label} 
                className="w-full h-full object-cover"
              />"""

sel_content = sel_content.replace(old_img_tag, new_img_tag)

with open(selector_file, 'w') as f:
    f.write(sel_content)

print("Updated ProductCanvas and ViewSelector")
