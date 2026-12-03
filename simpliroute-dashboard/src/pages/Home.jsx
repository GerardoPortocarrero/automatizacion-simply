import React, { useEffect, useState, useMemo } from 'react';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  Alert,
  useMediaQuery
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFleet } from '../context/FleetContext';
import api from '../services/api';
import { FaTruckLoading, FaTimesCircle, FaPercentage, FaCheckCircle, FaClock } from 'react-icons/fa';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { resolveVisitStatus, STATUS_MAP } from '../utils/statusHelper';
import LiquidBottle from '../components/LiquidBottle';

function Home() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visits, setVisits] = useState([]);
  
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { selectedDate, activeApi, fleetLoading } = useFleet();

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/v1/routes/visits/', {
          params: { planned_date: selectedDate }
        });
        setVisits(response.data.results || response.data || []);
      } catch (err) {
        console.error("Error fetching home data:", err);
        setError("Error al cargar datos de inicio.");
        setVisits([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, [selectedDate, activeApi]);

  const stats = useMemo(() => {
    let totalLoad = 0;
    let completedLoad = 0, partialLoad = 0, failedLoad = 0, pendingLoad = 0, canceledLoad = 0;
    let totalClients = visits.length;
    let completedClients = 0, partialClients = 0, failedClients = 0, pendingClients = 0, canceledClients = 0;

    visits.forEach(visit => {
      const load = visit.load_3 || 0;
      totalLoad += load;

      const st = resolveVisitStatus(visit);

      if (st.key === 'completed') {
        completedLoad += load;
        completedClients++;
      } else if (st.key === 'partial') {
        partialLoad += load;
        partialClients++;
      } else if (st.key === 'failed') {
        failedLoad += load;
        failedClients++;
      } else if (st.key === 'canceled') {
        canceledLoad += load;
        canceledClients++;
      } else {
        pendingLoad += load;
        pendingClients++;
      }
    });

    const progressPercentage = totalLoad > 0 ? (completedLoad / totalLoad) * 100 : 0;
    const rejectionPercentage = totalLoad > 0 ? ((failedLoad + canceledLoad) / totalLoad) * 100 : 0;

    return {
      total: { load: totalLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: totalClients },
      completed: { load: completedLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: completedClients, perc: progressPercentage.toFixed(1) },
      partial: { load: partialLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: partialClients },
      failed: { load: failedLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: failedClients },
      pending: { load: pendingLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: pendingClients },
      canceled: { load: canceledLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: canceledClients },
      rejectionPerc: rejectionPercentage.toFixed(2),
    };
  }, [visits]);

  const bottleData = useMemo(() => {
    let counts = {
      completed: { id: 'completed', label: 'Completado', value: 0, color: STATUS_MAP.completed.color },
      partial: { id: 'partial', label: 'Parcial', value: 0, color: STATUS_MAP.partial.color },
      failed: { id: 'failed', label: 'Fallido', value: 0, color: STATUS_MAP.failed.color },
      pending: {
        id: 'pending',
        label: 'Pendiente',
        value: 0,
        color: STATUS_MAP.pending.color,
        background: STATUS_MAP.pending.background,
      },
      canceled: { id: 'canceled', label: 'Cancelado', value: 0, color: STATUS_MAP.canceled.color },
    };

    visits.forEach(visit => {
      const load = visit.load_3 || 1;
      const st = resolveVisitStatus(visit);
      if (counts[st.key]) {
        counts[st.key].value += load;
      } else {
        counts.pending.value += load;
      }
    });

    // Bottom to top order in Coca-Cola bottle chart: completed, partial, failed, pending, canceled
    return [
      counts.completed,
      counts.partial,
      counts.failed,
      counts.pending,
      counts.canceled,
    ];
  }, [visits]);

  // Speedometer Scale Configuration
  const gaugeConfig = useMemo(() => {
    if (activeApi === 'CHALA') {
      return {
        cut1: 0.25,
        cut2: 0.50,
        final: 1.0,
        zones: [
          { value: 0.25, color: theme.palette.success.main }, // Green
          { value: 0.25, color: theme.palette.warning.main }, // Yellow
          { value: 0.50, color: theme.palette.error.main },   // Red
        ]
      };
    } if (activeApi === 'ATICO') {
      return {
        cut1: 0.12,
        cut2: 0.24,
        final: 1.0,
        zones: [
          { value: 0.12, color: theme.palette.success.main }, // Green
          { value: 0.12, color: theme.palette.warning.main }, // Yellow
          { value: 0.24, color: theme.palette.error.main },   // Red
        ]
      };
    }
    else {
      return {
        cut1: 0.40,
        cut2: 0.80,
        final: 1.6,
        zones: [
          { value: 0.40, color: theme.palette.success.main }, // Green
          { value: 0.40, color: theme.palette.warning.main }, // Yellow
          { value: 0.80, color: theme.palette.error.main },   // Red
        ]
      };
    }
  }, [activeApi, theme]);

  const rejectionValue = parseFloat(stats.rejectionPerc);
  
  // Calculate needle/fill data based on the custom scale
  const getFillData = () => {
    const clampedValue = Math.min(rejectionValue, gaugeConfig.final);
    return [
      { value: clampedValue },
      { value: gaugeConfig.final - clampedValue }
    ];
  };

  const getRejectionColor = (value) => {
    if (value < gaugeConfig.cut1) return theme.palette.success.main;
    if (value < gaugeConfig.cut2) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  if (loading || fleetLoading) {
    return <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: '100%' }}><CircularProgress /></Box>;
  }

  if (error) return <Alert severity="error">{error}</Alert>;

  const StatCard = ({ title, load, clients, icon, color, subValue = null }) => (
    <Box sx={{ 
      p: 2, 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center',
      backgroundColor: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: 0,
      position: 'relative',
      height: '100%',
      width: '100%',
      boxSizing: 'border-box',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '4px',
        backgroundColor: color
      }
    }}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
        <Typography variant="caption" sx={{ fontWeight: 800, color: color, textTransform: 'uppercase', letterSpacing: 1.2 }}>
          {title}
        </Typography>
        <Box sx={{ color: color, fontSize: '1.1rem' }}>{icon}</Box>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, my: 0.5 }}>
        <Typography variant="h4" sx={{ fontWeight: 900 }}>
          {subValue !== null ? `${subValue}%` : load}
        </Typography>
        {subValue === null && (
          <Typography variant="body2" sx={{ fontWeight: 800, opacity: 0.5 }}>CF</Typography>
        )}
      </Box>
      {clients !== undefined && (
        <Typography variant="body2" color="textSecondary" sx={{ fontWeight: 700, fontSize: isMobile ? '0.8rem' : '0.9rem' }}>
          <strong>{clients}</strong> Clientes
        </Typography>
      )}
    </Box>
  );

  return (
    <Box sx={{ 
      height: '100%', 
      width: '100%',
      overflow: 'hidden',
      backgroundColor: theme.palette.background.default,
      display: 'flex',
      flexDirection: 'column',
      p: 2,
      boxSizing: 'border-box',
      gap: 2
    }}>
      {/* KPI GRID */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(6, 1fr)',
        gap: 1.5,
        flexShrink: 0
      }}>
        <Box><StatCard title="Programado" load={stats.total.load} clients={stats.total.clients} icon={<FaTruckLoading />} color="#3b82f6" /></Box>
        <Box><StatCard title="Completado" load={stats.completed.load} clients={stats.completed.clients} icon={<FaCheckCircle />} color={STATUS_MAP.completed.color} /></Box>
        <Box><StatCard title="Parcial" load={stats.partial.load} clients={stats.partial.clients} icon={<FaCheckCircle />} color={STATUS_MAP.partial.color} /></Box>
        <Box>
          <StatCard
            title="Pendiente"
            load={stats.pending.load}
            clients={stats.pending.clients}
            icon={<FaClock />}
            color={theme.palette.mode === 'dark' ? STATUS_MAP.pending.kpiDark : STATUS_MAP.pending.kpiLight}
          />
        </Box>
        <Box><StatCard title="Fallido" load={stats.failed.load} clients={stats.failed.clients} icon={<FaTimesCircle />} color={STATUS_MAP.failed.color} /></Box>
        <Box><StatCard title="Cancelado" load={stats.canceled.load} clients={stats.canceled.clients} icon={<FaTimesCircle />} color={STATUS_MAP.canceled.color} /></Box>
      </Box>

      {/* ANALYSIS UNIT - Dos contenedores totalmente independientes y separados */}
      <Box sx={{ 
        flexGrow: 1, 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row', 
        minHeight: 0, 
        gap: 2,
        boxSizing: 'border-box'
      }}>
        
        {/* Contenedor 1: Botella Líquida (con sus propios bordes del sistema) */}
        <Box sx={{
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: isMobile ? 'none' : '0 0 320px',
          boxSizing: 'border-box'
        }}>
          <LiquidBottle 
            data={bottleData} 
            width={isMobile ? 150 : '100%'} 
            height={isMobile ? 240 : '100%'} 
          />
        </Box>

        {/* Contenedor 2: Velocímetro (con sus propios bordes del sistema) */}
        <Box sx={{ 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.paper,
          p: 3,
          position: 'relative',
          boxSizing: 'border-box'
        }}>
          <Box sx={{ 
            width: isMobile ? '135%' : '100%', 
            height: isMobile ? '300px' : '100%', 
            maxWidth: '1000px', 
            maxHeight: isMobile ? '300px' : '550px', 
            position: 'relative',
            mx: isMobile ? '-17.5%' : 0
          }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                {/* Background Zones Pie */}
                <Pie
                  data={gaugeConfig.zones}
                  cx="50%"
                  cy={isMobile ? "65%" : "75%"}
                  startAngle={180}
                  endAngle={0}
                  innerRadius="75%"
                  outerRadius="100%"
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                  isAnimationActive={false}
                >
                  {gaugeConfig.zones.map((entry, index) => (
                    <Cell key={`zone-${index}`} fill={entry.color} opacity={0.2} />
                  ))}
                </Pie>
                {/* Active Fill Pie */}
                <Pie
                  data={getFillData()}
                  cx="50%"
                  cy={isMobile ? "65%" : "75%"}
                  startAngle={180}
                  endAngle={0}
                  innerRadius="75%"
                  outerRadius="100%"
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={getRejectionColor(rejectionValue)} />
                  <Cell fill="transparent" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            <Box sx={{ 
              position: 'absolute', 
              bottom: isMobile ? '32%' : '18%', 
              left: '50%', 
              transform: 'translateX(-50%)', 
              textAlign: 'center',
              width: '100%'
            }}>
              <Typography variant={isMobile ? "h2" : "h1"} sx={{ 
                fontWeight: 900, 
                color: getRejectionColor(rejectionValue), 
                lineHeight: 0.8, 
                fontSize: isMobile ? '2.8rem' : '6.5rem' // Reducir tamaño en móvil
              }}>
                {stats.rejectionPerc}%
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: theme.palette.text.secondary, mt: 0.5, textTransform: 'uppercase', letterSpacing: 2, fontSize: isMobile ? '0.65rem' : '1rem' }}>
                RECHAZO TOTAL
              </Typography>
            </Box>
          </Box>

          {/* Indicators */}
          <Box sx={{ display: 'flex', gap: 4, mt: 2 }}>
            {[
              { label: 'Bajo', color: theme.palette.success.main },
              { label: 'Medio', color: theme.palette.warning.main },
              { label: 'Crítico', color: theme.palette.error.main }
            ].map((item) => (
              <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 14, height: 14, bgcolor: item.color }} />
                <Typography variant="caption" sx={{ fontWeight: 700, color: theme.palette.text.secondary, textTransform: 'uppercase' }}>
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default Home;