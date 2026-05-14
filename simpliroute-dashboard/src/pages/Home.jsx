import React, { useEffect, useState, useMemo } from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Paper, 
  CircularProgress, 
  Alert,
  useMediaQuery 
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useFleet } from '../context/FleetContext';
import api from '../services/api';
import { FaTruckLoading, FaTimesCircle, FaPercentage, FaCheckCircle, FaClock } from 'react-icons/fa';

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
    let totalClients = visits.length;

    let rejectedLoad = 0;
    let rejectedClients = 0;

    let progressLoad = 0;
    let progressClients = 0;

    let pendingLoad = 0;
    let pendingClients = 0;

    visits.forEach(visit => {
      const load = visit.load_3 || 0;
      totalLoad += load;

      let status = 'Fallida';
      if (visit.status === 'completed' && visit.checkout_time) status = 'Satisfactorio';
      else if (visit.status === 'pending') status = 'Pendiente';

      if (status === 'Satisfactorio') {
        progressLoad += load;
        progressClients++;
      } else if (status === 'Pendiente') {
        pendingLoad += load;
        pendingClients++;
      } else {
        rejectedLoad += load;
        rejectedClients++;
      }
    });

    const rejectionPercentage = totalLoad > 0 ? ((rejectedLoad / totalLoad) * 100).toFixed(2) : 0;

    return {
      total: { load: totalLoad.toFixed(2), clients: totalClients },
      rejected: { load: rejectedLoad.toFixed(2), clients: rejectedClients },
      rejectionPerc: rejectionPercentage,
      progress: { load: progressLoad.toFixed(2), clients: progressClients },
      pending: { load: pendingLoad.toFixed(2), clients: pendingClients }
    };
  }, [visits]);

  if (loading || fleetLoading) {
    return <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: '100%' }}><CircularProgress /></Box>;
  }

  if (error) return <Alert severity="error">{error}</Alert>;

  const StatCard = ({ title, load, clients, icon, color, subValue = null }) => (
    <Paper elevation={3} sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderLeft: `6px solid ${color}` }}>
      <Box display="flex" alignItems="center" gap={2} mb={1}>
        <Box sx={{ color: color, fontSize: '1.5rem', display: 'flex' }}>{icon}</Box>
        <Typography variant="subtitle2" color="textSecondary" fontWeight="bold" sx={{ textTransform: 'uppercase' }}>{title}</Typography>
      </Box>
      <Box display="flex" justifyContent="space-between" alignItems="baseline">
        <Typography variant="h5" fontWeight="bold">{subValue !== null ? `${subValue}%` : load}</Typography>
        {subValue === null && <Typography variant="caption" color="textSecondary">Kg / Unid.</Typography>}
      </Box>
      {clients !== undefined && (
        <Typography variant="caption" color="textSecondary" sx={{ mt: 1 }}>
          <strong>{clients}</strong> Clientes
        </Typography>
      )}
    </Paper>
  );

  return (
    <Box sx={{ p: isMobile ? 2 : 4, height: '100%', overflowY: 'auto' }}>
      <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 4 }}>Panel de Control - {activeApi}</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Carga Total" load={stats.total.load} clients={stats.total.clients} icon={<FaTruckLoading />} color={theme.palette.primary.main} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Rechazo" load={stats.rejected.load} clients={stats.rejected.clients} icon={<FaTimesCircle />} color={theme.palette.error.main} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="% Rechazo" subValue={stats.rejectionPerc} icon={<FaPercentage />} color={theme.palette.error.dark} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Avance" load={stats.progress.load} clients={stats.progress.clients} icon={<FaCheckCircle />} color={theme.palette.success.main} />
        </Grid>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard title="Pendiente" load={stats.pending.load} clients={stats.pending.clients} icon={<FaClock />} color={theme.palette.warning.main} />
        </Grid>
      </Grid>
    </Box>
  );
}

export default Home;