import React, { useEffect, useState } from 'react';

interface ProduceVisualProps {
  src: string;
  alt: string;
  name: string;
  type: 'fruit' | 'vegetable';
  className?: string;
}

const BOTANICAL_PALETTES: Record<
  string,
  { bg: string; accent: string; secondary: string; leaf: string; label: string }
> = {
  apple: { bg: '#F4EFE8', accent: '#B83A2D', secondary: '#E07A5F', leaf: '#39834B', label: 'Malus domestica' },
  banana: { bg: '#F5F2E4', accent: '#6A994E', secondary: '#A7C957', leaf: '#2F6E3D', label: 'Cavendish G9' },
  orange: { bg: '#F6EFE6', accent: '#D97724', secondary: '#F2A950', leaf: '#2F6E3D', label: 'Nagpur Citrus' },
  papaya: { bg: '#F6EEE6', accent: '#E07A3B', secondary: '#6C9A4C', leaf: '#39834B', label: 'Carica papaya' },
  watermelon: { bg: '#EDF2EB', accent: '#2E6B3E', secondary: '#C84B4B', leaf: '#153D2C', label: 'Citrullus lanatus' },
  guava: { bg: '#EFF3EA', accent: '#6B9E59', secondary: '#E5989B', leaf: '#2E6B3E', label: 'Psidium guajava' },
  pineapple: { bg: '#F6F1E2', accent: '#D49A2A', secondary: '#39834B', leaf: '#1E5631', label: 'Ananas comosus' },
  lemon: { bg: '#F7F4E2', accent: '#D9B62B', secondary: '#8FB339', leaf: '#39834B', label: 'Kagzi Citrus' },
  'sweet-lime': { bg: '#F2F4E6', accent: '#9AB849', secondary: '#D9C25B', leaf: '#39834B', label: 'Mosambi Citrus' },
  potato: { bg: '#F3EEE6', accent: '#A67C52', secondary: '#C7A27C', leaf: '#39834B', label: 'Solanum tuberosum' },
  tomato: { bg: '#F6ECE8', accent: '#C63D2F', secondary: '#E66C55', leaf: '#2E6B3E', label: 'Solanum lycopersicum' },
  garlic: { bg: '#F4F1EC', accent: '#D5C7BA', secondary: '#A98A92', leaf: '#39834B', label: 'Allium sativum' },
  peas: { bg: '#EDF3EA', accent: '#4C934C', secondary: '#82B96D', leaf: '#153D2C', label: 'Pisum sativum' },
  cauliflower: { bg: '#F3F3EE', accent: '#E6E2D5', secondary: '#558B55', leaf: '#2E6B3E', label: 'Brassica oleracea' },
  cabbage: { bg: '#EDF2EB', accent: '#60995A', secondary: '#97C48B', leaf: '#153D2C', label: 'Brassica capitata' },
  carrot: { bg: '#F6EEE7', accent: '#DE6E2B', secondary: '#F2984A', leaf: '#39834B', label: 'Daucus carota' },
  capsicum: { bg: '#EEF3EC', accent: '#3B7A47', secondary: '#D6453A', leaf: '#153D2C', label: 'Capsicum annuum' },
  cucumber: { bg: '#ECF2EA', accent: '#3F7D47', secondary: '#7DB56B', leaf: '#153D2C', label: 'Cucumis sativus' },
  drumstick: { bg: '#EDF2EA', accent: '#4B864D', secondary: '#7EA96A', leaf: '#153D2C', label: 'Moringa oleifera' },
};

