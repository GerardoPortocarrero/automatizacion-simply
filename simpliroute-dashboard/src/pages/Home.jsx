
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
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

function Home() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visits, setVisits] = useState([]);

  const theme = useTheme();
  const isCompactMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

  const {
    selectedDate,
    activeApi,
    fleetLoading
  } = useFleet();

  useEffect(() => {
    let mounted = true;

    const fetchHomeData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get('/v1/routes/visits/', {
          params: {
            planned_date: selectedDate
          }
        });

        if (!mounted) return;
        setVisits(response.data.results || response.data || []);
      } catch (err) {
        console.error('Error fetching home data:', err);
        if (!mounted) return;
        setError('Error al cargar datos de inicio.');
        setVisits([]);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchHomeData();

    return () => {
      mounted = false;
    };
  }, [selectedDate, activeApi]);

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
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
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

  const bottleData = useMemo(() => {
    const counts = {
      completed: {
        id: 'completed',
        label: 'Completado',
        value: 0,
        color: STATUS_MAP.completed.color
      },
      partial: {
        id: 'partial',
        label: 'Parcial',
        value: 0,
        color: STATUS_MAP.partial.color
      },
      failed: {
        id: 'failed',
        label: 'Fallido',
        value: 0,
        color: STATUS_MAP.failed.color
      },
      pending: {
        id: 'pending',
        label: 'Pendiente',
        value: 0,
        color: STATUS_MAP.pending.color,
        background: STATUS_MAP.pending.background
      },
      canceled: {
        id: 'canceled',
        label: 'Cancelado',
        value: 0,
        color: STATUS_MAP.canceled.color
      }
    };

    visits.forEach((visit) => {
      const load = Number(visit.load_3) || 1;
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
  }, [visits]);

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

  const StatCard = ({
    title,
    load,
    clients,
    icon,
    color,
    variantMode = 'desktop'
  }) => {
    const isSideLegend = variantMode === 'legend';
    const isMedium = variantMode === 'tablet';

    return (
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          minWidth: 0,
          minHeight: 0,
          width: '100%',
          height: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
          p: isSideLegend ? '7px 6px 6px' : isMedium ? '12px 14px' : '18px 20px',
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: isSideLegend ? '3px' : '5px',
            backgroundColor: color
          }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '4px',
            minWidth: 0,
            mb: isSideLegend ? '3px' : 0.75
          }}
        >
          <Typography
            sx={{
              minWidth: 0,
              color,
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: isSideLegend ? '0.2px' : 1,
              fontSize: isSideLegend
                ? 'clamp(12px, 3.3vw, 15px)'
                : isMedium
                  ? '0.88rem'
                  : '0.95rem',
              lineHeight: 1.15,
              whiteSpace: 'nowrap'
            }}
          >
            {title}
          </Typography>

          <Box
            sx={{
              display: isSideLegend ? 'none' : 'flex',
              flexShrink: 0,
              color,
              fontSize: isMedium ? '1.15rem' : '1.35rem'
            }}
          >
            {icon}
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '4px',
            minWidth: 0,
            whiteSpace: 'nowrap'
          }}
        >
          <Typography
            sx={{
              fontWeight: 900,
              fontSize: isSideLegend
                ? 'clamp(19px, 5vw, 24px)'
                : isMedium
                  ? '1.75rem'
                  : '2.1rem',
              lineHeight: 1.05,
              letterSpacing: isSideLegend ? '-0.4px' : '-0.5px'
            }}
          >
            {load}
          </Typography>

          <Typography
            sx={{
              opacity: 0.65,
              fontWeight: 800,
              fontSize: isSideLegend
                ? 'clamp(11px, 2.8vw, 13px)'
                : '0.85rem'
            }}
          >
            CF
          </Typography>
        </Box>

        <Typography
          sx={{
            mt: isSideLegend ? '3px' : 0.6,
            color: theme.palette.text.secondary,
            fontWeight: 700,
            fontSize: isSideLegend
              ? 'clamp(12px, 3.1vw, 14px)'
              : isMedium
                ? '0.92rem'
                : '1rem',
            lineHeight: 1.15,
            whiteSpace: 'nowrap'
          }}
        >
          {clients} Cli.
        </Typography>
      </Box>
    );
  };

  const GaugeLegend = ({ compact = false }) => (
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

  const Gauge = ({ compact = false }) => (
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
            fontSize: compact ? '0.8rem' : '1.05rem',
            letterSpacing: compact ? '1.2px' : 2,
            textTransform: 'uppercase'
          }}
        >
          RECHAZO TOTAL
        </Typography>
      </Box>
    </Box>
  );

  if (loading || fleetLoading) {
    return (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const pendingColor =
    theme.palette.mode === 'dark'
      ? STATUS_MAP.pending.kpiDark
      : STATUS_MAP.pending.kpiLight;

  const buildKpis = (variantMode) => [
    <StatCard
      key="total"
      variantMode={variantMode}
      title="Programado"
      load={stats.total.load}
      clients={stats.total.clients}
      icon={<FaTruckLoading />}
      color="#3b82f6"
    />,
    <StatCard
      key="completed"
      variantMode={variantMode}
      title="Completado"
      load={stats.completed.load}
      clients={stats.completed.clients}
      icon={<FaCheckCircle />}
      color={STATUS_MAP.completed.color}
    />,
    <StatCard
      key="partial"
      variantMode={variantMode}
      title="Parcial"
      load={stats.partial.load}
      clients={stats.partial.clients}
      icon={<FaCheckCircle />}
      color={STATUS_MAP.partial.color}
    />,
    <StatCard
      key="pending"
      variantMode={variantMode}
      title="Pendiente"
      load={stats.pending.load}
      clients={stats.pending.clients}
      icon={<FaClock />}
      color={pendingColor}
    />,
    <StatCard
      key="failed"
      variantMode={variantMode}
      title="Fallido"
      load={stats.failed.load}
      clients={stats.failed.clients}
      icon={<FaTimesCircle />}
      color={STATUS_MAP.failed.color}
    />,
    <StatCard
      key="canceled"
      variantMode={variantMode}
      title="Cancelado"
      load={stats.canceled.load}
      clients={stats.canceled.clients}
      icon={<FaTimesCircle />}
      color={STATUS_MAP.canceled.color}
    />
  ];

  const legendKpis = buildKpis('legend');
  const leftKpis = legendKpis.slice(0, 3);
  const rightKpis = legendKpis.slice(3, 6);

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
          {/* BOTELLA Y KPI: 66% */}
          <Box
            sx={{
              flex: '0 0 66%',
              minHeight: 0,
              minWidth: 0,
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1.95fr) minmax(0, 1.05fr)',
              columnGap: '6px',
              overflow: 'hidden'
            }}
          >
            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                display: 'grid',
                gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
                gap: '6px'
              }}
            >
              {leftKpis}
            </Box>

            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: '6px',
                border: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.background.paper,
                boxSizing: 'border-box'
              }}
            >
              <LiquidBottle
                data={bottleData}
                width={140}
                height={350}
              />
            </Box>

            <Box
              sx={{
                minWidth: 0,
                minHeight: 0,
                display: 'grid',
                gridTemplateRows: 'repeat(3, minmax(0, 1fr))',
                gap: '6px'
              }}
            >
              {rightKpis}
            </Box>
          </Box>

          {/* VELOCÍMETRO Y LEYENDA: ESPACIO RESTANTE */}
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
            {/* Conjunto centrado vertical y horizontalmente */}
            <Box
              sx={{
                width: '100%',
                height: '100%',
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  maxWidth: '520px',
                  flex: '1 1 0',
                  minHeight: 0,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Gauge compact />
              </Box>

            </Box>
          </Box>
        </>
      ) : (
        <>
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
            {buildKpis(isTablet ? 'tablet' : 'desktop')}
          </Box>

          <Box
            sx={{
              flex: '1 1 0',
              minHeight: 0,
              minWidth: 0,
              display: 'flex',
              gap: isTablet ? 1.5 : 2
            }}
          >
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
                <Gauge compact={isTablet} />
              </Box>

              <GaugeLegend compact={isTablet} />
            </Box>
          </Box>
        </>
      )}
    </Box>
  );
}

export default Home;
