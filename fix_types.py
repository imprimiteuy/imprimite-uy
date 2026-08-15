import os

# Create types.ts
with open('src/types.ts', 'w') as f:
    f.write("""export type ProductType = 'long_sleeve' | 'hoodie';
export type ViewType = 'front' | 'back' | 'left_sleeve' | 'right_sleeve' | 'sleeves';

export interface DesignLayer {
  id: string;
  url: string;
  x: number;
  y: number;
  scale: number;
}
""")

# Fix App.tsx
with open('src/App.tsx', 'r') as f:
    app_content = f.read()

app_content = app_content.replace(
    "export type ProductType = 'long_sleeve' | 'hoodie';\nexport type ViewType = 'front' | 'back' | 'left_sleeve' | 'right_sleeve' | 'sleeves';\n\nexport interface DesignLayer {\n  id: string;\n  url: string;\n  x: number;\n  y: number;\n  scale: number;\n}",
    "import { ProductType, ViewType, DesignLayer } from './types';"
)
with open('src/App.tsx', 'w') as f:
    f.write(app_content)

# Fix components
for comp in ['LeftSidebar.tsx', 'ProductCanvas.tsx', 'ViewSelector.tsx']:
    path = f'src/components/{comp}'
    with open(path, 'r') as f:
        content = f.read()
    
    content = content.replace("from '../App';", "from '../types';")
    
    with open(path, 'w') as f:
        f.write(content)

print("Types extracted successfully")
