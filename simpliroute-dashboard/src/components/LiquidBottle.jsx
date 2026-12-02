import React from "react";

export function LiquidBottle({
  percentage = 0,
  color = "#00C49F",
  label = "Completado",
  width = 180,
  height = 360,
}) {
  const LIQUID_TOP_Y = 130;
  const LIQUID_BOTTOM_Y = 485;
  const USABLE_HEIGHT = LIQUID_BOTTOM_Y - LIQUID_TOP_Y;

  const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
  const liquidHeight = (clampedPercentage / 100) * USABLE_HEIGHT;
  const liquidTopY = LIQUID_BOTTOM_Y - liquidHeight;

  const bottlePath = `
    M 82 25
    L 118 25
    L 118 42
    C 122 55, 125 85, 132 125
    C 145 175, 162 215, 160 265
    C 158 305, 142 330, 144 365
    C 146 405, 162 440, 154 475
    C 150 488, 138 492, 100 492
    C 62 492, 50 488, 46 475
    C 38 440, 54 405, 56 365
    C 58 330, 42 305, 40 265
    C 38 215, 55 175, 68 125
    C 75 85, 78 55, 82 42
    Z
  `;

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-transparent text-white w-full h-full">
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width={width}
          height={height}
          viewBox="0 0 200 500"
          className="overflow-visible drop-shadow-[0_10px_20px_rgba(0,0,0,0.3)]"
        >
          <defs>
            <clipPath id="coke-bottle-clip">
              <path d={bottlePath} />
            </clipPath>

            <linearGradient id="glass-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
              <stop offset="20%" stopColor="rgba(255,255,255,0.08)" />
              <stop offset="50%" stopColor="rgba(0,0,0,0.15)" />
              <stop offset="85%" stopColor="rgba(255,255,255,0.25)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
            </linearGradient>

            <path
              id="liquid-wave"
              d="M 0 0 Q 25 -10, 50 0 T 100 0 T 150 0 T 200 0 T 250 0 T 300 0 T 350 0 T 400 0 L 400 600 L 0 600 Z"
            />
          </defs>

          {/* Cuerpo base vacío */}
          <path
            d={bottlePath}
            fill="rgba(255, 255, 255, 0.03)"
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="2.5"
          />

          {/* Líquido con animación de onda */}
          <g clipPath="url(#coke-bottle-clip)">
            {liquidHeight > 0 && (
              <g
                style={{
                  transform: `translateY(${liquidTopY}px)`,
                  transition: "transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <use
                  href="#liquid-wave"
                  fill={color}
                  fillOpacity="0.6"
                  y="-4"
                >
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from="-200 0"
                    to="0 0"
                    dur="4s"
                    repeatCount="indefinite"
                  />
                </use>
                <use href="#liquid-wave" fill={color} fillOpacity="0.9">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from="0 0"
                    to="-200 0"
                    dur="3s"
                    repeatCount="indefinite"
                  />
                </use>
              </g>
            )}

            <path d={bottlePath} fill="url(#glass-sheen)" pointerEvents="none" />
          </g>

          {/* Chapa superior */}
          <rect
            x="79"
            y="14"
            width="42"
            height="12"
            rx="3"
            fill="#dc2626"
            stroke="#991b1b"
            strokeWidth="1.5"
          />

          {/* Borde exterior */}
          <path
            d={bottlePath}
            fill="none"
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth="2"
          />
        </svg>
      </div>

      <div className="mt-2 text-center">
        <span className="text-xl font-black" style={{ color }}>
          {clampedPercentage}%
        </span>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {label}
        </p>
      </div>
    </div>
  );
}

export default LiquidBottle;
