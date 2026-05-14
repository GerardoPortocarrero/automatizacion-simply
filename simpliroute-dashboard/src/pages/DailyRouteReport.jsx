import React, { useEffect, useState, useMemo, forwardRef } from 'react';
import { 
  Box, 
  Typography, 
  CircularProgress, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  TextField, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel, 
  Alert, 
  Card, 
  CardContent, 
  useMediaQuery, 
  Divider,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Slide
} from '@mui/material';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList } from 'recharts';
import DetailsModal from '../components/DetailsModal';
import { useTheme } from '@mui/material/styles';
import { useFleet } from '../context/FleetContext';
import { FaDatabase } from 'react-icons/fa';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function DailyRouteReport() {
  const [loading, setLoading] = useState(true);
  const [routes, setRoutes] = useState([]);
  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [openDataDialog, setOpenDataDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { selectedDate, activeApi } = useFleet();

  useEffect(() => {
    const fetchDailyRoutes = async () => {
      try {
        setLoading(true);
        setError(null);
        const apiUrl = `/v1/plans/${selectedDate}/vehicles/`;
        const response = await api.get(apiUrl);
        
        let simplifiedRoutes = [];
        if (response.data && Array.isArray(response.data)) {
            response.data.forEach(vehicle => {
                const vehicle_plate = vehicle.name || 'N/A';
                const driver_name = vehicle.driver ? vehicle.driver.name : 'N/A';

                if (vehicle.routes && Array.isArray(vehicle.routes)) {
                    vehicle.routes.forEach(route => {
                        simplifiedRoutes.push({
                            ...route,
                            vehicle_plate: vehicle_plate,
                            driver_name: driver_name,
                        });
                    });
                }
            });
        }

        if (simplifiedRoutes.length === 0) {
            setRoutes([]);
            setLoading(false);
            return;
        }

        const routeDetailPromises = simplifiedRoutes.map(route =>
            api.get(`/v1/routes/routes/${route.id}/`)
        );
        
        const routeDetailResponses = await Promise.all(routeDetailPromises);

        const detailedRoutes = routeDetailResponses.map((detailResponse, index) => {
            const simplifiedRoute = simplifiedRoutes[index];
            const routeDetails = detailResponse.data;

            const distanceKm = routeDetails.total_distance ? (routeDetails.total_distance / 1000).toFixed(2) : 'N/A';
            
            let realStartTime = 'N/A';
            if (routeDetails.start_time) {
                try {
                    const date = new Date(routeDetails.start_time);
                    realStartTime = date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
                } catch (e) {
                    console.error('Error al formatear start_time:', e);
                }
            }

            return {
                ...simplifiedRoute,
                ...routeDetails,
                total_distance_km: distanceKm,
                real_start_time_formatted: realStartTime,
            };
        });
        
        setRoutes(detailedRoutes);

      } catch (err) {
        console.error('Error fetching daily routes:', err);
        setError(`No se pudieron cargar las rutas para la fecha ${selectedDate}.`);
        setRoutes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDailyRoutes();
  }, [selectedDate, activeApi]);

  const handleRowClick = (record) => {
    setSelectedRecord(record);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRecord(null);
  };
  
  const uniqueStatuses = useMemo(() => [...new Set(routes.map(route => route.status))], [routes]);

  const filteredRoutes = useMemo(() => {
    return routes.filter(route => {
        const searchTermLower = searchTerm.toLowerCase();
        const vehicleMatch = route.vehicle_plate.toLowerCase().includes(searchTermLower);
        const driverMatch = route.driver_name.toLowerCase().includes(searchTermLower);
        const statusMatch = statusFilter === '' || route.status === statusFilter;
        return (vehicleMatch || driverMatch) && statusMatch;
    });
  }, [routes, searchTerm, statusFilter]);

  const chartData = useMemo(() => {
    return filteredRoutes.map((route) => ({
      name: route.vehicle_plate,
      "Visitas": route.total_visits,
      "Distancia (km)": parseFloat(route.total_distance_km),
    }));
  }, [filteredRoutes]);


  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" sx={{ width: '100%', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }
  
  if (routes.length === 0) {
    return (
        <Box sx={{ p: 3 }}>
            <Typography>No se encontraron rutas para la fecha seleccionada.</Typography>
      </Box>
    );
  }

  const DataFilters = () => (
    <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2, flexShrink: 0 }}>
      <TextField
          label="Buscar Vehículo o Conductor"
          variant="outlined"
          size="small"
          fullWidth
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
      />
      <FormControl size="small" fullWidth={isMobile} sx={{ minWidth: isMobile ? '100%' : 200 }}>
          <InputLabel>Estado</InputLabel>
          <Select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              label="Estado"
          >
              <MenuItem value="">Todos</MenuItem>
              {uniqueStatuses.map(status => (
                  <MenuItem key={status} value={status}>{status}</MenuItem>
              ))}
          </Select>
      </FormControl>
    </Box>
  );

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Chart Section */}
      <Paper elevation={3} sx={{ 
        flex: isMobile ? '0 0 60vh' : '0 1 45%', 
        backgroundColor: 'transparent', 
        backgroundImage: 'none',
        p: 1
      }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 10, left: -20, bottom: isMobile ? 60 : 75 }}
          >
            <CartesianGrid stroke={theme.palette.divider} strokeDasharray="3 3" />
            <XAxis 
                dataKey="name" 
                angle={-45} 
                textAnchor="end" 
                interval={0}
                style={{ fontSize: isMobile ? '0.7rem' : '0.9rem' }}
                stroke={theme.palette.text.secondary}
            />
            <YAxis yAxisId="left" orientation="left" stroke={theme.palette.primary.main} tick={{ fontSize: '0.8rem' }} />
            <YAxis yAxisId="right" orientation="right" stroke={theme.palette.secondary.main} tick={{ fontSize: '0.8rem' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.8rem' }} />
            <Bar yAxisId="left" dataKey="Visitas" fill={theme.palette.primary.main}>
                <LabelList dataKey="Visitas" position="top" style={{ fill: theme.palette.text.primary, fontSize: '0.75rem', fontWeight: 'bold' }} />
            </Bar>
            <Bar yAxisId="right" dataKey="Distancia (km)" fill={theme.palette.secondary.main}>
                <LabelList dataKey="Distancia (km)" position="top" style={{ fill: theme.palette.text.primary, fontSize: '0.75rem', fontWeight: 'bold' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Paper>
      
      {!isMobile && (
        <>
          <DataFilters />
          <Box sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <TableContainer component={Paper} elevation={3} sx={{ flexGrow: 1, overflow: 'auto', backgroundColor: 'transparent', backgroundImage: 'none' }}>
                <Table stickyHeader>
                <TableHead>
                    <TableRow>
                    <TableCell>N°</TableCell>
                    <TableCell>Vehículo</TableCell>
                    <TableCell align="right">Conductor</TableCell>
                    <TableCell align="right">Estado</TableCell>
                    <TableCell align="right">Visitas</TableCell>
                    <TableCell align="right">Distancia (km)</TableCell>
                    <TableCell align="right">Duración Est.</TableCell>
                    <TableCell align="right">Hora Inicio Real</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {filteredRoutes.map((route, index) => (
                    <TableRow
                        key={route.id}
                        sx={{ 
                            cursor: 'pointer',
                            '&:hover': { backgroundColor: theme.palette.action.hover }
                        }}
                        onClick={() => handleRowClick(route)}
                    >
                        <TableCell>{index + 1}</TableCell>
                        <TableCell fontWeight="bold">{route.vehicle_plate}</TableCell>
                        <TableCell align="right">{route.driver_name}</TableCell>
                        <TableCell align="right">{route.status}</TableCell>
                        <TableCell align="right">{route.total_visits}</TableCell>
                        <TableCell align="right">{route.total_distance_km}</TableCell>
                        <TableCell align="right">{route.total_duration}</TableCell>
                        <TableCell align="right">{route.real_start_time_formatted}</TableCell>
                    </TableRow>
                    ))}
                </TableBody>
                </Table>
            </TableContainer>
          </Box>
        </>
      )}

      {isMobile && (
        <>
          <Fab 
            color="primary" 
            aria-label="data" 
            sx={{ position: 'fixed', bottom: 72, right: 16, zIndex: 1000 }}
            onClick={() => setOpenDataDialog(true)}
          >
            <FaDatabase />
          </Fab>

          <Dialog
            fullScreen
            open={openDataDialog}
            onClose={() => setOpenDataDialog(false)}
            TransitionComponent={Transition}
            PaperProps={{
              sx: {
                backgroundColor: theme.palette.background.default,
              }
            }}
          >
            <DialogTitle sx={{ 
              backgroundColor: theme.palette.background.paper, 
              borderBottom: `1px solid ${theme.palette.divider}`,
              p: 2,
              flexShrink: 0
            }}>
              <Typography variant="h6" fontWeight="bold">Datos de Rutas</Typography>
              <Box sx={{ mt: 2 }}>
                <DataFilters />
              </Box>
            </DialogTitle>
            
            <DialogContent sx={{ p: 2, backgroundColor: theme.palette.background.default }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%', pt: 1 }}>
                {filteredRoutes.map((route) => (
                  <Card 
                    key={route.id}
                    elevation={2} 
                    onClick={() => handleRowClick(route)}
                    sx={{ 
                      width: '100%',
                      cursor: 'pointer',
                      '&:hover': { backgroundColor: theme.palette.action.hover }
                    }}
                  >
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="subtitle1" fontWeight="bold" color="primary">
                          {route.vehicle_plate}
                        </Typography>
                        <Typography variant="caption" sx={{ 
                          px: 1, py: 0.5, borderRadius: 1, 
                          backgroundColor: theme.palette.action.selected,
                          fontWeight: 'bold'
                        }}>
                          {route.status}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="textSecondary" gutterBottom>
                        {route.driver_name}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Box display="flex" justifyContent="space-between">
                        <Box>
                          <Typography variant="caption" display="block" color="textSecondary">Visitas</Typography>
                          <Typography variant="body2" fontWeight="bold">{route.total_visits}</Typography>
                        </Box>
                        <Box textAlign="center">
                          <Typography variant="caption" display="block" color="textSecondary">Distancia</Typography>
                          <Typography variant="body2" fontWeight="bold">{route.total_distance_km} km</Typography>
                        </Box>
                        <Box textAlign="right">
                          <Typography variant="caption" display="block" color="textSecondary">Inicio</Typography>
                          <Typography variant="body2" fontWeight="bold">{route.real_start_time_formatted}</Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </DialogContent>

            <DialogActions sx={{ 
              backgroundColor: theme.palette.background.paper, 
              borderTop: `1px solid ${theme.palette.divider}`,
              p: 2,
              flexShrink: 0
            }}>
              <Button onClick={() => setOpenDataDialog(false)} color="primary" variant="contained" fullWidth>
                Cerrar
              </Button>
            </DialogActions>
          </Dialog>
        </>
      )}

      <DetailsModal open={openModal} onClose={handleCloseModal} data={selectedRecord} />
    </Box>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  const theme = useTheme();
  if (active && payload && payload.length) {
    return (
      <Paper elevation={3} sx={{
        padding: theme.spacing(1),
        backgroundColor: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
      }}>
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{label}</Typography>
        {payload.map((entry, index) => (
          <Typography key={`item-${index}`} variant="caption" display="block" sx={{ color: entry.color }}>
            {`${entry.name}: ${entry.value || "N/A"}`}
          </Typography>
        ))}
      </Paper>
    );
  }
  return null;
};

export default DailyRouteReport;