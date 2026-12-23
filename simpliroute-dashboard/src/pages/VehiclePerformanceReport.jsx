import React, { useState, useMemo, useEffect, forwardRef, useCallback, useDeferredValue, memo } from 'react';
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
import { useFleet } from '../context/FleetContext';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList, PieChart, Pie, Cell } from 'recharts';
import { useTheme } from '@mui/material/styles';
import DetailsModal from '../components/DetailsModal';
import { FaDatabase } from 'react-icons/fa';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// --- GRÁFICAS AISLADAS (memo: no se re-renderizan al tipear/filtrar) ---
const CapacidadCharts = memo(({ pieData, details, isMobile }) => {
  const theme = useTheme();
  return (
    <Box sx={{ flexShrink: 0, display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2, minHeight: isMobile ? 'auto' : '45%' }}>
      <Paper elevation={3} sx={{ flex: isMobile ? '0 0 40vh' : '0 1 30%', p: 1, backgroundColor: theme.palette.background.paper, backgroundImage: 'none', borderRadius: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={isMobile ? "70%" : "80%"} label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
              {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '0.75rem' }} />
          </PieChart>
        </ResponsiveContainer>
      </Paper>
      <Paper elevation={3} sx={{ flex: isMobile ? '0 0 50vh' : '0 1 70%', p: 1, backgroundColor: theme.palette.background.paper, backgroundImage: 'none', borderRadius: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={details} margin={{ top: 50, right: 10, left: -20, bottom: isMobile ? 60 : 75 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} style={{ fontSize: '0.75rem' }} />
            <YAxis style={{ fontSize: '0.75rem' }} />
            <Tooltip content={<CustomTooltip />} />
            <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem' }} />
            <Bar dataKey="Capacidad" fill={theme.palette.primary.main} isAnimationActive={false}>
              <LabelList dataKey="Capacidad" position="top" angle={-90} offset={15} style={{ fill: theme.palette.text.primary, fontSize: '0.8rem', fontWeight: 'bold' }} />
            </Bar>
            <Bar dataKey="CF" fill="#28a745" isAnimationActive={false}>
              <LabelList dataKey="CF" position="top" angle={-90} offset={15} style={{ fill: theme.palette.text.primary, fontSize: '0.8rem', fontWeight: 'bold' }} />
            </Bar>
            <Bar dataKey="PESO" fill="#ffc107" isAnimationActive={false}>
              <LabelList dataKey="PESO" position="top" angle={-90} offset={15} style={{ fill: theme.palette.text.primary, fontSize: '0.8rem', fontWeight: 'bold' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
});

// --- SKELETON DE CARGA: CAPACIDAD POR CAMIÓN ---
const VehiclePerformanceReportSkeleton = ({ isMobile, theme }) => {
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

  const pieSkeleton = (
    <Paper
      elevation={3}
      sx={{
        flex: isMobile ? '0 0 40vh' : '0 1 30%',
        minHeight: isMobile ? '40vh' : 0,
        p: 1,
        backgroundColor: theme.palette.background.paper,
        backgroundImage: 'none',
        borderRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, py: 1 }}>
        <Skeleton variant="text" width={65} height={18} sx={skeletonSx} />
        <Skeleton variant="text" width={65} height={18} sx={skeletonSx} />
      </Box>

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 0
        }}
      >
        <Skeleton
          variant="circular"
          width={isMobile ? 190 : 155}
          height={isMobile ? 190 : 155}
          sx={skeletonSx}
        />
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, pb: 1 }}>
        <Skeleton variant="text" width={55} height={18} sx={skeletonSx} />
        <Skeleton variant="text" width={55} height={18} sx={skeletonSx} />
      </Box>
    </Paper>
  );

  const barSkeleton = (
    <Paper
      elevation={3}
      sx={{
        flex: isMobile ? '0 0 50vh' : '0 1 70%',
        minHeight: isMobile ? '50vh' : 0,
        p: 1,
        backgroundColor: theme.palette.background.paper,
        backgroundImage: 'none',
        borderRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {/* Leyenda */}
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, py: 1 }}>
        {[1, 2, 3].map(item => (
          <Skeleton
            key={item}
            variant="text"
            width={75}
            height={18}
            sx={skeletonSx}
          />
        ))}
      </Box>

      {/* Área del gráfico */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'stretch',
          minHeight: 0,
          px: 1,
          pt: 2
        }}
      >
        {/* Eje vertical */}
        <Box
          sx={{
            width: 28,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            pb: 2
          }}
        >
          {[1, 2, 3, 4, 5].map(item => (
            <Skeleton
              key={item}
              variant="text"
              width={23}
              height={14}
              sx={skeletonSx}
            />
          ))}
        </Box>

        {/* Barras */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-around',
            gap: 1,
            borderBottom: `1px solid ${theme.palette.divider}`,
            borderLeft: `1px solid ${theme.palette.divider}`,
            backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 24%, ${theme.palette.divider} 25%)`,
            px: 1,
            pb: 0
          }}
        >
          {[
            [45, 65, 35],
            [70, 45, 55],
            [55, 80, 40],
            [85, 60, 70],
            [35, 50, 25],
            [65, 75, 45]
          ].map((heights, index) => (
            <Box
              key={index}
              sx={{
                flex: 1,
                height: '100%',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                gap: '2px',
                maxWidth: 45
              }}
            >
              {heights.map((height, barIndex) => (
                <Skeleton
                  key={barIndex}
                  variant="rectangular"
                  sx={{
                    ...skeletonSx,
                    width: '30%',
                    height: `${height}%`,
                    borderRadius: 0
                  }}
                />
              ))}
            </Box>
          ))}
        </Box>
      </Box>

      {/* Etiquetas de vehículos */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-around',
          gap: 1,
          pl: 4,
          pt: 1
        }}
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton
            key={index}
            variant="text"
            width={isMobile ? 28 : 45}
            height={18}
            sx={skeletonSx}
          />
        ))}
      </Box>
    </Paper>
  );

  return (
    <Box
      sx={{
        p: isMobile ? 1 : 2,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        overflow: 'hidden'
      }}
    >
      {/* GRÁFICOS */}
      <Box
        sx={{
          flexShrink: 0,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 2,
          minHeight: isMobile ? 'auto' : '45%'
        }}
      >
        {pieSkeleton}
        {barSkeleton}
      </Box>

      {/* FILTRO Y TABLA: SOLO ESCRITORIO */}
      {!isMobile && (
        <>
          <Box sx={{ flexShrink: 0 }}>
            <Skeleton
              variant="rounded"
              height={40}
              sx={{ ...skeletonSx, borderRadius: 0 }}
            />
          </Box>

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
                borderRadius: 0,
                p: 1
              }}
            >
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {Array.from({ length: 4 }).map((_, index) => (
                      <TableCell key={index}>
                        <Skeleton
                          variant="text"
                          width="65%"
                          height={25}
                          sx={skeletonSx}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {Array.from({ length: 8 }).map((_, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {Array.from({ length: 4 }).map((_, cellIndex) => (
                        <TableCell key={cellIndex}>
                          <Skeleton
                            variant="text"
                            width={`${65 + ((rowIndex + cellIndex) % 3) * 10}%`}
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
        </>
      )}
    </Box>
  );
};

function VehiclePerformanceReport() {
  const { vehicles, loading: fleetLoading, selectedDate, activeApi } = useFleet();
  const [visits, setVisits] = useState([]);
  const [visitsLoading, setVisitsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDataDialog, setOpenDataDialog] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Búsqueda y Carga Infinita (Patrón 'Entregas')
  const [searchTerm, setSearchTerm] = useState('');
  const [visibleCount, setVisibleCount] = useState(30);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const deferredSearchTerm = useDeferredValue(searchTerm);

  useEffect(() => {
    const fetchVisitsData = async () => {
      setVisitsLoading(true);
      try {
        const response = await api.get('/v1/routes/visits/', { params: { planned_date: selectedDate } });
        setVisits(response.data.results || response.data || []);
      } catch (err) {
        setError('Error API');
        setVisits([]);
      } finally {
        setVisitsLoading(false);
      }
    };
    fetchVisitsData();
  }, [selectedDate, activeApi]);

  // DATA PROCESADA (Estable para gráficas)
  const reportData = useMemo(() => {
    if (fleetLoading || visitsLoading) return null;

    const load3ByVehicle = visits.reduce((acc, visit) => {
      if (visit.vehicle && visit.load_3) acc[visit.vehicle] = (acc[visit.vehicle] || 0) + visit.load_3;
      return acc;
    }, {});

    const loadByVehicle = visits.reduce((acc, visit) => {
      if (visit.vehicle && visit.load) acc[visit.vehicle] = (acc[visit.vehicle] || 0) + (visit.load);
      return acc;
    }, {});

    const performance = vehicles.map(vehicle => ({
      ...vehicle,
      name: vehicle.name || 'N/A',
      Capacidad: Math.round(vehicle.capacity || 0),
      CF: Math.round(load3ByVehicle[vehicle.id] || 0),
      PESO: Math.round(loadByVehicle[vehicle.id] || 0),
      vid: vehicle.id
    }));

    const totalPESO = performance.filter(v => v.PESO > 0).reduce((sum, v) => sum + v.PESO, 0);
    const totalCap = performance.filter(v => v.PESO > 0).reduce((sum, v) => sum + v.Capacidad, 0);
    const used = totalCap > 0 ? parseFloat(((totalPESO / totalCap) * 100).toFixed(2)) : 0;

    const pieData = [
      { name: 'Usada', value: used, color: '#ffc107' },
      { name: 'Libre', value: parseFloat((100 - used).toFixed(2)), color: '#36A2EB' },
    ];

    return { details: performance, pieData };
  }, [vehicles, visits, fleetLoading, visitsLoading]);

  // FILTRADO (Solo para tabla/cards)
  const filtered = useMemo(() => {
    if (!reportData) return [];
    const t = deferredSearchTerm.toLowerCase();
    return reportData.details.filter(v => v.name.toLowerCase().includes(t));
  }, [reportData, deferredSearchTerm]);

  // SCROLL LOGIC
  const displayList = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 150) setVisibleCount(p => p + 30);
  };
  useEffect(() => setVisibleCount(30), [searchTerm]);

  const handleRowClick = useCallback((d) => {
    setSelectedRecord(reportData.details.find(v => v.vid === d.vid));
    setOpenModal(true);
  }, [reportData]);

  const handleCloseModal = () => { setOpenModal(false); setSelectedRecord(null); };

  if (fleetLoading || visitsLoading) {
    return (
      <VehiclePerformanceReportSkeleton
        isMobile={isMobile}
        theme={theme}
      />
    );
  }
  
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!reportData) return <Typography p={2}>No hay datos.</Typography>;

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      
      {/* GRÁFICOS (Estaticos usando reportData) */}
      <CapacidadCharts pieData={reportData.pieData} details={reportData.details} isMobile={isMobile} />

      {/* FILTRO (solo desktop; en móvil va dentro del modal) */}
      {!isMobile && (
        <Box sx={{ flexShrink: 0 }}>
          <TextField 
            label="Buscar placa..." 
            variant="outlined" 
            size="small" 
            fullWidth 
            value={searchTerm}
            sx={{ backgroundColor: theme.palette.background.paper }}
            onChange={e => setSearchTerm(e.target.value)} />
        </Box>
      )}

      {/* TABLA DESKTOP */}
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
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Placa</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Capacidad</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>CF</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>PESO</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {displayList.map((v) => (
                  <TableRow key={v.id} onClick={() => handleRowClick(v)} sx={{ cursor: 'pointer', '&:hover': { backgroundColor: theme.palette.action.hover } }}>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{v.name}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{v.Capacidad}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{v.CF}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{v.PESO}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* MÓVIL (FAB + DIALOG SCROLL) */}
      {isMobile && (
        <>
          <Fab color="primary" sx={{ position: 'fixed', bottom: 72, right: 16, zIndex: 1000 }} onClick={() => setOpenDataDialog(true)}><FaDatabase /></Fab>
          <Dialog fullScreen open={openDataDialog} onClose={() => setOpenDataDialog(false)} TransitionComponent={Transition} PaperProps={{ sx: { backgroundColor: theme.palette.background.default } }}>
            <DialogTitle sx={{ backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}`, p: 2, flexShrink: 0, borderRadius: 0 }}>
              <Typography variant="h6" fontWeight="bold">Rendimiento Detallado</Typography>
            </DialogTitle>
            {/* BARRA DE FILTRO FIJA (fuera del scroller) */}
            <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, px: 2, py: 1.5, backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}` }}>
              <TextField label="Buscar placa..." variant="outlined" size="small" fullWidth value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </Box>
            <DialogContent sx={{ p: 2, backgroundColor: theme.palette.background.default }} onScroll={handleScroll}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                {displayList.map((v) => (
                  <Card key={v.id} elevation={2} onClick={() => handleRowClick(v)} sx={{ width: '100%', cursor: 'pointer', borderRadius: 0 }}>
                    <CardContent sx={{ p: 1.5 }}>
                      <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>{v.name}</Typography>
                      <Divider sx={{ my: 1 }} />
                      <Box display="flex" justifyContent="space-between">
                        <Box><Typography variant="caption" color="textSecondary" display="block">Capacidad</Typography><Typography variant="body2" fontWeight="bold">{v.Capacidad}</Typography></Box>
                        <Box textAlign="center"><Typography variant="caption" color="textSecondary" display="block">CF</Typography><Typography variant="body2" fontWeight="bold" sx={{ color: '#28a745' }}>{v.CF}</Typography></Box>
                        <Box textAlign="right"><Typography variant="caption" color="textSecondary" display="block">PESO</Typography><Typography variant="body2" fontWeight="bold" sx={{ color: '#ffc107' }}>{v.PESO}</Typography></Box>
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
      <Paper elevation={3} sx={{ p: 1, backgroundColor: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, borderRadius: 0 }}>
        <Typography variant="body2" fontWeight="bold">{label}</Typography>
        {payload.map((entry, index) => (
          <Typography key={index} variant="caption" display="block" sx={{ color: entry.color }}>
            {`${entry.name}: ${entry.value}`}
          </Typography>
        ))}
      </Paper>
    );
  }
  return null;
};

export default VehiclePerformanceReport;
