import React, { useState, useMemo, useEffect, forwardRef } from 'react';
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
  IconButton,
  Slide
} from '@mui/material';
import { useFleet } from '../context/FleetContext';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList, PieChart, Pie, Cell } from 'recharts';
import { useTheme } from '@mui/material/styles';
import DetailsModal from '../components/DetailsModal';
import { FaDatabase, FaTimes } from 'react-icons/fa';

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function VehiclePerformanceReport() {
  const { vehicles, loading: fleetLoading, selectedDate, activeApi } = useFleet();
  const [visits, setVisits] = useState([]);
  const [visitsLoading, setVisitsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDataDialog, setOpenDataDialog] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [openModal, setOpenModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchVisitsData = async () => {
      setVisitsLoading(true);
      try {
        const response = await api.get('/v1/routes/visits/', {
          params: { planned_date: selectedDate }
        });
        setVisits(response.data.results || response.data || []);
      } catch (err) {
        setError('Failed to load visit data.');
        setVisits([]);
      } finally {
        setVisitsLoading(false);
      }
    };
    fetchVisitsData();
  }, [selectedDate, activeApi]);

  const handleRowClick = (record) => {
    setSelectedRecord(record);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRecord(null);
  };

  const performanceData = useMemo(() => {
    if (fleetLoading || visitsLoading) return [];

    const load3ByVehicle = visits.reduce((acc, visit) => {
      if (visit.vehicle && visit.load_3) acc[visit.vehicle] = (acc[visit.vehicle] || 0) + visit.load_3;
      return acc;
    }, {});

    const loadByVehicle = visits.reduce((acc, visit) => {
      if (visit.vehicle && visit.load) acc[visit.vehicle] = (acc[visit.vehicle] || 0) + (visit.load);
      return acc;
    }, {});

    return vehicles.map(vehicle => ({
      ...vehicle,
      name: vehicle.name || 'N/A',
      Capacidad: Math.round(vehicle.capacity || 0),
      CF: Math.round(load3ByVehicle[vehicle.id] || 0),
      PESO: Math.round(loadByVehicle[vehicle.id] || 0),
    }));
  }, [vehicles, visits, fleetLoading, visitsLoading]);

  const filteredPerformanceData = useMemo(() => {
    return performanceData.filter(vehicle =>
      vehicle.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [performanceData, searchTerm]);

  const pieChartData = useMemo(() => {
    const vehiclesWithCU = filteredPerformanceData.filter(v => v.PESO > 0);
    const totalCU = vehiclesWithCU.reduce((sum, v) => sum + v.PESO, 0);
    const totalCapacity = vehiclesWithCU.reduce((sum, v) => sum + v.Capacidad, 0);

    if (totalCapacity === 0) return [{ name: 'Sin Datos', value: 100, color: '#cccccc' }];

    const usedPercentage = (totalCU / totalCapacity) * 100;
    return [
        { name: 'Usada', value: parseFloat(usedPercentage.toFixed(2)), color: '#ffc107' },
        { name: 'Libre', value: parseFloat((100 - usedPercentage).toFixed(2)), color: '#36A2EB' },
    ];
  }, [filteredPerformanceData]);


  if (fleetLoading || visitsLoading) {
    return <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: '100%' }}><CircularProgress /></Box>;
  }

  if (error) return <Alert severity="error">{error}</Alert>;

  const DataFilters = () => (
    <Box sx={{ flexShrink: 0 }}>
        <TextField label="Buscar placa..." variant="outlined" size="small" fullWidth value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
    </Box>
  );

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Chart Section - PRESERVED ORIGINAL DESIGN */}
      <Box sx={{ flexShrink: 0, display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2, minHeight: isMobile ? 'auto' : '45%' }}>
        <Paper elevation={3} sx={{ flex: isMobile ? '0 0 40vh' : '0 1 30%', p: 1, backgroundColor: 'transparent', backgroundImage: 'none', borderRadius: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={isMobile ? "70%" : "80%"} label={({ percent }) => `${(percent * 100).toFixed(0)}%`}>
                {pieChartData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '0.75rem' }} />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
        <Paper elevation={3} sx={{ flex: isMobile ? '0 0 50vh' : '0 1 70%', p: 1, backgroundColor: 'transparent', backgroundImage: 'none', borderRadius: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filteredPerformanceData} margin={{ top: 50, right: 10, left: -20, bottom: isMobile ? 60 : 75 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" interval={0} style={{ fontSize: '0.75rem' }} />
              <YAxis style={{ fontSize: '0.75rem' }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: '0.75rem' }} />
              <Bar dataKey="Capacidad" fill={theme.palette.primary.main}>
                <LabelList dataKey="Capacidad" position="top" angle={-90} offset={15} style={{ fill: theme.palette.text.primary, fontSize: '0.8rem', fontWeight: 'bold' }} />
              </Bar>
              <Bar dataKey="CF" fill="#28a745">
                <LabelList dataKey="CF" position="top" angle={-90} offset={15} style={{ fill: theme.palette.text.primary, fontSize: '0.8rem', fontWeight: 'bold' }} />
              </Bar>
              <Bar dataKey="PESO" fill="#ffc107">
                <LabelList dataKey="PESO" position="top" angle={-90} offset={15} style={{ fill: theme.palette.text.primary, fontSize: '0.8rem', fontWeight: 'bold' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      </Box>

      {!isMobile && (
        <>
          <DataFilters />
          <Box sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <TableContainer component={Paper} elevation={3} sx={{ flexGrow: 1, overflow: 'auto', backgroundColor: 'transparent', backgroundImage: 'none', borderRadius: 0 }}>
                <Table stickyHeader>
                  <TableHead>
                      <TableRow>
                          <TableCell>Placa</TableCell>
                          <TableCell align="right">Capacidad</TableCell>
                          <TableCell align="right">CF</TableCell>
                          <TableCell align="right">PESO</TableCell>
                      </TableRow>
                  </TableHead>
                  <TableBody>
                      {filteredPerformanceData.map((vehicle) => (
                          <TableRow key={vehicle.id} onClick={() => handleRowClick(vehicle)} sx={{ cursor: 'pointer', '&:hover': { backgroundColor: theme.palette.action.hover } }}>
                              <TableCell fontWeight="bold">{vehicle.name}</TableCell>
                              <TableCell align="right">{vehicle.Capacidad}</TableCell>
                              <TableCell align="right">{vehicle.CF}</TableCell>
                              <TableCell align="right">{vehicle.PESO}</TableCell>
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
              flexShrink: 0,
              borderRadius: 0
            }}>
              <Typography variant="h6" fontWeight="bold">Rendimiento Detallado</Typography>
              <Box sx={{ mt: 2 }}>
                <DataFilters />
              </Box>
            </DialogTitle>

            <DialogContent sx={{ p: 2, backgroundColor: theme.palette.background.default }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%', pt: 1 }}>
                {filteredPerformanceData.map((vehicle) => (
                  <Card key={vehicle.id} elevation={2} onClick={() => handleRowClick(vehicle)} sx={{ width: '100%', cursor: 'pointer', borderRadius: 0 }}>
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Typography variant="subtitle1" fontWeight="bold" color="primary" gutterBottom>{vehicle.name}</Typography>
                      <Divider sx={{ my: 1 }} />
                      <Box display="flex" justifyContent="space-between">
                        <Box>
                          <Typography variant="caption" color="textSecondary" display="block">Capacidad</Typography>
                          <Typography variant="body2" fontWeight="bold">{vehicle.Capacidad}</Typography>
                        </Box>
                        <Box textAlign="center">
                          <Typography variant="caption" color="textSecondary" display="block">CF</Typography>
                          <Typography variant="body2" fontWeight="bold" sx={{ color: '#28a745' }}>{vehicle.CF}</Typography>
                        </Box>
                        <Box textAlign="right">
                          <Typography variant="caption" color="textSecondary" display="block">PESO</Typography>
                          <Typography variant="body2" fontWeight="bold" sx={{ color: '#ffc107' }}>{vehicle.PESO}</Typography>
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
              flexShrink: 0,
              borderRadius: 0
            }}>
              <Button onClick={() => setOpenDataDialog(false)} color="primary" variant="contained" fullWidth sx={{ borderRadius: 0 }}>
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