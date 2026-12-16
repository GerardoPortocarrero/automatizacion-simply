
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
  L 82 25
`;

const BOTTLE_OUTLINE_NO_TOP = BOTTLE_PATH;

const WAVELENGTH = 52;
const WAVE_AMPLITUDE = 5.5;
const START_X = -130;
const END_X = 390;

// Genera una capa delimitada por dos ondas.
// La onda inferior coincide exactamente con
// la onda superior de la siguiente capa.
function createFluidLayerPath({
  layerHeight,
  amplitude = WAVE_AMPLITUDE,
  wavelength = WAVELENGTH,
  hasBottomWave = true,
}) {
  const height = Math.max(layerHeight, 0);

  let d = `M ${START_X} 0`;

  // Frontera superior animada.
  for (
    let x = START_X;
    x < END_X;
    x += wavelength
  ) {
    const midX = x + wavelength / 2;
    const nextX = x + wavelength;

    d += ` Q ${midX} ${-amplitude}, ${nextX} 0`;
  }

  // Llegar al extremo derecho de la frontera inferior.
  const bottomY = height;

  d += ` L ${END_X} ${bottomY}`;

  if (hasBottomWave) {
    // Frontera inferior ondulada.
    // Se dibuja en sentido inverso para que tenga
    // exactamente la misma forma que la superior.
    for (
      let x = END_X;
      x > START_X;
      x -= wavelength
    ) {
      const midX = x - wavelength / 2;
      const previousX = x - wavelength;

      d += ` Q ${midX} ${bottomY - amplitude}, ${previousX} ${bottomY}`;
    }
  } else {
    // La última capa termina en el fondo de la botella.
    d += ` L ${START_X} ${bottomY}`;
  }

  d += " Z";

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
  waveSpeed = 1.2,
  showBubbles = true,
  fillContainer = false,
}) {
  const theme = useTheme();
  const mode = theme?.palette?.mode || "dark";
  const uid = useId().replace(/:/g, "");

  const LIQUID_TOP_Y = 30;
  const LIQUID_BOTTOM_Y = 485;
  const MAX_USABLE_HEIGHT =
    LIQUID_BOTTOM_Y - LIQUID_TOP_Y;

  const SHARED_DURATION = Math.max(0.65, waveSpeed);

  const totalValue = useMemo(
    () =>
      data.reduce(
        (acc, item) =>
          acc + (Number(item.value) || 0),
        0
      ),
    [data]
  );

  const capacity =
    maxCapacity ??
    (totalValue > 0 ? totalValue : 100);

  const fillRatio = useMemo(() => {
    if (capacity <= 0) return 0;

    return Math.min(
      Math.max(totalValue / capacity, 0),
      1
    );
  }, [totalValue, capacity]);

  const activeHeight =
    MAX_USABLE_HEIGHT * fillRatio;

  // Construcción de las capas desde abajo hacia arriba.
  const layers = useMemo(() => {
    if (activeHeight <= 0 || data.length === 0) {
      return [];
    }

    const activeItems = data
      .map((item) => ({
        ...item,
        rawVal: Math.max(
          0,
          Number(item.value) || 0
        ),
      }))
      .filter((item) => item.rawVal > 0);

    const total = activeItems.reduce(
      (acc, item) => acc + item.rawVal,
      0
    );

    if (total <= 0) return [];

    let currentBottomY = LIQUID_BOTTOM_Y;

    return activeItems.map((item, index) => {
      const ratio = item.rawVal / total;
      const layerHeight = ratio * activeHeight;

      const topY = currentBottomY - layerHeight;
      const bottomY = currentBottomY;

      const layer = {
        ...item,
        topY,
        bottomY,
        height: layerHeight,
        centerY: topY + layerHeight / 2,

        pct:
          capacity > 0
            ? (
                (item.rawVal / capacity) * 100
              ).toFixed(2)
            : 0,

        duration: SHARED_DURATION,

        // Todas las capas comparten el mismo movimiento.
        waveAmplitude: WAVE_AMPLITUDE,

        // Todas tienen onda superior.
        hasTopWave: true,

        // La capa inferior termina en el fondo.
        hasBottomWave: index !== 0,
      };

      currentBottomY = topY;

      return layer;
    });
  }, [
    data,
    capacity,
    activeHeight,
    SHARED_DURATION,
  ]);

  const glassFill =
    mode === "dark"
      ? "rgba(255, 255, 255, 0.03)"
      : "rgba(0, 0, 0, 0.03)";

  const glassOuterStroke =
    mode === "dark"
      ? "rgba(96, 165, 250, 0.62)"
      : "rgba(59, 130, 246, 0.48)";

  const clipId = `bottle-clip-${uid}`;
  const sheenId = `glass-sheen-${uid}`;
  const shadowId = `text-shadow-${uid}`;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "visible",
        userSelect: "none",
        minWidth: 0,
        minHeight: 0,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 200 500"
        preserveAspectRatio={fillContainer ? "none" : "xMidYMid meet"}
        role="img"
        aria-label="Botella de estado de visitas"
        style={{
          maxWidth: "100%",
          maxHeight: "100%",
          width: fillContainer ? "100%" : "auto",
          height: "100%",
          display: "block",
          flexShrink: 0,
        }}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={BOTTLE_PATH} />
          </clipPath>

          <linearGradient
            id={sheenId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop
              offset="0%"
              stopColor={
                mode === "dark"
                  ? "rgba(255,255,255,0.42)"
                  : "rgba(255,255,255,0.65)"
              }
            />

            <stop
              offset="22%"
              stopColor={
                mode === "dark"
                  ? "rgba(255,255,255,0.08)"
                  : "rgba(255,255,255,0.18)"
              }
            />

            <stop
              offset="52%"
              stopColor={
                mode === "dark"
                  ? "rgba(0,0,0,0.15)"
                  : "rgba(0,0,0,0.06)"
              }
            />

            <stop
              offset="85%"
              stopColor={
                mode === "dark"
                  ? "rgba(255,255,255,0.24)"
                  : "rgba(255,255,255,0.45)"
              }
            />

            <stop
              offset="100%"
              stopColor={
                mode === "dark"
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(0,0,0,0.08)"
              }
            />
          </linearGradient>

          <filter
            id={shadowId}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="3"
              floodColor="#000000"
              floodOpacity="0.85"
            />
          </filter>
        </defs>

        {/* Fondo de cristal */}
        <path
          d={BOTTLE_PATH}
          fill={glassFill}
          stroke="none"
        />

        <g clipPath={`url(#${clipId})`}>

          {/* CAPAS DE LÍQUIDO */}
          {layers.map((layer) => {
            const wavePath = createFluidLayerPath({
              layerHeight: layer.height,
              amplitude: WAVE_AMPLITUDE,
              wavelength: WAVELENGTH,
              hasBottomWave: layer.hasBottomWave,
            });

            const fillColor =
              layer.id === "pending" &&
              layer.background
                ? layer.background
                : layer.color;

            return (
              <g
                key={layer.id}
                transform={`translate(0, ${layer.topY})`}
              >
                <g>
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from={`${-WAVELENGTH} 0`}
                    to="0 0"
                    dur={`${SHARED_DURATION.toFixed(2)}s`}
                    repeatCount="indefinite"
                  />

                  <path
                    d={wavePath}
                    fill={fillColor}
                    stroke="none"
                  />
                </g>
              </g>
            );
          })}

          {/* BURBUJAS */}
          {showBubbles &&
            activeHeight > 20 &&
            BUBBLES.map((b, i) => (
              <circle
                key={i}
                cx={b.cx}
                cy={b.cy}
                r={b.r}
                fill="rgba(255, 255, 255, 0.7)"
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

          {/* REFLEJO DEL CRISTAL */}
          <path
            d={BOTTLE_PATH}
            fill={`url(#${sheenId})`}
            pointerEvents="none"
          />
        </g>

        {/* PORCENTAJES */}
        {layers.map(
          (layer) =>
            layer.height >= 20 &&
            layer.pct > 0 && (
              <text
                key={`label-${layer.id}`}
                x="100"
                y={layer.centerY}
                textAnchor="middle"
                dominantBaseline="middle"
                filter={`url(#${shadowId})`}
                style={{
                  fontSize:
                    layer.height < 36
                      ? "14px"
                      : "18px",
                  fill: "#ffffff",
                  fontWeight: 900,
                  pointerEvents: "none",
                }}
              >
                {layer.pct}%
              </text>
            )
        )}

        {/* CONTORNO COMPLETO */}
        <path
          d={BOTTLE_OUTLINE_NO_TOP}
          fill="none"
          stroke={glassOuterStroke}
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default LiquidBottle;
