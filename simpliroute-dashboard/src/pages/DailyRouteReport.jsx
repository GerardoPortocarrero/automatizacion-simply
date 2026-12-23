import React, { useEffect, useState, useMemo, forwardRef, memo, useCallback, useDeferredValue } from 'react';
import { translateRouteStatus } from '../utils/statusHelper';
import { 
  Box, 
  Typography, 
  Skeleton, 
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

// --- GRÁFICA AISLADA (memo: no se re-renderiza al tipear/filtrar) ---
const RutaChart = memo(({ chartData, isMobile }) => {
  const theme = useTheme();
  return (
    <Paper elevation={3} sx={{
      flex: isMobile ? '0 0 45vh' : '0 1 45%',
      backgroundColor: theme.palette.background.paper,
      backgroundImage: 'none',
      p: 1, borderRadius: 0
    }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 10, left: -20, bottom: isMobile ? 60 : 75 }}>
          <CartesianGrid stroke={theme.palette.divider} strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} style={{ fontSize: isMobile ? '0.7rem' : '0.8rem' }} />
          <YAxis yAxisId="left" orientation="left" stroke={theme.palette.primary.main} />
          <YAxis yAxisId="right" orientation="right" stroke={theme.palette.secondary.main} />
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.8rem' }} />
          <Bar yAxisId="left" dataKey="Visitas" fill={theme.palette.primary.main} isAnimationActive={false}>
              <LabelList dataKey="Visitas" position="top" style={{ fill: theme.palette.text.primary, fontSize: '0.9rem', fontWeight: 'bold' }} />
          </Bar>
          <Bar yAxisId="right" dataKey="Distancia (km)" fill={theme.palette.secondary.main} isAnimationActive={false}>
              <LabelList dataKey="Distancia (km)" position="top" style={{ fill: theme.palette.text.primary, fontSize: '0.9rem', fontWeight: 'bold' }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Paper>
  );
});

