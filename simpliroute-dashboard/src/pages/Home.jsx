import React, { useEffect, useState, useMemo } from 'react';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  Alert,
  useMediaQuery,
  LinearProgress
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFleet } from '../context/FleetContext';
import api from '../services/api';
import { FaTruckLoading, FaTimesCircle, FaPercentage, FaCheckCircle, FaClock } from 'react-icons/fa';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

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
    let rejectedLoad = 0;
    let progressLoad = 0;
    let pendingLoad = 0;
    
    let totalClients = visits.length;
    let rejectedClients = 0;
    let progressClients = 0;
    let pendingClients = 0;

    visits.forEach(visit => {
      const load = visit.load_3 || 0;
      totalLoad += load;

      let visitStatus = 'Fallida';
      if (visit.status === 'completed' && visit.checkout_time) visitStatus = 'Satisfactorio';
      else if (visit.status === 'pending') visitStatus = 'Pendiente';

      if (visitStatus === 'Satisfactorio') {
        progressLoad += load;
        progressClients++;
      } else if (visitStatus === 'Pendiente') {
        pendingLoad += load;
        pendingClients++;
      } else {
        rejectedLoad += load;
        rejectedClients++;
      }
    });

    const progressPercentage = totalLoad > 0 ? (progressLoad / totalLoad) * 100 : 0;
    const rejectionPercentage = totalLoad > 0 ? (rejectedLoad / totalLoad) * 100 : 0;

    return {
      total: { load: totalLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: totalClients },
      rejected: { load: rejectedLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: rejectedClients },
      rejectionPerc: rejectionPercentage.toFixed(1),
      progress: { load: progressLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: progressClients, perc: progressPercentage.toFixed(1) },
      pending: { load: pendingLoad.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), clients: pendingClients }
    };
  }, [visits]);

  const getRejectionColor = (value) => {
    const val = parseFloat(value);
    if (activeApi === 'CHALA') {
      if (val < 25) return theme.palette.success.main;
      if (val < 50) return theme.palette.warning.main;
      return theme.palette.error.main;
    } else {
      if (val < 40) return theme.palette.success.main;
      if (val < 80) return theme.palette.warning.main;
      return theme.palette.error.main;
    }
  };

  const needleValue = parseFloat(stats.rejectionPerc);
  const chartData = [
    { name: 'Rejection', value: needleValue },
    { name: 'Remaining', value: 100 - needleValue },
  ];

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
        <Typography variant="caption" color="textSecondary" sx={{ fontWeight: 600 }}>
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
      {/* KPI GRID - STRETCHES TO FULL WIDTH */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)',
        gap: 2,
        flexShrink: 0
      }}>
        {/* On mobile, Tasa Rechazo will be 5th item, let's make it span 2 columns to be rectangular too */}
        <Box sx={{ gridColumn: isMobile ? 'span 1' : 'auto' }}><StatCard title="Avance" load={stats.progress.load} clients={stats.progress.clients} icon={<FaCheckCircle />} color={theme.palette.success.main} /></Box>
        <Box sx={{ gridColumn: isMobile ? 'span 1' : 'auto' }}><StatCard title="Programado" load={stats.total.load} clients={stats.total.clients} icon={<FaTruckLoading />} color={theme.palette.primary.main} /></Box>
        <Box sx={{ gridColumn: isMobile ? 'span 1' : 'auto' }}><StatCard title="Pendiente" load={stats.pending.load} clients={stats.pending.clients} icon={<FaClock />} color={theme.palette.warning.main} /></Box>
        <Box sx={{ gridColumn: isMobile ? 'span 1' : 'auto' }}><StatCard title="Rechazo" load={stats.rejected.load} clients={stats.rejected.clients} icon={<FaTimesCircle />} color={theme.palette.error.main} /></Box>
        <Box sx={{ gridColumn: isMobile ? 'span 2' : 'auto' }}><StatCard title="Tasa Rechazo" subValue={stats.rejectionPerc} icon={<FaPercentage />} color={theme.palette.error.dark} /></Box>
      </Box>

      {/* ANALYSIS UNIT - STRETCHES TO FILL REMAINING SPACE */}
      <Box sx={{ 
        flexGrow: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        minHeight: 0, 
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        p: 3,
        boxSizing: 'border-box'
      }}>
        
        {/* Advance Current */}
        <Box sx={{ width: '100%', mb: 4, maxWidth: '100%', mx: 'auto' }}>
          <Box display="flex" justifyContent="space-between" alignItems="baseline" mb={1.5}>
            <Typography variant="h6" sx={{ fontWeight: 900, color: theme.palette.text.secondary, letterSpacing: 2 }}>
              AVANCE ACTUAL
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, color: theme.palette.success.main }}>
              {stats.progress.perc}%
            </Typography>
          </Box>
          <LinearProgress 
            variant="determinate" 
            value={parseFloat(stats.progress.perc)} 
            sx={{ 
              height: 20, 
              borderRadius: 0, 
              bgcolor: theme.palette.action.disabledBackground,
              '& .MuiLinearProgress-bar': { bgcolor: theme.palette.success.main }
            }} 
          />
        </Box>

        {/* Speedometer - Rejection Rate */}
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <Box sx={{ width: '100%', height: '100%', maxWidth: '800px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="90%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius="70%"
                  outerRadius="100%"
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={getRejectionColor(needleValue)} />
                  <Cell fill={theme.palette.action.selected} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            <Box sx={{ 
              position: 'absolute', 
              bottom: '10%', 
              left: '50%', 
              transform: 'translateX(-50%)', 
              textAlign: 'center',
              width: '100%'
            }}>
              <Typography variant={isMobile ? "h2" : "h1"} sx={{ fontWeight: 900, color: getRejectionColor(needleValue), lineHeight: 0.9, fontSize: isMobile ? '4rem' : '7rem' }}>
                {stats.rejectionPerc}%
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 900, color: theme.palette.text.secondary, mt: 1, textTransform: 'uppercase', letterSpacing: 3 }}>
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