function renderBotanicalSvg(key: string, palette: { accent: string; secondary: string; leaf: string }) {
  switch (key) {
    case 'apple':
      return (
        <g>
          <path d="M120 70 C92 68 74 92 78 122 C82 150 100 166 120 160 C140 166 158 150 162 122 C166 92 148 68 120 70 Z" fill={palette.accent} />
          <path d="M120 72 C119 56 123 48 128 44" stroke="#5A3E2B" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M124 54 C140 44 152 50 148 62 C138 66 128 62 124 54 Z" fill={palette.leaf} />
          <ellipse cx="102" cy="98" rx="8" ry="18" transform="rotate(-18 102 98)" fill="rgba(255,255,255,0.22)" />
        </g>
      );
    case 'banana':
      return (
        <g>
          <path d="M72 135 C95 152 145 142 168 90 C172 80 165 70 158 76 C138 118 98 128 74 118 C66 115 64 128 72 135 Z" fill={palette.accent} />
          <path d="M84 118 C108 134 148 122 166 78 C168 72 160 66 154 72 C136 108 104 116 86 106 Z" fill={palette.secondary} />
          <path d="M162 74 L172 62" stroke="#4D3D2A" strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'orange':
    case 'sweet-lime':
    case 'lemon':
      return (
        <g>
          <circle cx="114" cy="116" r="42" fill={palette.accent} />
          <circle cx="146" cy="126" r="28" fill={palette.secondary} stroke="#F7F6EF" strokeWidth="3" />
          <circle cx="146" cy="126" r="21" fill="rgba(255,255,255,0.28)" />
          <path d="M114 74 C122 58 140 54 146 64 C138 74 126 78 114 74 Z" fill={palette.leaf} />
        </g>
      );
    case 'watermelon':
      return (
        <g>
          <ellipse cx="120" cy="118" rx="52" ry="42" fill={palette.accent} />
          <path d="M86 85 C96 105 96 132 86 151 M112 77 C118 105 118 132 112 159 M138 80 C142 105 142 132 138 156" stroke="#184223" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M110 144 L170 144 C162 166 122 168 110 144 Z" fill={palette.secondary} />
        </g>
      );
    case 'pineapple':
      return (
        <g>
          <path d="M120 46 L108 78 L96 58 L104 82 L88 70 L102 88 L138 88 L152 70 L136 82 L144 58 L132 78 Z" fill={palette.leaf} />
          <ellipse cx="120" cy="124" rx="34" ry="42" fill={palette.accent} />
          <path d="M95 102 L145 144 M92 124 L132 158 M108 88 L148 122 M145 102 L95 144 M148 124 L108 158" stroke="#9A6814" strokeWidth="2" opacity="0.45" />
        </g>
      );
    case 'carrot':
      return (
        <g>
          <path d="M128 62 C136 46 150 42 154 50 C146 58 140 64 134 68 Z" fill={palette.leaf} />
          <path d="M138 68 C154 56 164 60 162 68 C152 72 144 74 136 74 Z" fill={palette.leaf} />
          <path d="M122 64 C138 70 142 86 126 108 L84 162 C78 168 72 162 76 154 L108 82 C112 72 116 64 122 64 Z" fill={palette.accent} />
        </g>
      );
    case 'tomato':
      return (
        <g>
          <circle cx="114" cy="120" r="38" fill={palette.accent} />
          <circle cx="146" cy="128" r="24" fill={palette.secondary} />
          <path d="M114 82 L106 72 M114 82 L124 72 M114 82 L114 68 M114 82 L100 84 M114 82 L128 84" stroke={palette.leaf} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      );
    case 'drumstick':
      return (
        <g>
          <path d="M72 158 C95 130 128 95 162 62" stroke={palette.accent} strokeWidth="9" strokeLinecap="round" />
          <path d="M88 164 C112 136 144 102 174 72" stroke={palette.secondary} strokeWidth="8" strokeLinecap="round" />
          <path d="M62 146 C86 118 118 86 148 56" stroke={palette.leaf} strokeWidth="7" strokeLinecap="round" />
        </g>
      );
    case 'peas':
      return (
        <g>
          <path d="M72 138 C98 148 144 128 168 82 C142 86 96 106 72 138 Z" fill={palette.accent} />
          <circle cx="102" cy="124" r="9" fill={palette.secondary} />
          <circle cx="122" cy="114" r="9" fill={palette.secondary} />
          <circle cx="142" cy="102" r="8" fill={palette.secondary} />
        </g>
      );
    case 'cauliflower':
    case 'cabbage':
      return (
        <g>
          <path d="M76 124 C74 150 96 164 120 162 C144 164 166 150 164 124 C150 132 134 136 120 136 C106 136 90 132 76 124 Z" fill={palette.leaf} />
          <circle cx="102" cy="108" r="22" fill={palette.accent} />
          <circle cx="136" cy="108" r="22" fill={palette.accent} />
          <circle cx="120" cy="92" r="24" fill={palette.accent} />
          <circle cx="120" cy="116" r="24" fill={palette.accent} />
        </g>
      );
    default:
      return (
        <g>
          <ellipse cx="116" cy="118" rx="40" ry="34" fill={palette.accent} />
          <ellipse cx="142" cy="126" rx="22" ry="20" fill={palette.secondary} opacity="0.9" />
          <path d="M116 84 C122 66 138 62 142 74 C132 82 124 86 116 84 Z" fill={palette.leaf} />
        </g>
      );
  }
}

export const ProduceVisual: React.FC<ProduceVisualProps> = ({
  src,
  alt,
  name,
  type,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const isBotanical = !src || src.startsWith('botanical:') || failed;

  if (!isBotanical) {
    return (
      <img
        src={src}
        alt={alt || name}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const key = src?.startsWith('botanical:')
    ? src.replace('botanical:', '')
    : name.toLowerCase().replace(/[^a-z]+/g, '-');

  const palette = BOTANICAL_PALETTES[key] || {
    bg: type === 'fruit' ? '#F5F1E8' : '#EEF2EC',
    accent: type === 'fruit' ? '#D6A64F' : '#39834B',
    secondary: type === 'fruit' ? '#B86B35' : '#153D2C',
    leaf: '#153D2C',
    label: type === 'fruit' ? 'Indian Orchard Selection' : 'Indian Farm Harvest',
  };

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: palette.bg }}
      aria-label={alt || name}
    >
      <svg viewBox="0 0 240 200" className="w-4/5 h-4/5 max-h-[220px]" role="img" aria-label={name}>
        <circle cx="120" cy="112" r="68" fill="rgba(18, 61, 43, 0.04)" />
        {renderBotanicalSvg(key, palette)}
      </svg>
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] tracking-wide text-[#1C2921]/55 font-medium">
        <span>{palette.label}</span>
        <span>India Origin</span>
      </div>
    </div>
  );
};
