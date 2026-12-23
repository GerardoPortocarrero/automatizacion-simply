import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Skeleton,
  Typography,
  useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaTruckLoading
} from 'react-icons/fa';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer
} from 'recharts';

import { useFleet } from '../context/FleetContext';
import api from '../services/api';
import {
  resolveVisitStatus,
  STATUS_MAP
} from '../utils/statusHelper';
import LiquidBottle from '../components/LiquidBottle';

function HomeLoadingSkeleton({ isCompactMobile, isTablet, theme }) {
  const panelSx = {
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.background.paper,
    boxSizing: 'border-box',
    overflow: 'hidden'
  };

  const skeletonSx = {
    bgcolor: theme.palette.mode === 'light'
      ? '#E5DED3'
      : 'rgba(255, 255, 255, 0.13)',
    transform: 'none',
    '&::after': {
      background: theme.palette.mode === 'light'
        ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)'
        : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)'
    }
  };

  const renderKpiSkeleton = (compact = false) => (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: compact ? 'center' : 'stretch',
        justifyContent: 'center',
        gap: compact ? '5px' : 1,
        p: compact ? '4px 3px' : isTablet ? '12px 14px' : '18px 20px',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      <Skeleton
        animation="wave"
        variant="text"
        width={compact ? '75%' : '65%'}
        height={compact ? 17 : 22}
        sx={skeletonSx}
      />

      <Skeleton
        animation="wave"
        variant="text"
        width={compact ? '90%' : '85%'}
        height={compact ? 30 : 43}
        sx={skeletonSx}
      />

      <Skeleton
        animation="wave"
        variant="text"
        width={compact ? '55%' : '45%'}
        height={compact ? 16 : 20}
        sx={skeletonSx}
      />
    </Box>
  );

  const renderBottleSkeleton = () => (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden'
      }}
    >
      <Box
        sx={{
          width: isCompactMobile ? '48%' : isTablet ? '48%' : '42%',
          height: '88%',
          minHeight: 0,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end'
        }}
      >
        {/* Cuello de la botella */}
        <Skeleton
          animation="wave"
          variant="rounded"
          width="32%"
          height="13%"
          sx={{
            ...skeletonSx,
            borderRadius: '5px 5px 0 0'
          }}
        />

        {/* Cuerpo de la botella */}
        <Skeleton
          animation="wave"
          variant="rounded"
          width="100%"
          height="87%"
          sx={{
            ...skeletonSx,
            borderRadius: '25% 25% 15% 15%'
          }}
        />
      </Box>
    </Box>
  );

  const renderGaugeSkeleton = (compact = false) => (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: compact ? 0.5 : 1
      }}
    >
      <Box
        sx={{
          width: compact ? '68%' : '65%',
          height: '65%',
          minHeight: 0,
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          overflow: 'hidden'
        }}
      >
        {/* Arco exterior */}
        <Box
          sx={{
            position: 'absolute',
            top: '12%',
            left: '5%',
            width: '90%',
            height: '90%',
            border: `10px solid ${theme.palette.action.hover}`,
            borderBottom: 'none',
            borderRadius: '200px 200px 0 0',
            boxSizing: 'border-box'
          }}
        />

        {/* Arco interior */}
        <Box
          sx={{
            position: 'absolute',
            top: '27%',
            left: '20%',
            width: '60%',
            height: '75%',
            border: `5px solid ${
              theme.palette.mode === 'light'
                ? '#D8D0C4'
                : 'rgba(255, 255, 255, 0.20)'
            }`,
            borderBottom: 'none',
            borderRadius: '200px 200px 0 0',
            boxSizing: 'border-box'
          }}
        />

        <Box
          sx={{
            position: 'absolute',
            bottom: compact ? '5%' : '8%',
            width: '75%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          <Skeleton
            animation="wave"
            variant="text"
            width="75%"
            height={compact ? 42 : 90}
            sx={skeletonSx}
          />

          <Skeleton
            animation="wave"
            variant="text"
            width="65%"
            height={compact ? 16 : 24}
            sx={skeletonSx}
          />
        </Box>
      </Box>

      {!compact && (
        <Box
          sx={{
            width: '65%',
            display: 'flex',
            justifyContent: 'center',
            gap: 3
          }}
        >
          {[1, 2, 3].map((item) => (
            <Box
              key={item}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75
              }}
            >
              <Skeleton
                animation="wave"
                variant="rectangular"
                width={12}
                height={12}
                sx={skeletonSx}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width={45}
                height={20}
                sx={skeletonSx}
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: isCompactMobile ? '6px' : isTablet ? 1.5 : 2,
        p: isCompactMobile ? '6px' : isTablet ? 1.5 : 2,
        backgroundColor: theme.palette.background.default
      }}
    >
      {isCompactMobile ? (
        <>
          {/* PANEL SUPERIOR: KPI + BOTELLA */}

          <Box
            sx={{
              ...panelSx,
              position: 'relative',
              flex: '0 0 66%',
              minHeight: 0,
              minWidth: 0,
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr)'
            }}
          >
            {/* KPI IZQUIERDOS */}
            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                display: 'grid',
                gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
                overflow: 'hidden'
              }}
            >
              {[1, 2, 3].map((item) => (
                <Box key={item} sx={{ minWidth: 0, minHeight: 0 }}>
                  {renderKpiSkeleton(true)}
                </Box>
              ))}
            </Box>

            {/* BOTELLA */}
            {renderBottleSkeleton()}

            {/* KPI DERECHOS */}
            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                display: 'grid',
                gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
                overflow: 'hidden'
              }}
            >
              {[1, 2, 3].map((item) => (
                <Box key={item} sx={{ minWidth: 0, minHeight: 0 }}>
                  {renderKpiSkeleton(true)}
                </Box>
              ))}
            </Box>
          </Box>

          {/* PANEL INFERIOR: VELOCÍMETRO */}
          <Box
            sx={{
              ...panelSx,
              flex: '1 1 0',
              minHeight: 0,
              minWidth: 0,
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Box
              sx={{
                width: '100%',
                maxWidth: '520px',
                height: '100%',
                minHeight: 0
              }}
            >
              {renderGaugeSkeleton(true)}
            </Box>
          </Box>
        </>
      ) : (
        <>
          {/* KPI DESKTOP / TABLET */}
          <Box
            sx={{
              flexShrink: 0,
              display: 'grid',
              gridTemplateColumns: isTablet
                ? 'repeat(3, minmax(0, 1fr))'
                : 'repeat(6, minmax(0, 1fr))',
              gap: isTablet ? 1.25 : 2
            }}
          >
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <Box
                key={item}
                sx={{
                  ...panelSx,
                  minWidth: 0,
                  minHeight: isTablet ? 100 : 125
                }}
              >
                {renderKpiSkeleton(false)}
              </Box>
            ))}
          </Box>

          {/* BOTELLA Y VELOCÍMETRO */}
          <Box
            sx={{
              flex: '1 1 0',
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              gap: isTablet ? 1.5 : 2
            }}
          >
            {/* PANEL DE BOTELLA */}
            <Box
              sx={{
                ...panelSx,
                flex: isTablet ? '0 0 260px' : '0 0 360px',
                minHeight: 0,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: isTablet ? 1.5 : 2.5
              }}
            >
              {renderBottleSkeleton()}
            </Box>

            {/* PANEL DE VELOCÍMETRO */}
            <Box
              sx={{
                ...panelSx,
                flex: '1 1 0',
                minHeight: 0,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: isTablet ? 1.5 : 2.5
              }}
            >
              {renderGaugeSkeleton(false)}
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}

