import React, { useState } from 'react';
import { Star, Flame, Sparkles, ShoppingBag } from 'lucide-react';

export interface PopularDesign {
  id: string;
  title: string;
  image: string;
  tags: string[];
  likes: number;
  price: number;
}

const POPULAR_DESIGNS: PopularDesign[] = [
  {
    id: '1',
    title: 'Cyberpunk Neon',
    image: '/mockups/hoodie_front.png',
    tags: ['Streetwear', 'Neon'],
    likes: 256,
    price: 1200,
  },
  {
    id: '2',
    title: 'Minimal Logo',
    image: '/mockups/ls_front.png',
    tags: ['Minimal', 'Elegante'],
    likes: 189,
    price: 800,
  },
  {
    id: '3',
    title: 'Anime Vibe',
    image: '/mockups/hoodie_back.png',
    tags: ['Otaku', 'Colorido'],
    likes: 342,
    price: 1200,
  },
  {
    id: '4',
    title: 'Vintage Retro',
    image: '/mockups/ls_back.png',
    tags: ['90s', 'Retro'],
    likes: 142,
    price: 800,
  },
  {
    id: '5',
    title: 'Summer Vibes',
    image: '/mockups/hoodie_front.png',
    tags: ['Verano', 'Fresh'],
    likes: 97,
    price: 1200,
  },
];

interface PopularProductsProps {
  onLoadDesign?: (design: PopularDesign) => void;
}

export function PopularProducts({ onLoadDesign }: PopularProductsProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId, setClickedId] = useState<string | null>(null);

  const handleLoad = (design: PopularDesign) => {
    setClickedId(design.id);
    setTimeout(() => setClickedId(null), 600);
    onLoadDesign?.(design);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 mb-3 px-1 flex-shrink-0">
        <Flame size={16} className="text-orange-400 animate-pulse" />
        <span className="text-xs font-semibold text-white/60 uppercase tracking-widest">Top Diseños</span>
      </div>

      {/* Scrollable container */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1" style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(255,255,255,0.1) transparent' }}>
        {POPULAR_DESIGNS.map((item) => {
          const isHovered = hoveredId === item.id;
          const isClicked = clickedId === item.id;
          return (
            <div
              key={item.id}
              className="relative rounded-xl overflow-hidden cursor-pointer group"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: isHovered ? '1px solid rgba(167,139,250,0.4)' : '1px solid rgba(255,255,255,0.06)',
                transition: 'border-color 0.3s, box-shadow 0.3s',
                boxShadow: isHovered ? '0 8px 32px rgba(167,139,250,0.15)' : 'none',
              }}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Product Image */}
              <div
                className="relative w-full overflow-hidden"
                style={{ aspectRatio: '4/3', perspective: '800px' }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-contain"
                  style={{
                    transition: 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    transform: isHovered
                      ? 'rotateY(12deg) rotateX(5deg) scale(1.08)'
                      : isClicked
                      ? 'scale(0.95)'
                      : 'rotateY(0deg) rotateX(0deg) scale(1)',
                    transformStyle: 'preserve-3d',
                    padding: '12px',
                  }}
                />

                {/* Shimmer overlay on hover */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: isHovered
                      ? 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, transparent 50%, rgba(167,139,250,0.08) 100%)'
                      : 'transparent',
                    transition: 'background 0.4s',
                  }}
                />

                {/* Action overlay */}
                <div
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(to top, rgba(10,10,20,0.85) 0%, transparent 50%)',
                    opacity: isHovered ? 1 : 0,
                    transition: 'opacity 0.3s',
                  }}
                >
                  <div
                    style={{
                      transform: isHovered ? 'translateY(0)' : 'translateY(12px)',
                      transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  >
                    <button
                      onClick={() => handleLoad(item)}
                      className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-white shadow-lg"
                      style={{ background: 'rgba(167,139,250,0.9)', backdropFilter: 'blur(8px)' }}
                    >
                      <Sparkles size={13} />
                      Cargar diseño
                    </button>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="px-3 py-2.5 flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p
                    className="text-sm font-medium truncate"
                    style={{ color: isHovered ? '#a78bfa' : 'rgba(255,255,255,0.85)', transition: 'color 0.2s' }}
                  >
                    {item.title}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                    {item.tags.map(tag => (
                      <span key={tag} className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.4)' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 ml-2 flex-shrink-0">
                  <span className="text-xs font-bold" style={{ color: '#a78bfa' }}>
                    ${item.price}
                  </span>
                  <div className="flex items-center gap-0.5">
                    <Star size={10} style={{ color: '#fbbf24', fill: '#fbbf24' }} />
                    <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>{item.likes}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Spacer */}
        <div className="h-4" />
      </div>
    </div>
  );
}
