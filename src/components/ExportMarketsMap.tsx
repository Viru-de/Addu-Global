import React, { useState } from 'react';
import { ArrowRight, Plane, Ship } from 'lucide-react';
import { MarketDestination } from '../types/index.ts';

interface ExportMarketsMapProps {
  eyebrow?: string;
  heading: string;
  subheading: string;
  primaryMarketNote: string;
  destinations: MarketDestination[];
  onEnquireMarket: (country: string) => void;
}

export const ExportMarketsMap: React.FC<ExportMarketsMapProps> = ({
  eyebrow = 'GLOBAL REACH',
  heading,
  subheading,
  primaryMarketNote,
  destinations,
  onEnquireMarket,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    destinations[0]?.id || 'uae'
  );

  const selected =
    destinations.find((d) => d.id === selectedId) || destinations[0];

  const originX = 68;
  const originY = 47;

  return (
    <section className="py-16 lg:py-24 bg-[#0B4654] text-white">
      <div className="max-w-[1320px] mx-auto px-5 lg:px-10">
        <div className="max-w-3xl mb-12">
          <span className="inline-block px-6 py-1.5 rounded-[30px] border border-[#FF6D45] text-[#FF6D45] text-sm font-medium uppercase tracking-wider mb-4">
            {eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-semibold tracking-tight leading-[1.15] text-balance mb-4">
            {heading}
          </h2>
          <p className="text-base text-[#A8BFC4] leading-relaxed">
            {subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Global Supply Map */}
          <div className="lg:col-span-7 bg-[#15505E] rounded-[24px] p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div className="text-xs text-[#A8BFC4]">
                Origin Hub:{' '}
                <span className="text-white font-semibold">
                  Risali, Chhattisgarh, India
                </span>
              </div>
              <div className="text-xs font-medium text-[#FF6D45]">
                Select any target market marker
              </div>
            </div>

            <div className="relative w-full aspect-[16/10] bg-[#0B4654] rounded-[16px] border border-white/10 overflow-hidden">
              <svg
                viewBox="0 0 100 70"
                className="w-full h-full"
                role="img"
                aria-label="Interactive international produce target markets map with India as origin"
              >
                <defs>
                  <style>{`
                    @keyframes corridorFlow {
                      to { stroke-dashoffset: -10; }
                    }
                    .corridor-arc {
                      animation: corridorFlow 3.5s linear infinite;
                    }
                  `}</style>
                </defs>

                {[15, 30, 45, 60].map((y) => (
                  <line
                    key={`lat-${y}`}
                    x1="0"
                    y1={y}
                    x2="100"
                    y2={y}
                    stroke="rgba(240,253,254,0.06)"
                    strokeWidth="0.2"
                  />
                ))}
                {[20, 40, 60, 80].map((x) => (
                  <line
                    key={`lng-${x}`}
                    x1={x}
                    y1="0"
                    x2={x}
                    y2="70"
                    stroke="rgba(240,253,254,0.06)"
                    strokeWidth="0.2"
                  />
                ))}

                {/* Stylized Continents */}
                <path
                  d="M36 14 L52 12 L58 20 L54 31 L42 32 L35 24 Z"
                  fill="rgba(240,253,254,0.09)"
                />
                <path
                  d="M40 34 L56 33 L62 44 L58 55 L46 62 L36 52 Z"
                  fill="rgba(240,253,254,0.07)"
                />
                <path
                  d="M52 38 L61 37 L63 48 L54 50 Z"
                  fill="rgba(240,253,254,0.11)"
                />
                <path
                  d="M64 36 L74 36 L73 48 L68 56 L64 47 Z"
                  fill="rgba(255,109,69,0.28)"
                  stroke="#FF6D45"
                  strokeWidth="0.35"
                />
                <path
                  d="M74 44 L86 44 L84 62 L73 60 Z"
                  fill="rgba(240,253,254,0.09)"
                />

                {/* Animated Connecting Trade Arcs */}
                {destinations.map((dest) => {
                  const isActive = dest.id === selected?.id;
                  const midX = (originX + dest.mapX) / 2;
                  const midY = Math.min(originY, dest.mapY) - 6;
                  return (
                    <path
                      key={`arc-${dest.id}`}
                      d={`M ${originX} ${originY} Q ${midX} ${midY} ${dest.mapX} ${dest.mapY}`}
                      fill="none"
                      className={isActive ? 'corridor-arc' : ''}
                      stroke={isActive ? '#FF6D45' : 'rgba(255,255,255,0.24)'}
                      strokeWidth={isActive ? '0.7' : '0.3'}
                      strokeDasharray={isActive ? '1.4 0.8' : '0.9 1.1'}
                    />
                  );
                })}

                {/* Origin Marker: India */}
                <g transform={`translate(${originX}, ${originY})`}>
                  <circle r="2.2" fill="#FF6D45" stroke="#FFFFFF" strokeWidth="0.5" />
                  <text
                    x="0"
                    y="4.6"
                    textAnchor="middle"
                    fontSize="2.3"
                    fill="#FFFFFF"
                    fontWeight="600"
                  >
                    India (Origin)
                  </text>
                </g>

                {/* Target Market Markers */}
                {destinations.map((dest) => {
                  const isActive = dest.id === selected?.id;
                  return (
                    <g
                      key={dest.id}
                      transform={`translate(${dest.mapX}, ${dest.mapY})`}
                      onClick={() => setSelectedId(dest.id)}
                      className="cursor-pointer"
                    >
                      <circle
                        r={isActive ? '2.4' : '1.4'}
                        fill={isActive ? '#FF6D45' : '#F0FDFE'}
                        stroke="#0B4654"
                        strokeWidth="0.4"
                      />
                      <text
                        x={dest.mapX < originX ? -2.5 : 2.5}
                        y={dest.id === 'qatar' ? -2 : 0.8}
                        textAnchor={dest.mapX < originX ? 'end' : 'start'}
                        fontSize={isActive ? '2.4' : '1.9'}
                        fill={isActive ? '#FF6D45' : 'rgba(255,255,255,0.88)'}
                        fontWeight={isActive ? '700' : '500'}
                      >
                        {dest.name.replace(', UAE', '').replace(' & Worldwide', '')}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {destinations.map((dest) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setSelectedId(dest.id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-[30px] transition-colors whitespace-nowrap ${
                    dest.id === selected?.id
                      ? 'bg-[#FF6D45] text-white'
                      : 'bg-[#0B4654] text-[#A8BFC4] hover:text-white'
                  }`}
                >
                  {dest.name}
                </button>
              ))}
            </div>
          </div>

          {/* Target Market Details Card (#F0FDFE Rounded Container) */}
          <div className="lg:col-span-5 bg-[#F0FDFE] text-[#0C2318] rounded-[24px] p-7 sm:p-8 flex flex-col justify-between">
            {selected && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#0C2318]/12 pb-4 mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#FF6D45]">
                      {selected.region}
                    </p>
                    <h3 className="text-2xl font-semibold text-[#0B4654] mt-1">
                      {selected.name}
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-[20px] bg-white text-xs font-medium text-[#0B4654] border border-[#0C2318]/10">
                    {selected.statusNote}
                  </span>
                </div>

                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-semibold text-[#4D6459] uppercase tracking-wider mb-1.5">
                      Transit &amp; Coordination Focus
                    </h4>
                    <p className="text-sm text-[#0C2318] leading-relaxed">
                      {selected.transitSummary}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-[#4D6459] uppercase tracking-wider mb-2">
                      Requested Indian Produce Lines
                    </h4>
                    <p className="text-sm text-[#0B4654] font-semibold">
                      {selected.keyProducts.join(' · ')}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#0C2318]/12">
                    <div className="flex items-start gap-2.5 bg-white rounded-[14px] p-3.5">
                      <Plane className="w-4 h-4 text-[#FF6D45] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-[#0B4654]">Air Cargo</p>
                        <p className="text-xs text-[#4D6459]">
                          Mangoes, okra &amp; greens
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 bg-white rounded-[14px] p-3.5">
                      <Ship className="w-4 h-4 text-[#FF6D45] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-semibold text-[#0B4654]">Sea Reefer</p>
                        <p className="text-xs text-[#4D6459]">
                          Onions, pomegranates &amp; bananas
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-[#0C2318]/12 space-y-4">
              <p className="text-xs text-[#4D6459] leading-relaxed">
                {primaryMarketNote}
              </p>
              {selected && (
                <button
                  type="button"
                  onClick={() => onEnquireMarket(selected.name)}
                  className="dtbtn w-full py-3.5 px-6 text-sm font-medium gap-3 cursor-pointer"
                >
                  <span>Enquire Supply for {selected.name}</span>
                  <span className="w-px h-4 bg-white/60" aria-hidden="true" />
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
