import React, { useEffect, useState, useMemo, forwardRef, memo, useCallback, useDeferredValue } from "react";
import { resolveVisitStatus, STATUS_MAP } from '../utils/statusHelper';
import {
  Alert,
  Box,
  Button,
  Skeleton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  useMediaQuery,
  Divider,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide
} from "@mui/material";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LabelList,
} from "recharts";
import { FaFileCsv, FaMapMarkerAlt, FaDatabase } from "react-icons/fa";
import api from "../services/api";
import { useFleet } from "../context/FleetContext";
import DetailsModal from '../components/DetailsModal';
import { useTheme } from '@mui/material/styles';
import axios from 'axios';

const PROGRAMMED_COLOR = '#3b82f6';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// Cache global persistente para evitar re-consultas al filtrar la tabla
const geoStore = new Map();

// --- 1. CELDA DE UBICACIÓN AISLADA (FUERA PARA ESTABILIDAD TOTAL) ---
const LocationCell = memo(({ lat, lon, url }) => {
  const cacheKey = `${lat},${lon}`;
  const [locality, setLocality] = useState(geoStore.get(cacheKey) || "...");

  useEffect(() => {
    if (locality !== "..." || !lat || !lon) return;
    
    let isMounted = true;
    const fetchAddr = async () => {
      try {
        await new Promise(r => setTimeout(r, 500 + Math.random() * 2000));
        
        const res = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
          params: { lat, lon, format: 'json', 'accept-language': 'es' }
        });
        const name = res.data.address?.city || res.data.address?.town || res.data.address?.village || 'N/A';
        
        geoStore.set(cacheKey, name);
        if (isMounted) setLocality(name);
      } catch (e) {
        if (isMounted) setLocality('N/A');
      }
    };
    
    fetchAddr();
    return () => { isMounted = false; };
  }, [lat, lon, locality, cacheKey]);

  return (
    <Button 
      variant="contained" size="small" color="primary" startIcon={<FaMapMarkerAlt />}
      component="a" href={url} target="_blank" onClick={e => e.stopPropagation()}
      sx={{ minWidth: '130px', py: 0.5, borderRadius: 0, fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}
    >
      {locality}
    </Button>
  );
});

// --- 2. GRÁFICAS AISLADAS (memo: no se re-renderizan al tipear/filtrar) ---

