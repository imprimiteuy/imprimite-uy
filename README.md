# Product Customizer

Una aplicación React/TypeScript para personalización de productos.

## Estructura del Proyecto

```
src/
├── components/          # Componentes de UI reutilizables
│   ├── ProductCard.tsx
│   ├── CustomizationPanel.tsx
│   ├── ProductPreview.tsx
│   ├── DesignEditor.tsx
│   └── index.ts
├── hooks/               # Hooks personalizados
│   ├── useDesign.ts     # Gestión de diseños
│   ├── useHistory.ts    # Funcionalidad undo/redo
│   ├── useAuth.ts       # Autenticación
│   └── index.ts
├── types/               # Definiciones de tipos TypeScript
│   └── index.ts
├── utils/               # Funciones utilitarias
│   ├── helpers.ts
│   └── index.ts
├── assets/              # Recursos estáticos
├── App.tsx              # Componente principal
├── main.tsx             # Punto de entrada
└── index.css            # Estilos globales
```

## Características

- **Personalización de Productos**: Selecciona colores, tallas y agrega texto personalizado
- **Editor de Diseño**: Crea diseños con texto y formas, con funcionalidad undo/redo
- **Vista Previa en Tiempo Real**: Visualiza los cambios inmediatamente
- **Cálculo de Precios**: Actualización automática del precio según opciones seleccionadas
- **Autenticación**: Sistema de login/logout simulado
- **Responsive Design**: Funciona en dispositivos móviles y desktop

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Preview

```bash
npm run preview
```

## Tecnologías

- React 19
- TypeScript
- Vite
- CSS3

## Licencia

MIT
