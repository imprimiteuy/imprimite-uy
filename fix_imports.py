import os

files = [
    'src/App.tsx', 
    'src/components/LeftSidebar.tsx', 
    'src/components/ProductCanvas.tsx', 
    'src/components/ViewSelector.tsx'
]

for f in files:
    with open(f, 'r') as file:
        content = file.read()
    
    content = content.replace("import { ProductType, ViewType", "import type { ProductType, ViewType")
    content = content.replace("import { ProductType, ViewType, DesignLayer", "import type { ProductType, ViewType, DesignLayer")
    
    with open(f, 'w') as file:
        file.write(content)

print('Fixed imports using import type')