const EntregasCharts = memo(({ pieData, driverPerformance, statusColors, isMobile }) => {
  const theme = useTheme();

  return (
    <Box display="flex" flexDirection={isMobile ? 'column' : 'row'} gap={2} sx={{ flexShrink: 0, minHeight: isMobile ? 'auto' : '40%' }}>
      <Paper elevation={3} sx={{ flex: isMobile ? '0 0 40vh' : '0 1 30%', p: 1, backgroundColor: theme.palette.background.paper, backgroundImage: 'none', borderRadius: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={isMobile ? "70%" : "80%"} label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
              {pieData.map((e) => <Cell key={e.name} fill={statusColors[e.name]} />)}
            </Pie>
            <Tooltip />
            <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '0.75rem' }} />
          </PieChart>
        </ResponsiveContainer>
      </Paper>

      <Paper elevation={3} sx={{ flex: isMobile ? '0 0 50vh' : '0 1 70%', p: 1, backgroundColor: theme.palette.background.paper, backgroundImage: 'none', borderRadius: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={driverPerformance} layout="vertical" margin={{ left: isMobile ? 20 : 50, right: 35 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" hide={isMobile} />
            <YAxis type="category" dataKey="driver" width={isMobile ? 80 : 150} style={{ fontSize: '0.75rem' }} />
            <Tooltip />
            <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem' }} />

            <Bar dataKey="Completado" stackId="a" fill={statusColors['Completado']} isAnimationActive={false}>
              <LabelList dataKey="Completado" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#000', fontSize: '0.8rem', fontWeight: '900' }} />
            </Bar>
            <Bar dataKey="Parcial" stackId="a" fill={statusColors['Parcial']} isAnimationActive={false}>
              <LabelList dataKey="Parcial" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#000', fontSize: '0.8rem', fontWeight: '900' }} />
            </Bar>
            <Bar dataKey="Fallido" stackId="a" fill={statusColors['Fallido']} isAnimationActive={false}>
              <LabelList dataKey="Fallido" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#fff', fontSize: '0.8rem', fontWeight: '900' }} />
            </Bar>
            <Bar dataKey="Pendiente" stackId="a" fill={statusColors['Pendiente']} isAnimationActive={false}>
              <LabelList dataKey="Pendiente" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#000', fontSize: '0.8rem', fontWeight: '900' }} />
            </Bar>
            <Bar dataKey="Cancelado" stackId="a" fill={statusColors['Cancelado']} isAnimationActive={false}>
              <LabelList dataKey="Cancelado" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#fff', fontSize: '0.8rem', fontWeight: '900' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
});

// --- SKELETON DE CARGA: AVANCE POR CLIENTE ---
const OnTimeDeliveryReportSkeleton = ({ isMobile, theme }) => {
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

  const kpiSkeleton = (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        px: 2,
        py: 1,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 0,
        backgroundColor: theme.palette.background.paper,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 48,
        overflow: 'hidden'
      }}
    >
      <Skeleton variant="text" width="48%" height={20} sx={skeletonSx} />
      <Skeleton variant="text" width="18%" height={30} sx={skeletonSx} />
    </Paper>
  );

  const chartSkeleton = (height, width, type) => (
    <Paper
      elevation={3}
      sx={{
        flex: isMobile ? `0 0 ${height}` : width,
        minHeight: isMobile ? height : 0,
        p: 1,
        backgroundColor: theme.palette.background.paper,
        backgroundImage: 'none',
        borderRadius: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {type === 'pie' ? (
        <>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 2,
              py: 1
            }}
          >
            {[1, 2, 3].map(item => (
              <Skeleton
                key={item}
                variant="text"
                width={55}
                height={18}
                sx={skeletonSx}
              />
            ))}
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
              width={isMobile ? 190 : 150}
              height={isMobile ? 190 : 150}
              sx={skeletonSx}
            />
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: 2,
              pb: 1
            }}
          >
            {[1, 2, 3, 4, 5].map(item => (
              <Skeleton
                key={item}
                variant="text"
                width={35}
                height={16}
                sx={skeletonSx}
              />
            ))}
          </Box>
        </>
      ) : (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
            <Skeleton variant="text" width={130} height={20} sx={skeletonSx} />
          </Box>

          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-evenly',
              gap: 1,
              px: 2,
              minHeight: 0
            }}
          >
            {Array.from({ length: isMobile ? 5 : 7 }).map((_, index) => (
              <Box
                key={index}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}
              >
                <Skeleton
                  variant="text"
                  width={isMobile ? 65 : 105}
                  height={20}
                  sx={skeletonSx}
                />

                <Box sx={{ flex: 1, display: 'flex', height: 19, gap: '2px' }}>
                  {[55, 20, 12, 8, 5].map((value, segmentIndex) => (
                    <Skeleton
                      key={segmentIndex}
                      variant="rectangular"
                      sx={{
                        ...skeletonSx,
                        width: `${value}%`,
                        height: '100%'
                      }}
                    />
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </>
      )}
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
      {/* KPI */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: isMobile
            ? 'repeat(2, 1fr)'
            : 'repeat(6, 1fr)',
          gap: 1.5,
          flexShrink: 0
        }}
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <React.Fragment key={index}>
            {kpiSkeleton}
          </React.Fragment>
        ))}
      </Box>

      {/* GRÁFICOS */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          gap: 2,
          flexShrink: 0,
          minHeight: isMobile ? 'auto' : '40%'
        }}
      >
        {chartSkeleton('40vh', '0 1 30%', 'pie')}
        {chartSkeleton('50vh', '0 1 70%', 'bar')}
      </Box>

      {/* FILTROS Y TABLA: SOLO ESCRITORIO */}
      {!isMobile && (
        <>
          <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
            <Skeleton
              variant="rounded"
              height={40}
              sx={{ ...skeletonSx, flex: 1, borderRadius: 0 }}
            />
            <Skeleton
              variant="rounded"
              width={120}
              height={40}
              sx={{ ...skeletonSx, borderRadius: 0 }}
            />
            <Skeleton
              variant="rounded"
              width={40}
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
                    {Array.from({ length: 9 }).map((_, index) => (
                      <TableCell key={index}>
                        <Skeleton
                          variant="text"
                          width="75%"
                          height={25}
                          sx={skeletonSx}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>

                <TableBody>
                  {Array.from({ length: 7 }).map((_, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {Array.from({ length: 9 }).map((_, cellIndex) => (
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

function OnTimeDeliveryReport() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visits, setVisits] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [openDataDialog, setOpenDataDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  
  // Búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Carga infinita
  const [visibleCount, setVisibleCount] = useState(30);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { driverMap, vehicleMap, loading: fleetLoading, selectedDate, activeApi } = useFleet();

  const deferredSearchTerm = useDeferredValue(searchTerm);

  const STATUS_COLORS = useMemo(() => ({
    'Completado': STATUS_MAP.completed.color,
    'Parcial': STATUS_MAP.partial.color,
    'Fallido': STATUS_MAP.failed.color,
    'Pendiente': STATUS_MAP.pending.color,
    'Cancelado': STATUS_MAP.canceled.color,
  }), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const res = await api.get('/v1/routes/visits/', { params: { planned_date: selectedDate } });
        setVisits(res.data.results || res.data || []);
      } catch (err) { setError("Error API"); } finally { setLoading(false); }
    };
    loadData();
  }, [selectedDate, activeApi]);

  const reportData = useMemo(() => {
    if (fleetLoading || !visits.length) return null;
    let completedVisits = 0;
    let partialVisits = 0;
    let failedVisits = 0;
    let pendingVisits = 0;
    let canceledVisits = 0;

    const details = visits.map(v => {
      const st = resolveVisitStatus(v);
      const status = st.label;

      if (st.key === 'completed') completedVisits++;
      else if (st.key === 'partial') partialVisits++;
      else if (st.key === 'failed') failedVisits++;
      else if (st.key === 'canceled') canceledVisits++;
      else pendingVisits++;

      const dName = driverMap.get(v.driver) || `ID: ${v.driver}`;
      let cName = dName;
      if (!dName.startsWith('ID:')) {
        const words = dName.split('-').pop().trim().split(' ');
        if (words.length >= 2) cName = `${words[0]} ${words[1][0]}.`;
      }
      return {
        id: v.id, title: v.title || `Visita ${v.id}`, address: v.address || 'N/A', lat: v.latitude, lon: v.longitude,
        driverName: dName, chartDriverName: cName, vehiclePlate: vehicleMap.get(v.vehicle) || v.vehicle,
        load: v.load_3 || 0, status, checkout_time: v.checkout_time ? new Date(v.checkout_time).toLocaleTimeString('es-ES', {hour:'2-digit', minute:'2-digit'}) : 'N/A',
        url: (v.latitude && v.longitude) ? `https://www.google.com/maps/search/?api=1&query=${v.latitude},${v.longitude}` : null,
        vid: v.id
      };
    });

    const performance = details.reduce((acc, d) => {
      const n = d.chartDriverName;
      if (!n.startsWith('ID:')) {
        if (!acc[n]) acc[n] = { driver: n, 'Completado': 0, 'Parcial': 0, 'Fallido': 0, 'Pendiente': 0, 'Cancelado': 0 };
        if (acc[n][d.status] !== undefined) {
          acc[n][d.status]++;
        }
      }
      return acc;
    }, {});

    return { 
      totalVisits: visits.length, 
      completedVisits, 
      partialVisits, 
      failedVisits, 
      pendingVisits, 
      canceledVisits, 
      details, 
      driverPerformance: Object.values(performance) 
    };
  }, [visits, driverMap, vehicleMap, fleetLoading]);

  const filtered = useMemo(() => {
    if (!reportData) return [];
    const t = deferredSearchTerm.toLowerCase();
    return reportData.details.filter(d => (d.title.toLowerCase().includes(t) || d.driverName.toLowerCase().includes(t) || d.vehiclePlate.toLowerCase().includes(t)) && (statusFilter === '' || d.status === statusFilter));
  }, [reportData, deferredSearchTerm, statusFilter]);

  const displayList = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    if (scrollHeight - scrollTop <= clientHeight + 150) setVisibleCount(p => p + 30);
  };
  useEffect(() => setVisibleCount(30), [searchTerm, statusFilter]);

  const pieChartData = useMemo(() => reportData ? [
    { name: 'Completado', value: reportData.completedVisits },
    { name: 'Parcial', value: reportData.partialVisits },
    { name: 'Fallido', value: reportData.failedVisits },
    { name: 'Pendiente', value: reportData.pendingVisits },
    { name: 'Cancelado', value: reportData.canceledVisits }
  ].filter(item => item.value > 0) : [], [reportData]);

  const handleRowClick = useCallback((d) => { setSelectedRecord(visits.find(v => v.id === d.vid)); setOpenModal(true); }, [visits]);
  const handleCloseModal = () => { setOpenModal(false); setSelectedRecord(null); };

  const handleDownloadCsv = () => {
    const headers = ['Cliente', 'Direccion', 'Conductor', 'Vehiculo', 'Estado', 'Checkout'];
    const rows = filtered.map(d => [d.title, d.address, d.driverName, d.vehiclePlate, d.status, d.checkout_time].map(v => `"${v}"`).join(','));
    const blob = new Blob([`\uFEFF${headers.join(',')}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `entregas.csv`;
    link.click();
  };

  if (loading || fleetLoading) {
    return (
      <OnTimeDeliveryReportSkeleton
        isMobile={isMobile}
        theme={theme}
      />
    );
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!reportData) return <Typography p={2}>No hay datos.</Typography>;

  const kpiCards = [
    { label: 'Total Visitas', value: reportData.totalVisits, accentColor: PROGRAMMED_COLOR, textColor: PROGRAMMED_COLOR },
    { label: 'Completado', value: reportData.completedVisits, accentColor: STATUS_COLORS['Completado'], textColor: STATUS_COLORS['Completado'] },
    { label: 'Parcial', value: reportData.partialVisits, accentColor: STATUS_COLORS['Parcial'], textColor: STATUS_COLORS['Parcial'] },
    { label: 'Pendiente', value: reportData.pendingVisits, accentColor: STATUS_COLORS['Pendiente'], textColor: theme.palette.text.primary },
    { label: 'Fallido', value: reportData.failedVisits, accentColor: STATUS_COLORS['Fallido'], textColor: STATUS_COLORS['Fallido'] },
    { label: 'Cancelado', value: reportData.canceledVisits, accentColor: STATUS_COLORS['Cancelado'], textColor: STATUS_COLORS['Cancelado'] }
  ];

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* KPIS */}
      <Box sx={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(6, 1fr)', gap: 1.5, flexShrink: 0 }}>
        {kpiCards.map((item) => (
          <Paper
            key={item.label}
            elevation={0}
            sx={{
              position: 'relative',
              px: 2,
              py: 1,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 0,
              backgroundColor: theme.palette.background.paper,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '3px',
                backgroundColor: item.accentColor
              }
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                color: item.label === 'Pendiente' ? theme.palette.text.secondary : item.accentColor,
                textTransform: 'uppercase',
                fontSize: '0.68rem',
                letterSpacing: 0.8
              }}
            >
              {item.label}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 900, color: item.textColor }}>
              {item.value}
            </Typography>
          </Paper>
        ))}
      </Box>
      
      {/* GRÁFICOS */}
      <EntregasCharts
        pieData={pieChartData}
        driverPerformance={reportData.driverPerformance}
        statusColors={STATUS_COLORS}
        isMobile={isMobile}
      />

      {/* FILTROS (solo desktop; en móvil van dentro del modal) */}
      {!isMobile && (
        <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
          <TextField 
            label="Buscar..." 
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
                  {Object.keys(STATUS_COLORS).map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
          </FormControl>
          <Button variant="contained" onClick={handleDownloadCsv} sx={{ borderRadius: 0 }}><FaFileCsv /></Button>
        </Box>
      )}

      {/* VISTA DESKTOP */}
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
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Cliente</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Dirección</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Conductor</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Vehículo</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Carga</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Ubicación</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Estado</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', fontSize: '0.9rem', backgroundColor: theme.palette.background.paper }}>Checkout</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {displayList.map((d, i) => (
                  <TableRow key={d.id} onClick={() => handleRowClick(d)} sx={{ cursor: 'pointer', '&:hover': { backgroundColor: theme.palette.action.hover } }}>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{i + 1}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{d.title}</TableCell>
                    <TableCell sx={{ fontSize: '0.7rem' }}>{d.address}</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }}>{d.driverName}</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem' }}>{d.vehiclePlate}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{d.load}</TableCell>
                    <TableCell align="center"><LocationCell lat={d.lat} lon={d.lon} url={d.url} /></TableCell>
                    <TableCell align="right" sx={{ color: STATUS_COLORS[d.status], fontWeight: 'bold', fontSize: '0.8rem' }}>{d.status}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{d.checkout_time}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* VISTA MÓVIL (FAB + DIALOG) - PRESERVADA 100% */}
      {isMobile && (
        <>
          <Fab color="primary" sx={{ position: 'fixed', bottom: 72, right: 16, zIndex: 1000 }} onClick={() => setOpenDataDialog(true)}><FaDatabase /></Fab>
          <Dialog fullScreen open={openDataDialog} onClose={() => setOpenDataDialog(false)} TransitionComponent={Transition} PaperProps={{ sx: { backgroundColor: theme.palette.background.default } }}>
            <DialogTitle sx={{ backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}`, p: 2, flexShrink: 0, borderRadius: 0 }}>
              <Typography variant="h6" fontWeight="bold">Entregas Detalladas</Typography>
            </DialogTitle>
            <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, px: 2, py: 1.5, backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}` }}>
              <TextField label="Buscar..." variant="outlined" size="small" fullWidth value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Estado</InputLabel>
                <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Estado">
                  <MenuItem value="">Todos</MenuItem>
                  {Object.keys(STATUS_COLORS).map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                </Select>
              </FormControl>
              <Button variant="contained" onClick={handleDownloadCsv} sx={{ borderRadius: 0 }}><FaFileCsv /></Button>
            </Box>
            <DialogContent sx={{ p: 2, backgroundColor: theme.palette.background.default }} onScroll={handleScroll}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
                {displayList.map((detail, index) => (
                  <Card key={detail.id} elevation={2} onClick={() => handleRowClick(detail)} sx={{ width: '100%', cursor: 'pointer', borderRadius: 0 }}>
                    <CardContent sx={{ p: 1.5 }}>
                      <Box display="flex" justifyContent="space-between" mb={0.5} alignItems="center">
                        <Typography variant="caption" color="textSecondary" fontWeight="bold">#{index + 1}</Typography>
                        <Typography variant="caption" sx={{ color: STATUS_COLORS[detail.status], fontWeight: 'bold' }}>{detail.status}</Typography>
                      </Box>
                      <Typography variant="subtitle2" fontWeight="bold">{detail.title}</Typography>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="body2" fontWeight={600} sx={{ wordBreak: 'break-word' }}>{detail.driverName}</Typography>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1, mt: 1 }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant="caption" display="block">Vehículo</Typography>
                          <Typography variant="body2" fontWeight={600}>{detail.vehiclePlate}</Typography>
                        </Box>
                        <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                          <Typography variant="caption" display="block">Carga</Typography>
                          <Typography variant="body2" fontWeight={600}>{detail.load}</Typography>
                        </Box>
                      </Box>
                      <Box sx={{ mt: 1, width: '100%', '& .MuiButton-root': { width: '100%' } }}>
                        <LocationCell lat={detail.lat} lon={detail.lon} url={detail.url} />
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

export default OnTimeDeliveryReport;