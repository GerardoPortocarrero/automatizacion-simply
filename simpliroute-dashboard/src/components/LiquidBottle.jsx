import React, { useId, useMemo } from "react";
import { useTheme } from "@mui/material/styles";

const BOTTLE_PATH = `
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

function createFluidLayerPath(
  layerHeight,
  amplitude = 5,
  wavelength = 65,
  extraBottom = 0
) {
  const safeHeight = Math.max(layerHeight, 2);
  const startX = -130;
  const endX = 330;
  const bottomY = safeHeight + extraBottom;

  let d = `M ${startX} 0`;

  for (let x = startX; x < endX; x += wavelength) {
    const midX = x + wavelength / 2;
    const nextX = x + wavelength;
    d += ` Q ${midX} ${-amplitude}, ${nextX} 0`;
  }

  d += ` L ${endX} ${bottomY} L ${startX} ${bottomY} Z`;
  return d;
}

const BUBBLES = [
  { cx: 74, cy: 430, r: 3.2, dur: 2.1, begin: "0s" },
  { cx: 112, cy: 455, r: 4.5, dur: 2.6, begin: "-0.8s" },
  { cx: 92, cy: 410, r: 2.6, dur: 1.8, begin: "-1.3s" },
  { cx: 128, cy: 380, r: 3.8, dur: 2.4, begin: "-0.5s" },
  { cx: 66, cy: 360, r: 2.4, dur: 1.9, begin: "-1.6s" },
  { cx: 105, cy: 335, r: 3.4, dur: 2.2, begin: "-1.1s" },
];

export function LiquidBottle({
  data = [],
  maxCapacity,
  width = 180,
  height = 380,
  waveSpeed = 1.35,
  showBubbles = true,
}) {
  const theme = useTheme();
  const mode = theme?.palette?.mode || "dark";
  const uid = useId().replace(/:/g, "");

  const LIQUID_TOP_Y = 130;
  const LIQUID_BOTTOM_Y = 485;
  const MAX_USABLE_HEIGHT = LIQUID_BOTTOM_Y - LIQUID_TOP_Y;
  const WAVELENGTH = 65;

  const totalValue = useMemo(
    () => data.reduce((acc, item) => acc + (Number(item.value) || 0), 0),
    [data]
  );

  const capacity = maxCapacity ?? (totalValue > 0 ? totalValue : 100);

  const fillRatio = useMemo(() => {
    if (capacity <= 0) return 0;
    return Math.min(Math.max(totalValue / capacity, 0), 1);
  }, [totalValue, capacity]);

  const activeHeight = MAX_USABLE_HEIGHT * fillRatio;

  const layers = useMemo(() => {
    if (activeHeight <= 0 || data.length === 0) return [];

    const values = data.map((item) => Math.max(0, Number(item.value) || 0));
    const total = values.reduce((acc, v) => acc + v, 0);
    if (total <= 0) return [];

    let currentBottomY = LIQUID_BOTTOM_Y;

    return data
      .map((item, index) => {
        const val = values[index];
        if (val <= 0) return null;

        const ratio = val / total;
        const layerHeight = ratio * activeHeight;
        const topY = currentBottomY - layerHeight;
        const amp = Math.min(5, Math.max(2, layerHeight * 0.22));

        const layer = {
          ...item,
          topY,
          bottomY: currentBottomY,
          height: layerHeight,
          centerY: topY + layerHeight / 2,
          pct: capacity > 0 ? Math.round((val / capacity) * 100) : 0,
          duration: Math.max(0.7, waveSpeed + (index % 3) * 0.22),
          waveAmplitude: amp,
        };

        currentBottomY = topY;
        return layer;
      })
      .filter(Boolean);
  }, [data, capacity, activeHeight, waveSpeed]);

  const glassFill =
    mode === "dark" ? "rgba(255, 255, 255, 0.03)" : "rgba(0, 0, 0, 0.03)";
  const glassInnerStroke =
    mode === "dark" ? "rgba(255, 255, 255, 0.25)" : "rgba(0, 0, 0, 0.2)";
  const glassOuterStroke =
    mode === "dark" ? "rgba(255, 255, 255, 0.35)" : "rgba(0, 0, 0, 0.35)";

  const clipId = `bottle-clip-${uid}`;
  const sheenId = `glass-sheen-${uid}`;
  const shadowId = `text-shadow-${uid}`;

  return (
    <div className="inline-flex items-center justify-center select-none">
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 500"
        role="img"
        aria-label="Botella de estado de visitas"
        className="overflow-visible"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={BOTTLE_PATH} />
          </clipPath>

          <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop
              offset="0%"
              stopColor={
                mode === "dark" ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.65)"
              }
            />
            <stop
              offset="22%"
              stopColor={
                mode === "dark" ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.18)"
              }
            />
            <stop
              offset="52%"
              stopColor={mode === "dark" ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.06)"}
            />
            <stop
              offset="85%"
              stopColor={
                mode === "dark" ? "rgba(255,255,255,0.24)" : "rgba(255,255,255,0.45)"
              }
            />
            <stop
              offset="100%"
              stopColor={mode === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"}
            />
          </linearGradient>

          <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="3"
              floodColor="#000000"
              floodOpacity="0.85"
            />
          </filter>
        </defs>

        <path
          d={BOTTLE_PATH}
          fill={glassFill}
          stroke={glassInnerStroke}
          strokeWidth="2.5"
        />

        <g clipPath={`url(#${clipId})`}>
          {layers.map((layer, index) => {
            const wavePath = createFluidLayerPath(
              layer.height,
              layer.waveAmplitude,
              WAVELENGTH,
              index === 0 ? 30 : 0
            );
            const fillColor =
              layer.id === "pending" && layer.background
                ? layer.background
                : layer.color;

            return (
              <g key={layer.id} transform={`translate(0, ${layer.topY})`}>
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from={`${-WAVELENGTH} 0`}
                    to="0 0"
                    dur={`${layer.duration.toFixed(2)}s`}
                    repeatCount="indefinite"
                  />

                  <path d={wavePath} fill={fillColor} />
                </g>
              </g>
            );
          })}

          {showBubbles &&
            activeHeight > 20 &&
            BUBBLES.map((b, i) => (
              <circle
                key={i}
                cx={b.cx}
                cy={b.cy}
                r={b.r}
                fill="rgba(255, 255, 255, 0.28)"
              >
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  from="0 0"
                  to="0 -140"
                  dur={`${b.dur}s`}
                  begin={b.begin}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0; 0.7; 0"
                  dur={`${b.dur}s`}
                  begin={b.begin}
                  repeatCount="indefinite"
                />
              </circle>
            ))}

          <path d={BOTTLE_PATH} fill={`url(#${sheenId})`} pointerEvents="none" />
        </g>

        {/* Porcentaje centrado en cada franja */}
        {layers.map(
          (layer) =>
            layer.height >= 22 &&
            layer.pct > 0 && (
              <text
                key={`label-${layer.id}`}
                x="100"
                y={layer.centerY}
                textAnchor="middle"
                dominantBaseline="middle"
                filter={`url(#${shadowId})`}
                style={{
                  fontSize: layer.height < 36 ? "13px" : "17px",
                  fill: "#ffffff",
                  fontWeight: 900,
                  pointerEvents: "none",
                }}
              >
                {layer.pct}%
              </text>
            )
        )}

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

        <path
          d={BOTTLE_PATH}
          fill="none"
          stroke={glassOuterStroke}
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

export default LiquidBottle;