function Home() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visits, setVisits] = useState([]);

  const theme = useTheme();
  const isCompactMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const { selectedDate, activeApi, fleetLoading } = useFleet();

  /* ---------------------------------------------------------------------- */
  /* CARGA DE DATOS                                                         */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    let mounted = true;

    const fetchHomeData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get('/v1/routes/visits/', {
          params: { planned_date: selectedDate }
        });

        if (!mounted) return;

        setVisits(response.data.results || response.data || []);
      } catch (err) {
        console.error('Error fetching home data:', err);

        if (!mounted) return;

        setError('Error al cargar datos de inicio.');
        setVisits([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchHomeData();

    return () => {
      mounted = false;
    };
  }, [selectedDate, activeApi]);

  /* ---------------------------------------------------------------------- */
  /* ESTADÍSTICAS                                                           */
  /* ---------------------------------------------------------------------- */

  const stats = useMemo(() => {
    let totalLoad = 0;
    let completedLoad = 0;
    let partialLoad = 0;
    let failedLoad = 0;
    let pendingLoad = 0;
    let canceledLoad = 0;

    let completedClients = 0;
    let partialClients = 0;
    let failedClients = 0;
    let pendingClients = 0;
    let canceledClients = 0;

    const totalClients = visits.length;

    visits.forEach((visit) => {
      const load = Number(visit.load_3) || 0;
      totalLoad += load;

      const status = resolveVisitStatus(visit);

      if (status.key === 'completed') {
        completedLoad += load;
        completedClients += 1;
      } else if (status.key === 'partial') {
        partialLoad += load;
        partialClients += 1;
      } else if (status.key === 'failed') {
        failedLoad += load;
        failedClients += 1;
      } else if (status.key === 'canceled') {
        canceledLoad += load;
        canceledClients += 1;
      } else {
        pendingLoad += load;
        pendingClients += 1;
      }
    });

    const formatLoad = (value) =>
      value.toLocaleString('es-ES', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      });

    const rejectionPercentage = totalLoad > 0
      ? ((failedLoad + canceledLoad) / totalLoad) * 100
      : 0;

    return {
      total: {
        load: formatLoad(totalLoad),
        clients: totalClients
      },
      completed: {
        load: formatLoad(completedLoad),
        clients: completedClients
      },
      partial: {
        load: formatLoad(partialLoad),
        clients: partialClients
      },
      failed: {
        load: formatLoad(failedLoad),
        clients: failedClients
      },
      pending: {
        load: formatLoad(pendingLoad),
        clients: pendingClients
      },
      canceled: {
        load: formatLoad(canceledLoad),
        clients: canceledClients
      },
      rejectionPerc: rejectionPercentage.toFixed(2)
    };
  }, [visits]);

  /* ---------------------------------------------------------------------- */
  /* DATOS DE LA BOTELLA                                                    */
  /* ---------------------------------------------------------------------- */

  const getStatusColor = (status) => {
  return theme.palette.mode === 'light'
    ? STATUS_MAP[status].lightColor
    : STATUS_MAP[status].color;
};

  const bottleData = useMemo(() => {
    const counts = {
      completed: {
        id: 'completed',
        label: 'Completado',
        value: 0,
        color: getStatusColor('completed')
      },
      partial: {
        id: 'partial',
        label: 'Parcial',
        value: 0,
        color: getStatusColor('partial')
      },
      failed: {
        id: 'failed',
        label: 'Fallido',
        value: 0,
        color: getStatusColor('failed')
      },
      pending: {
        id: 'pending',
        label: 'Pendiente',
        value: 0,
        color: getStatusColor('pending'),
        background: STATUS_MAP.pending.background
      },
      canceled: {
        id: 'canceled',
        label: 'Cancelado',
        value: 0,
        color: getStatusColor('canceled')
      }
    };

    visits.forEach((visit) => {
      const load = Math.max(0, Number(visit.load_3) || 0);
      const status = resolveVisitStatus(visit);

      if (counts[status.key]) {
        counts[status.key].value += load;
      } else {
        counts.pending.value += load;
      }
    });

    return [
      counts.completed,
      counts.partial,
      counts.failed,
      counts.pending,
      counts.canceled
    ];
  }, [visits, theme.palette.mode]);

  /* ---------------------------------------------------------------------- */
  /* CONFIGURACIÓN DEL VELOCÍMETRO                                          */
  /* ---------------------------------------------------------------------- */

  const gaugeConfig = useMemo(() => {
    if (activeApi === 'CHALA') {
      return {
        cut1: 0.25,
        cut2: 0.50,
        final: 1.0,
        zones: [
          { value: 0.25, color: theme.palette.success.main },
          { value: 0.25, color: theme.palette.warning.main },
          { value: 0.50, color: theme.palette.error.main }
        ]
      };
    }

    if (activeApi === 'ATICO') {
      return {
        cut1: 0.12,
        cut2: 0.24,
        final: 1.0,
        zones: [
          { value: 0.12, color: theme.palette.success.main },
          { value: 0.12, color: theme.palette.warning.main },
          { value: 0.24, color: theme.palette.error.main }
        ]
      };
    }

    return {
      cut1: 0.40,
      cut2: 0.80,
      final: 1.6,
      zones: [
        { value: 0.40, color: theme.palette.success.main },
        { value: 0.40, color: theme.palette.warning.main },
        { value: 0.80, color: theme.palette.error.main }
      ]
    };
  }, [activeApi, theme]);

  const rejectionValue = Number(stats.rejectionPerc);

  const rejectionColor = useMemo(() => {
    if (rejectionValue < gaugeConfig.cut1) {
      return theme.palette.success.main;
    }

    if (rejectionValue < gaugeConfig.cut2) {
      return theme.palette.warning.main;
    }

    return theme.palette.error.main;
  }, [rejectionValue, gaugeConfig, theme]);

  const gaugeData = useMemo(() => {
    const value = Math.min(rejectionValue, gaugeConfig.final);

    return [
      { value },
      { value: Math.max(gaugeConfig.final - value, 0) }
    ];
  }, [rejectionValue, gaugeConfig]);

  /* ---------------------------------------------------------------------- */
  /* KPI                                                                    */
  /* ---------------------------------------------------------------------- */

  const pendingColor =
    theme.palette.mode === 'dark'
      ? STATUS_MAP.pending.kpiDark
      : STATUS_MAP.pending.kpiLight;

  const kpiItems = [
    {
      id: 'total',
      title: 'Programado',
      load: stats.total.load,
      clients: stats.total.clients,
      icon: <FaTruckLoading />,
      color: '#3b82f6'
    },
    {
      id: 'completed',
      title: 'Completado',
      load: stats.completed.load,
      clients: stats.completed.clients,
      icon: <FaCheckCircle />,
      color: getStatusColor('completed')
    },
    {
      id: 'partial',
      title: 'Parcial',
      load: stats.partial.load,
      clients: stats.partial.clients,
      icon: <FaCheckCircle />,
      color: getStatusColor('partial')
    },
    {
      id: 'pending',
      title: 'Pendiente',
      load: stats.pending.load,
      clients: stats.pending.clients,
      icon: <FaClock />,
      color: getStatusColor('pending')
    },
    {
      id: 'failed',
      title: 'Fallido',
      load: stats.failed.load,
      clients: stats.failed.clients,
      icon: <FaTimesCircle />,
      color: getStatusColor('failed')
    },
    {
      id: 'canceled',
      title: 'Cancelado',
      load: stats.canceled.load,
      clients: stats.canceled.clients,
      icon: <FaTimesCircle />,
      color: getStatusColor('canceled')
    }
  ];

  const leftKpiItems = kpiItems.slice(0, 3);
  const rightKpiItems = kpiItems.slice(3, 6);

  /* ---------------------------------------------------------------------- */
  /* COORDENADAS DE CONEXIÓN KPI - BOTELLA                                  */
  /* ---------------------------------------------------------------------- */

  const mobileConnectorLines = useMemo(() => {
    const BOTTLE_TOP = 30;
    const BOTTLE_BOTTOM = 485;
    const BOTTLE_HEIGHT = BOTTLE_BOTTOM - BOTTLE_TOP;

    const totalValue = bottleData.reduce(
      (sum, item) => sum + Math.max(0, Number(item.value) || 0),
      0
    );

    if (totalValue <= 0) return [];

    const lines = [{
      id: 'total',
      value: totalValue,
      y: BOTTLE_TOP
    }];

    let currentBottom = BOTTLE_BOTTOM;

    bottleData.forEach((item) => {
      const value = Math.max(0, Number(item.value) || 0);

      if (value <= 0) return;

      const layerHeight = (value / totalValue) * BOTTLE_HEIGHT;
      const top = currentBottom - layerHeight;
      const center = top + layerHeight / 2;

      lines.push({
        id: item.id,
        value,
        y: center
      });

      currentBottom = top;
    });

    return lines;
  }, [bottleData]);

  /* ---------------------------------------------------------------------- */
  /* RENDER KPI                                                             */
  /* ---------------------------------------------------------------------- */

  const renderStatCard = (item, compact = false) => (
    <Box
      sx={{
        gap: '5px',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: compact ? 'center' : 'stretch',
        justifyContent: 'center',
        textAlign: compact ? 'center' : 'left',
        minWidth: 0,
        minHeight: 0,
        width: '100%',
        height: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden',
        p: compact ? '4px 3px' : isTablet ? '12px 14px' : '18px 20px',
        backgroundColor: compact
          ? 'transparent'
          : theme.palette.background.paper,
        border: compact
          ? 'none'
          : `1px solid ${theme.palette.divider}`,
        '&::before': compact
          ? {}
          : {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '5px',
              backgroundColor: item.color
            }
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: compact ? 'center' : 'space-between',
          gap: '4px',
          width: '100%',
          minWidth: 0,
          mb: compact ? '2px' : 0.75
        }}
      >
        <Typography
          sx={{
            minWidth: 0,
            color: item.color,
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: compact ? '0.2px' : 1,
            fontSize: compact
              ? 'clamp(10px, 2.8vw, 14px)'
              : isTablet
                ? '0.88rem'
                : '0.95rem',
            lineHeight: 1.15,
            whiteSpace: 'nowrap'
          }}
        >
          {item.title}
        </Typography>

        {!compact && (
          <Box
            sx={{
              display: 'flex',
              flexShrink: 0,
              color: item.color,
              fontSize: isTablet ? '1.15rem' : '1.35rem'
            }}
          >
            {item.icon}
          </Box>
        )}
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: compact ? 'center' : 'flex-start',
          gap: '4px',
          width: '100%',
          minWidth: 0,
          whiteSpace: 'nowrap'
        }}
      >
        <Typography
          sx={{
            fontWeight: 900,
            fontSize: compact
              ? 'clamp(17px, 4.5vw, 23px)'
              : isTablet
                ? '1.75rem'
                : '2.1rem',
            lineHeight: 1.05,
            letterSpacing: '-0.5px'
          }}
        >
          {item.load}
        </Typography>

        <Typography
          sx={{
            opacity: 0.65,
            fontWeight: 800,
            fontSize: compact ? '10px' : '0.85rem'
          }}
        >
          CF
        </Typography>
      </Box>

      <Typography
        sx={{
          mt: compact ? '2px' : 0.6,
          width: '100%',
          textAlign: compact ? 'center' : 'left',
          color: theme.palette.text.secondary,
          fontWeight: 700,
          fontSize: compact
            ? 'clamp(11px, 2.6vw, 15px)'
            : isTablet
              ? '0.92rem'
              : '1rem',
          lineHeight: 1.15,
          whiteSpace: 'nowrap'
        }}
      >
        {item.clients} Cli.
      </Typography>
    </Box>
  );

  /* ---------------------------------------------------------------------- */
  /* LEYENDA DEL VELOCÍMETRO                                                */
  /* ---------------------------------------------------------------------- */

  const renderGaugeLegend = (compact = false) => (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: compact ? 2 : 4,
        flexShrink: 0
      }}
    >
      {[
        { label: 'Bajo', color: theme.palette.success.main },
        { label: 'Medio', color: theme.palette.warning.main },
        { label: 'Crítico', color: theme.palette.error.main }
      ].map((item) => (
        <Box
          key={item.label}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Box
            sx={{
              width: compact ? 10 : 14,
              height: compact ? 10 : 14,
              flexShrink: 0,
              backgroundColor: item.color
            }}
          />

          <Typography
            sx={{
              color: theme.palette.text.secondary,
              fontWeight: 900,
              fontSize: compact ? '1rem' : '1.25rem',
              textTransform: 'uppercase',
              lineHeight: 1
            }}
          >
            {item.label}
          </Typography>
        </Box>
      ))}
    </Box>
  );

  /* ---------------------------------------------------------------------- */
  /* VELOCÍMETRO                                                            */
  /* ---------------------------------------------------------------------- */

  const renderGauge = (compact = false) => (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 0,
        minWidth: 0
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={gaugeConfig.zones}
            cx="50%"
            cy={compact ? '74%' : '75%'}
            startAngle={180}
            endAngle={0}
            innerRadius={compact ? '72%' : '75%'}
            outerRadius="100%"
            paddingAngle={0}
            dataKey="value"
            stroke="none"
            isAnimationActive={false}
          >
            {gaugeConfig.zones.map((entry, index) => (
              <Cell
                key={`zone-${index}`}
                fill={entry.color}
                opacity={0.2}
              />
            ))}
          </Pie>

          <Pie
            data={gaugeData}
            cx="50%"
            cy={compact ? '74%' : '75%'}
            startAngle={180}
            endAngle={0}
            innerRadius={compact ? '72%' : '75%'}
            outerRadius="100%"
            paddingAngle={0}
            dataKey="value"
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill={rejectionColor} />
            <Cell fill="transparent" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          bottom: compact ? '13%' : '18%',
          transform: 'translateX(-50%)',
          width: '100%',
          textAlign: 'center',
          pointerEvents: 'none'
        }}
      >
        <Typography
          sx={{
            color: rejectionColor,
            fontWeight: 900,
            fontSize: compact
              ? 'clamp(34px, 8.8vw, 48px)'
              : '6.5rem',
            lineHeight: 0.95,
            whiteSpace: 'nowrap'
          }}
        >
          {stats.rejectionPerc}%
        </Typography>

        <Typography
          sx={{
            display: 'block',
            mt: '5px',
            color: theme.palette.text.secondary,
            fontWeight: 900,
            fontSize: compact ? '1rem' : '1.25rem',
            letterSpacing: compact ? '1.2px' : 2,
            textTransform: 'uppercase'
          }}
        >
          RECHAZO TOTAL
        </Typography>
      </Box>
    </Box>
  );

  /* ---------------------------------------------------------------------- */
  /* ESTADOS DE CARGA                                                       */
  /* ---------------------------------------------------------------------- */

  if (loading || fleetLoading) {
    return (
      <HomeLoadingSkeleton
        isCompactMobile={isCompactMobile}
        isTablet={isTablet}
        theme={theme}
      />
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  /* ---------------------------------------------------------------------- */
  /* VISTA                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        gap: isCompactMobile ? '6px' : isTablet ? 1.5 : 2,
        p: isCompactMobile ? '6px' : isTablet ? 1.5 : 2,
        backgroundColor: theme.palette.background.default
      }}
    >
      {isCompactMobile ? (
        <>
          {/* PANEL SUPERIOR: TRES COLUMNAS */}

          <Box
            sx={{
              position: 'relative',
              flex: '0 0 66%',
              minHeight: 0,
              minWidth: 0,
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.15fr) minmax(0, 1fr)',
              overflow: 'hidden',
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
              boxSizing: 'border-box'
            }}
          >
            {/* IZQUIERDA: PROGRAMADO, COMPLETADO, PARCIAL */}

            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                display: 'grid',
                gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
                overflow: 'hidden',
                position: 'relative',
                zIndex: 1
              }}
            >
              {leftKpiItems.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    minWidth: 0,
                    minHeight: 0,
                    overflow: 'hidden'
                  }}
                >
                  {renderStatCard(item, true)}
                </Box>
              ))}
            </Box>

            {/* CENTRO: BOTELLA */}

            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'stretch',
                justifyContent: 'center',
                p: 0,
                boxSizing: 'border-box',
                position: 'relative',
                zIndex: 1
              }}
            >
              <LiquidBottle
                data={bottleData}
                width={150}
                height={400}
                fillContainer
              />
            </Box>

            {/* DERECHA: PENDIENTE, FALLIDO, CANCELADO */}

            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                display: 'grid',
                gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
                overflow: 'hidden',
                position: 'relative',
                zIndex: 1
              }}
            >
              {rightKpiItems.map((item) => (
                <Box
                  key={item.id}
                  sx={{
                    minWidth: 0,
                    minHeight: 0,
                    overflow: 'hidden'
                  }}
                >
                  {renderStatCard(item, true)}
                </Box>
              ))}
            </Box>

            {/* CONECTORES */}

            <Box
              component="svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: 3
              }}
            >
              {mobileConnectorLines.map((line) => {
                const item = kpiItems.find(
                  (candidate) => candidate.id === line.id
                );

                if (!item || line.value <= 0) return null;

                const isLeft = leftKpiItems.some(
                  (candidate) => candidate.id === line.id
                );

                const rowIndex = isLeft
                  ? leftKpiItems.findIndex(
                      (candidate) => candidate.id === line.id
                    )
                  : rightKpiItems.findIndex(
                      (candidate) => candidate.id === line.id
                    );

                if (rowIndex < 0) return null;

                const startY = ((rowIndex + 0.5) / 3) * 100;

                // LiquidBottle usa el mismo alto del panel móvil.
                // Su viewBox vertical va de 0 a 500.
                const targetY = (line.y / 500) * 100;

                // Puntos separados del contorno de la botella.
                const startX = isLeft ? 29.5 : 70.5;
                const bendX = isLeft ? 34 : 66;
                const endX = isLeft ? 37.2 : 62.8;

                return (
                  <g key={`connector-${line.id}`}>
                    <polyline
                      points={`${startX},${startY} ${bendX},${startY} ${endX},${targetY}`}
                      fill="none"
                      stroke={item.color}
                      strokeWidth="0.65"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.9"
                      vectorEffect="non-scaling-stroke"
                    />

                    <circle
                      cx={endX}
                      cy={targetY}
                      r="0.9"
                      fill={item.color}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                );
              })}
            </Box>
          </Box>

          {/* PANEL INFERIOR: VELOCÍMETRO */}

          <Box
            sx={{
              flex: '1 1 0',
              minHeight: 0,
              minWidth: 0,
              width: '100%',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 0,
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper,
              boxSizing: 'border-box'
            }}
          >
            <Box
              sx={{
                width: '100%',
                height: '100%',
                minHeight: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  maxWidth: '520px',
                  height: '100%',
                  minHeight: 0,
                  minWidth: 0
                }}
              >
                {renderGauge(true)}
              </Box>
            </Box>
          </Box>
        </>
      ) : (
        <>
          {/* KPI DESKTOP / TABLET */}

          <Box
            sx={{
              flexShrink: 0,
              display: 'grid',
              gridTemplateColumns: isTablet
                ? 'repeat(3, minmax(0, 1fr))'
                : 'repeat(6, minmax(0, 1fr))',
              gap: isTablet ? 1.25 : 2
            }}
          >
            {kpiItems.map((item) => (
              <React.Fragment key={item.id}>
                {renderStatCard(item, false)}
              </React.Fragment>
            ))}
          </Box>

          {/* BOTELLA Y VELOCÍMETRO DESKTOP / TABLET */}

          <Box
            sx={{
              flex: '1 1 0',
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              gap: isTablet ? 1.5 : 2
            }}
          >
            {/* BOTELLA */}

            <Box
              sx={{
                flex: isTablet ? '0 0 260px' : '0 0 360px',
                minHeight: 0,
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                p: isTablet ? 1.5 : 2.5,
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper
              }}
            >
              <LiquidBottle
                data={bottleData}
                width={180}
                height={450}
              />
            </Box>

            {/* VELOCÍMETRO */}

            <Box
              sx={{
                flex: '1 1 0',
                minHeight: 0,
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                p: isTablet ? 1.5 : 2.5,
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper
              }}
            >
              <Box
                sx={{
                  flex: '1 1 0',
                  minHeight: 0,
                  width: '100%',
                  maxWidth: '1000px'
                }}
              >
                {renderGauge(isTablet)}
              </Box>

              {renderGaugeLegend(isTablet)}
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}

export default Home;