const DailyRouteReportSkeleton = ({ isMobile, theme }) => {
  const skeletonColor = theme.palette.mode === 'light'
    ? '#E5DED3'
    : 'rgba(255, 255, 255, 0.13)';

  const skeletonSx = {
    bgcolor: skeletonColor,
    transform: 'none',
    '&::after': {
      background: theme.palette.mode === 'light'
        ? 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)'
        : 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)'
    }
  };

  const chartBars = [35, 55, 43, 75, 60, 90, 48, 68];

  return (
    <Box
      sx={{
        p: isMobile ? 1 : 2,
        height: '100%',
        minHeight: 0,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      {/* GRÁFICO */}
      <Paper
        elevation={3}
        sx={{
          flex: isMobile ? '0 0 45vh' : '0 1 45%',
          minHeight: 0,
          minWidth: 0,
          backgroundColor: theme.palette.background.paper,
          backgroundImage: 'none',
          p: 1,
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {/* LEYENDA */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 3,
            flexShrink: 0,
            py: 1
          }}
        >
          {[1, 2].map((item) => (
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
                width={isMobile ? 55 : 85}
                height={20}
                sx={skeletonSx}
              />
            </Box>
          ))}
        </Box>

        {/* ÁREA DE GRÁFICO */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
            px: 1,
            pt: 2,
            pb: 1
          }}
        >
          {/* LÍNEAS HORIZONTALES */}
          <Box
            sx={{
              position: 'absolute',
              inset: '16px 8px 35px 35px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            {[1, 2, 3, 4].map((item) => (
              <Box
                key={item}
                sx={{
                  width: '100%',
                  borderTop: `1px dashed ${theme.palette.divider}`
                }}
              />
            ))}
          </Box>

          {/* BARRAS */}
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-around',
              gap: isMobile ? 0.75 : 2,
              pl: 4,
              pr: 1,
              pb: 0.5,
              zIndex: 1
            }}
          >
            {chartBars.map((height, index) => (
              <Box
                key={index}
                sx={{
                  flex: 1,
                  maxWidth: isMobile ? 24 : 55,
                  height: `${height}%`,
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: '2px'
                }}
              >
                <Skeleton
                  animation="wave"
                  variant="rectangular"
                  width="48%"
                  height="100%"
                  sx={skeletonSx}
                />
                <Skeleton
                  animation="wave"
                  variant="rectangular"
                  width="48%"
                  height={`${Math.max(25, 100 - height / 2)}%`}
                  sx={{
                    ...skeletonSx,
                    opacity: 0.65
                  }}
                />
              </Box>
            ))}
          </Box>

          {/* ETIQUETAS DEL EJE X */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-around',
              gap: 1,
              pl: 4,
              pr: 1,
              pt: 1,
              flexShrink: 0
            }}
          >
            {chartBars.map((item, index) => (
              <Skeleton
                key={index}
                animation="wave"
                variant="text"
                width={isMobile ? 22 : 45}
                height={18}
                sx={skeletonSx}
              />
            ))}
          </Box>
        </Box>
      </Paper>

      {/* FILTROS: SOLO ESCRITORIO */}
      {!isMobile && (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            flexShrink: 0
          }}
        >
          <Skeleton
            animation="wave"
            variant="rounded"
            height={40}
            sx={{
              ...skeletonSx,
              flex: 1,
              borderRadius: 0
            }}
          />

          <Skeleton
            animation="wave"
            variant="rounded"
            width={120}
            height={40}
            sx={{
              ...skeletonSx,
              borderRadius: 0
            }}
          />
        </Box>
      )}

      {/* TABLA: SOLO ESCRITORIO */}
      {!isMobile && (
        <Box
          sx={{
            flexGrow: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          <TableContainer
            component={Paper}
            elevation={3}
            sx={{
              flexGrow: 1,
              overflow: 'hidden',
              backgroundColor: theme.palette.background.paper,
              backgroundImage: 'none',
              borderRadius: 0
            }}
          >
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  {[
                    'N°',
                    'Vehículo',
                    'Conductor',
                    'Estado',
                    'Visitas',
                    'Distancia (km)',
                    'Duración Est.',
                    'Hora Inicio Real'
                  ].map((heading, index) => (
                    <TableCell
                      key={heading}
                      align={index >= 2 ? 'right' : 'left'}
                      sx={{
                        backgroundColor: theme.palette.background.paper,
                        borderBottom: `1px solid ${theme.palette.divider}`
                      }}
                    >
                      <Skeleton
                        animation="wave"
                        variant="text"
                        width={index === 5 ? 90 : index === 7 ? 100 : 65}
                        height={22}
                        sx={skeletonSx}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {Array.from({ length: 7 }).map((_, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {Array.from({ length: 8 }).map((_, cellIndex) => (
                      <TableCell
                        key={cellIndex}
                        align={cellIndex >= 2 ? 'right' : 'left'}
                      >
                        <Skeleton
                          animation="wave"
                          variant="text"
                          width={
                            cellIndex === 0
                              ? 20
                              : cellIndex === 5 || cellIndex === 7
                                ? 65
                                : '75%'
                          }
                          height={24}
                          sx={skeletonSx}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}
    </Box>
  );
};

function DailyRouteReport() {
  const [loading, setLoading] = useState(true);
  const [routes, setRoutes] = useState([]);
  const [error, setError] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [openDataDialog, setOpenDataDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  
  // Búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Carga infinita (Clave en 'Entregas')
  const [visibleCount, setVisibleCount] = useState(30);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { selectedDate, activeApi } = useFleet();

  const deferredSearchTerm = useDeferredValue(searchTerm);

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
                } catch (e) { console.error(e); }
            }

            return {
                ...simplifiedRoute,
                ...routeDetails,
                status: translateRouteStatus(routeDetails.status || simplifiedRoute.status),
                total_distance_km: distanceKm,
                real_start_time_formatted: realStartTime,
                vid: simplifiedRoute.id // Para el modal
            };
        });
        
        setRoutes(detailedRoutes);
      } catch (err) {
        setError(`Error API`);
        setRoutes([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDailyRoutes();
  }, [selectedDate, activeApi]);

  // DATA PROCESADA (Siguiendo el patrón de 'Entregas')
  const reportData = useMemo(() => {
    if (!routes.length) return null;
    
    // Gráficas siempre usan la data global (routes)
    const chartData = routes.map((route) => ({
      name: route.vehicle_plate,
      "Visitas": route.total_visits,
      "Distancia (km)": parseFloat(route.total_distance_km),
    }));

    return { details: routes, chartData };
  }, [routes]);

  // FILTRADO (Solo afecta a la tabla/lista)
  const filtered = useMemo(() => {
    if (!reportData) return [];
    const t = deferredSearchTerm.toLowerCase();
    return reportData.details.filter(route => {
        const vehicleMatch = route.vehicle_plate.toLowerCase().includes(t);
        const driverMatch = route.driver_name.toLowerCase().includes(t);
        const statusMatch = statusFilter === '' || route.status === statusFilter;
        return (vehicleMatch || driverMatch) && statusMatch;
    });
  }, [reportData, deferredSearchTerm, statusFilter]);

  // SCROLL LOGIC (Idéntico a 'Entregas')
  const displayList = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 150) setVisibleCount(p => p + 30);
  };
  useEffect(() => setVisibleCount(30), [searchTerm, statusFilter]);

  const uniqueStatuses = useMemo(() => [...new Set(routes.map(route => route.status))], [routes]);

  const handleRowClick = useCallback((d) => {
    setSelectedRecord(routes.find(r => r.id === d.vid));
    setOpenModal(true);
  }, [routes]);

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRecord(null);
  };

  if (loading) {
    return (
      <DailyRouteReportSkeleton
        isMobile={isMobile}
        theme={theme}
      />
    );
  }
  
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!reportData) return <Typography p={2}>No hay rutas para esta fecha.</Typography>;

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      
      {/* GRÁFICOS (Estaticos, usando reportData.chartData) */}
      <RutaChart chartData={reportData.chartData} isMobile={isMobile} />

      {/* FILTROS (solo desktop; en móvil van dentro del modal) */}
      {!isMobile && (
        <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
          <TextField 
            label="Buscar Vehículo o Conductor..." 
            variant="outlined" 
            size="small" 
            fullWidth 
            value={searchTerm} 
            sx={{ backgroundColor: theme.palette.background.paper }}
            onChange={e => setSearchTerm(e.target.value)} 
          />
          <FormControl size="small" sx={{ minWidth: 120, backgroundColor: theme.palette.background.paper }}>
              <InputLabel>Estado</InputLabel>
              <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Estado">
                  <MenuItem value="">Todos</MenuItem>
                  {uniqueStatuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
          </FormControl>
        </Box>
      )}

      {/* TABLA DESKTOP (Con Scroll y Carga Infinita) */}
      {!isMobile && (
        <Box sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <TableContainer component={Paper} elevation={3} onScroll={handleScroll} 
            sx={{
              flexGrow: 1,
              overflow: 'auto',
              backgroundColor: theme.palette.background.paper,
              backgroundImage: 'none',
              borderRadius: 0
            }}
          >
            <Table stickyHeader size="small">
              <TableHead><TableRow>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>N°</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Vehículo</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Conductor</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Estado</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Visitas</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Distancia (km)</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Duración Est.</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Hora Inicio Real</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {displayList.map((route, i) => (
                  <TableRow key={route.id} onClick={() => handleRowClick(route)} sx={{ cursor: 'pointer', '&:hover': { backgroundColor: theme.palette.action.hover } }}>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{route.vehicle_plate}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{route.driver_name}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{route.status}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{route.total_visits}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{route.total_distance_km}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{route.total_duration}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{route.real_start_time_formatted}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* MÓVIL (FAB + DIALOG CON SCROLL INFINITO) */}
      {isMobile && (
        <>
          <Fab color="primary" sx={{ position: 'fixed', bottom: 72, right: 16, zIndex: 1000 }} onClick={() => setOpenDataDialog(true)}><FaDatabase /></Fab>
          <Dialog fullScreen open={openDataDialog} onClose={() => setOpenDataDialog(false)} TransitionComponent={Transition} PaperProps={{ sx: { backgroundColor: theme.palette.background.default } }}>
            <DialogTitle sx={{ backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}`, p: 2, flexShrink: 0, borderRadius: 0 }}>
              <Typography variant="h6" fontWeight="bold">Rutas Detalladas</Typography>
            </DialogTitle>
            {/* BARRA DE FILTROS FIJA (fuera del scroller) */}
            <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, px: 2, py: 1.5, backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}` }}>
              <TextField label="Buscar Vehículo o Conductor..." variant="outlined" size="small" fullWidth value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Estado</InputLabel>
                <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Estado">
                  <MenuItem value="">Todos</MenuItem>
                  {uniqueStatuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <DialogContent sx={{ p: 2, backgroundColor: theme.palette.background.default }} onScroll={handleScroll}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                {displayList.map((route, index) => (
                  <Card key={route.id} elevation={2} onClick={() => handleRowClick(route)} sx={{ width: '100%', cursor: 'pointer', borderRadius: 0 }}>
                    <CardContent sx={{ p: 1.5 }}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="caption" color="textSecondary" fontWeight="bold">#{index + 1}</Typography>
                        <Typography variant="caption" sx={{ px: 1, py: 0.5, backgroundColor: theme.palette.action.selected, fontWeight: 'bold' }}>{route.status}</Typography>
                      </Box>
                      <Typography variant="subtitle1" fontWeight="bold" color="primary">{route.vehicle_plate}</Typography>
                      <Typography variant="body2" color="textSecondary" gutterBottom>{route.driver_name}</Typography>
                      <Divider sx={{ my: 1 }} />
                      <Box display="flex" justifyContent="space-between">
                        <Box><Typography variant="caption" display="block">Visitas</Typography><Typography variant="body2" fontWeight="bold">{route.total_visits}</Typography></Box>
                        <Box textAlign="center"><Typography variant="caption" display="block">Distancia</Typography><Typography variant="body2" fontWeight="bold">{route.total_distance_km} km</Typography></Box>
                        <Box textAlign="right"><Typography variant="caption" display="block">Inicio</Typography><Typography variant="body2" fontWeight="bold">{route.real_start_time_formatted}</Typography></Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            </DialogContent>
            <DialogActions sx={{ backgroundColor: theme.palette.background.paper, borderTop: `1px solid ${theme.palette.divider}`, p: 2, flexShrink: 0, borderRadius: 0 }}>
              <Button onClick={() => setOpenDataDialog(false)} color="primary" variant="contained" fullWidth sx={{ borderRadius: 0 }}>Cerrar</Button>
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
      <Paper elevation={3} sx={{ padding: theme.spacing(1), backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, borderRadius: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{label}</Typography>
        {payload.map((entry, index) => (
          <Typography key={index} variant="caption" display="block" sx={{ color: entry.color }}>
            {`${entry.name}: ${entry.value || "N/A"}`}
          </Typography>
        ))}
      </Paper>
    );
  }
  return null;
};

export default DailyRouteReport;
