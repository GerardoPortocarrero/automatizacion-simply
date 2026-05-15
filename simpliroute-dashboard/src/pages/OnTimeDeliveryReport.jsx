import React, { useEffect, useState, useMemo, forwardRef } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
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
  Grid,
  useMediaQuery,
  IconButton,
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

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const geoCache = new Map();

function OnTimeDeliveryReport() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visits, setVisits] = useState([]);
  const [geocodedData, setGeocodedData] = useState({});
  const [openModal, setOpenModal] = useState(false);
  const [openDataDialog, setOpenDataDialog] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const STATUS_COLORS = {
    'Satisfactorio': theme.palette.success.main,
    'Pendiente': theme.palette.warning.main,
    'Fallida': theme.palette.error.main,
  };

  const { driverMap, vehicleMap, loading: fleetLoading, selectedDate, activeApi } = useFleet();

  useEffect(() => {
    const fetchVisitsData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/v1/routes/visits/', {
          params: { planned_date: selectedDate }
        });
        const results = response.data.results || response.data || [];
        setVisits(results);
        processGeocoding(results);
      } catch (err) {
        console.error("Error fetching visits data:", err);
        setError("Failed to load visit data.");
        setVisits([]);
      } finally {
        setLoading(false);
      }
    };
    fetchVisitsData();
  }, [selectedDate, activeApi]);

  const processGeocoding = async (visitList) => {
    const needed = visitList.filter(v => 
      v.latitude && v.longitude && !geoCache.has(`${v.latitude},${v.longitude}`)
    );

    for (let i = 0; i < needed.length; i++) {
        const v = needed[i];
        const key = `${v.latitude},${v.longitude}`;
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
                params: {
                    lat: v.latitude,
                    lon: v.longitude,
                    format: 'json',
                    'accept-language': 'es'
                },
                headers: { 'User-Agent': 'SimpliRouteDashboard/1.0' }
            });
            const addr = response.data.address || {};
            const locality = addr.city || addr.town || addr.village || 'N/A';
            
            const result = { locality };
            geoCache.set(key, result);
            setGeocodedData(prev => ({ ...prev, [key]: result }));
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (err) {
            console.warn("Geocoding error for", key, err);
            // Marcar como N/A para evitar reintento constante
            const result = { locality: 'N/A' };
            geoCache.set(key, result);
            setGeocodedData(prev => ({ ...prev, [key]: result }));
        }
    }
  };

  const reportData = useMemo(() => {
    if (fleetLoading) return null;

    let satisfactoryCount = 0;
    let pendingCount = 0;
    let failedCount = 0;

    const processedDetails = visits.map(visit => {
      let visitStatus = 'Fallida';
      if (visit.status === 'completed' && visit.checkout_time) visitStatus = 'Satisfactorio';
      else if (visit.status === 'pending') visitStatus = 'Pendiente';

      if (visitStatus === 'Satisfactorio') satisfactoryCount++;
      else if (visitStatus === 'Pendiente') pendingCount++;
      else failedCount++;

      const driverName = driverMap.get(visit.driver) || `ID: ${visit.driver}`;
      let chartDriverName = driverName;
      if (!driverName.startsWith('ID:')) {
        const words = driverName.split('-').pop().trim().split(' ').filter(Boolean);
        if (words.length >= 2) chartDriverName = `${words[0]} ${words[1][0]}.`;
      }
      
      const geoKey = `${visit.latitude},${visit.longitude}`;
      const geoInfo = geocodedData[geoKey] || geoCache.get(geoKey) || { locality: 'Cargando...' };

      return {
        id: visit.id,
        title: visit.title || `Visita ${visit.id}`,
        address: visit.address || 'N/A',
        locality: geoInfo.locality,
        driverName: driverName,
        chartDriverName: chartDriverName,
        vehiclePlate: vehicleMap.get(visit.vehicle) || `ID: ${visit.vehicle}`,
        load: visit.load_3 || 0, // CARGA EXACTA SIN REDONDEO NI ETIQUETAS
        googleMapsUrl: (visit.latitude && visit.longitude) 
          ? `https://www.google.com/maps/search/?api=1&query=${visit.latitude},${visit.longitude}`
          : null,
        status: visitStatus,
        checkout_time: visit.checkout_time ? new Date(visit.checkout_time).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : 'N/A',
        originalVisitId: visit.id,
      };
    });

    const performanceByDriver = processedDetails.reduce((acc, detail) => {
      const driver = detail.chartDriverName;
      if (!driver.startsWith('ID:')) { 
          if (!acc[driver]) acc[driver] = { driver, 'Satisfactorio': 0, 'Pendiente': 0, 'Fallida': 0 };
          acc[driver][detail.status]++;
      }
      return acc;
    }, {});

    return {
      totalVisits: visits.length,
      satisfactoryVisits: satisfactoryCount,
      pendingVisits: pendingCount,
      failedVisits: failedCount,
      details: processedDetails,
      driverPerformance: Object.values(performanceByDriver),
    };
  }, [visits, driverMap, vehicleMap, fleetLoading, geocodedData]);

  const filteredDetails = useMemo(() => {
    if (!reportData) return [];
    return reportData.details.filter(detail => {
      const searchTermLower = searchTerm.toLowerCase();
      const match = detail.title.toLowerCase().includes(searchTermLower) || 
                    detail.address.toLowerCase().includes(searchTermLower) || 
                    detail.driverName.toLowerCase().includes(searchTermLower) || 
                    detail.vehiclePlate.toLowerCase().includes(searchTermLower);
      const statusMatch = statusFilter === '' || detail.status === statusFilter;
      return match && statusMatch;
    });
  }, [reportData, searchTerm, statusFilter]);

  const handleRowClick = (detail) => {
    const originalVisit = visits.find(visit => visit.id === detail.originalVisitId);
    setSelectedRecord(originalVisit);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRecord(null);
  };

  const handleDownloadCsv = () => {
    if (!filteredDetails.length) return;
    const headers = ['Cliente', 'Ciudad', 'Direccion', 'Conductor', 'Vehiculo', 'Estado', 'Checkout'];
    const csvRows = [headers.join(',')];
    filteredDetails.forEach(d => {
      csvRows.push([d.title, d.locality, d.address, d.driverName, d.vehiclePlate, d.status, d.checkout_time].map(v => `"${v}"`).join(','));
    });
    const blob = new Blob([`\uFEFF${csvRows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `entregas_${selectedDate}.csv`;
    link.click();
  };

  if (loading || fleetLoading) {
    return <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: '100%' }}><CircularProgress /></Box>;
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!reportData || reportData.details.length === 0) return <Typography p={2}>No se encontraron visitas.</Typography>;

  const pieChartData = [
    { name: 'Satisfactorio', value: reportData.satisfactoryVisits },
    { name: 'Pendiente', value: reportData.pendingVisits },
    { name: 'Fallida', value: reportData.failedVisits },
  ];

  // Componente de filtros extraído fuera del renderizado principal condicional para evitar pérdida de foco
  const RenderFilters = ({ hideDownload = false }) => (
    <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 1 }}>
      <TextField 
        label="Buscar cliente..." 
        variant="outlined" 
        size="small" 
        fullWidth 
        value={searchTerm} 
        onChange={e => setSearchTerm(e.target.value)} 
      />
      <Box display="flex" gap={1}>
        <FormControl size="small" sx={{ minWidth: 120, flexGrow: 1 }}>
            <InputLabel>Estado</InputLabel>
            <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} label="Estado">
                <MenuItem value="">Todos</MenuItem>
                {Object.keys(STATUS_COLORS).map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
        </FormControl>
        {!hideDownload && <Button variant="contained" onClick={handleDownloadCsv}><FaFileCsv /></Button>}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Summary Stats */}
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
        gap: 1.5,
        flexShrink: 0 
      }}>
        {[
          { label: 'Total Visitas', value: reportData.totalVisits, color: theme.palette.primary.main },
          { label: 'Satisfactorio', value: reportData.satisfactoryVisits, color: theme.palette.success.main },
          { label: 'Pendiente', value: reportData.pendingVisits, color: theme.palette.warning.main },
          { label: 'Fallida', value: reportData.failedVisits, color: theme.palette.error.main }
        ].map((item) => (
          <Paper key={item.label} elevation={0} sx={{ 
            px: 2, py: 0.5, 
            border: `1px solid ${theme.palette.divider}`, 
            borderRadius: 0, 
            borderLeft: `4px solid ${item.color}`, 
            backgroundColor: theme.palette.background.paper,
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between'
          }}>
            <Typography variant="caption" sx={{ fontWeight: 800, color: theme.palette.text.secondary, textTransform: 'uppercase', fontSize: '0.65rem' }}>{item.label}</Typography>
            <Typography variant="h6" sx={{ fontWeight: 900, color: item.color }}>{item.value}</Typography>
          </Paper>
        ))}
      </Box>
      
      {/* Charts Section */}
      <Box display="flex" flexDirection={isMobile ? 'column' : 'row'} gap={2} sx={{ flexShrink: 0, minHeight: isMobile ? 'auto' : '40%' }}>
        <Paper elevation={3} sx={{ flex: isMobile ? '0 0 40vh' : '0 1 30%', p: 1, backgroundColor: 'transparent', backgroundImage: 'none', borderRadius: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={isMobile ? "70%" : "80%"} label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
                {pieChartData.map((entry) => <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '0.75rem' }} />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
        <Paper elevation={3} sx={{ flex: isMobile ? '0 0 50vh' : '0 1 70%', p: 1, backgroundColor: 'transparent', backgroundImage: 'none', borderRadius: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportData.driverPerformance} layout="vertical" margin={{ left: isMobile ? 20 : 50, right: 35 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" hide={isMobile} />
              <YAxis type="category" dataKey="driver" width={isMobile ? 80 : 150} style={{ fontSize: '0.75rem' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem' }} />
              <Bar dataKey="Satisfactorio" stackId="a" fill={STATUS_COLORS['Satisfactorio']}>
                <LabelList dataKey="Satisfactorio" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#000', fontSize: '1rem', fontWeight: '900' }} />
              </Bar>
              <Bar dataKey="Pendiente" stackId="a" fill={STATUS_COLORS['Pendiente']}>
                <LabelList dataKey="Pendiente" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#000', fontSize: '1rem', fontWeight: '900' }} />
              </Bar>
              <Bar dataKey="Fallida" stackId="a" fill={STATUS_COLORS['Fallida']}>
                <LabelList dataKey="Fallida" position="inside" formatter={(val) => val > 0 ? val : ''} style={{ fill: '#fff', fontSize: '1rem', fontWeight: '900' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      </Box>

      {!isMobile && (
        <>
          <RenderFilters />
          <Box sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <TableContainer component={Paper} elevation={3} sx={{ flexGrow: 1, overflow: 'auto', backgroundColor: 'transparent', backgroundImage: 'none', borderRadius: 0 }}>
              <Table stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>N°</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Cliente</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Dirección</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Conductor</TableCell>
                    <TableCell sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Vehículo</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Carga</TableCell>
                    <TableCell align="center" sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Ubicación</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Estado</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.9rem', fontWeight: 'bold' }}>Checkout</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredDetails.map((detail, index) => (
                    <TableRow key={detail.id} onClick={() => handleRowClick(detail)} sx={{ cursor: 'pointer', '&:hover': { backgroundColor: theme.palette.action.hover } }}>
                      <TableCell sx={{ fontSize: '0.85rem' }}>{index + 1}</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{detail.title}</TableCell>
                      <TableCell sx={{ fontSize: '0.85rem' }}>{detail.address}</TableCell>
                      <TableCell sx={{ fontSize: '0.85rem' }}>{detail.driverName}</TableCell>
                      <TableCell sx={{ fontSize: '0.85rem' }}>{detail.vehiclePlate}</TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.85rem' }}>{detail.load}</TableCell>
                      <TableCell align="center">
                        {detail.googleMapsUrl && (
                          <Button 
                            variant="contained" 
                            size="small" 
                            color="primary"
                            startIcon={<FaMapMarkerAlt />}
                            component="a" 
                            href={detail.googleMapsUrl} 
                            target="_blank" 
                            onClick={(e) => e.stopPropagation()}
                            sx={{ minWidth: '130px', py: 0.5, borderRadius: 0, fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase' }}
                          >
                            {detail.locality}
                          </Button>
                        )}
                      </TableCell>
                      <TableCell align="right" sx={{ color: STATUS_COLORS[detail.status], fontWeight: 'bold', fontSize: '0.85rem' }}>{detail.status}</TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.85rem' }}>{detail.checkout_time}</TableCell>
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
          <Fab color="primary" sx={{ position: 'fixed', bottom: 72, right: 16, zIndex: 1000 }} onClick={() => setOpenDataDialog(true)}>
            <FaDatabase />
          </Fab>
          <Dialog fullScreen open={openDataDialog} onClose={() => setOpenDataDialog(false)} TransitionComponent={Transition} PaperProps={{ sx: { backgroundColor: theme.palette.background.default } }}>
            <DialogTitle sx={{ backgroundColor: theme.palette.background.paper, borderBottom: `1px solid ${theme.palette.divider}`, p: 2, flexShrink: 0, borderRadius: 0 }}>
              <Typography variant="h6" fontWeight="bold">Entregas Detalladas</Typography>
              <Box sx={{ mt: 2 }}><RenderFilters hideDownload /></Box>
            </DialogTitle>
            <DialogContent sx={{ p: 2, backgroundColor: theme.palette.background.default }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%', pt: 1 }}>
                {filteredDetails.map((detail, index) => (
                  <Card key={detail.id} elevation={2} onClick={() => handleRowClick(detail)} sx={{ width: '100%', cursor: 'pointer', borderRadius: 0 }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box display="flex" justifyContent="space-between" mb={0.5} alignItems="center">
                        <Typography variant="caption" color="textSecondary" fontWeight="bold">#{index + 1}</Typography>
                        <Typography variant="caption" sx={{ color: STATUS_COLORS[detail.status], fontWeight: 'bold', textTransform: 'uppercase' }}>{detail.status}</Typography>
                      </Box>
                      <Typography variant="subtitle2" fontWeight="bold">{detail.title}</Typography>
                      <Divider sx={{ my: 1.5 }} />
                      <Grid container spacing={1}>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="textSecondary" display="block">Conductor</Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{detail.driverName}</Typography>
                        </Grid>
                        <Grid item xs={6}>
                          <Typography variant="caption" color="textSecondary" display="block">Vehículo / Carga</Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{detail.vehiclePlate} • {detail.load}</Typography>
                        </Grid>
                        <Grid item xs={12} sx={{ mt: 0.5 }}>
                          <Typography variant="caption" color="textSecondary" display="block">Dirección</Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>{detail.address}</Typography>
                        </Grid>
                        <Grid item xs={6} sx={{ mt: 1 }}>
                          <Typography variant="caption" color="textSecondary" display="block">Checkout</Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{detail.checkout_time}</Typography>
                        </Grid>
                        <Grid item xs={12} sx={{ mt: 1.5 }}>
                          {detail.googleMapsUrl && (
                            <Button fullWidth variant="contained" color="primary" startIcon={<FaMapMarkerAlt />} component="a" href={detail.googleMapsUrl} target="_blank" onClick={(e) => e.stopPropagation()} sx={{ borderRadius: 0, py: 1, fontWeight: 'bold' }}>
                              Ver en {detail.locality}
                            </Button>
                          )}
                        </Grid>
                      </Grid>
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
          <Typography key={index} variant="caption" display="block" sx={{ color: entry.color }}>{`${entry.name}: ${entry.value}`}</Typography>
        ))}
      </Paper>
    );
  }
  return null;
};

export default OnTimeDeliveryReport;
