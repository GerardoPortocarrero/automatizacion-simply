import React, { useEffect, useState, useMemo } from "react";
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
import { FaFileCsv } from "react-icons/fa";
import api from "../services/api";
import { useFleet } from "../context/FleetContext";
import DetailsModal from '../components/DetailsModal';
import { useTheme } from '@mui/material/styles'; // Import useTheme

function OnTimeDeliveryReport() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visits, setVisits] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const theme = useTheme(); 

  // Define colors for the statuses using the theme
  const STATUS_COLORS = {
    'Satisfactorio': theme.palette.success.main,
    'Pendiente': theme.palette.warning.main,
    'Fallida': theme.palette.error.main,
  };

  // Get driver and vehicle maps from the global context
  const { driverMap, vehicleMap, loading: fleetLoading, selectedDate, activeApi } = useFleet();

  useEffect(() => {
    const fetchVisitsData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/v1/routes/visits/', {
          params: { planned_date: selectedDate }
        });
        setVisits(response.data.results || response.data || []);
      } catch (err) {
        console.error("Error fetching visits data:", err);
        setError("Failed to load visit data. Please try again later.");
        setVisits([]);
      } finally {
        setLoading(false);
      }
    };
    fetchVisitsData();
  }, [selectedDate, activeApi]);

  const reportData = useMemo(() => {
    if (fleetLoading) {
      return null;
    }

    let satisfactoryCount = 0;
    let pendingCount = 0;
    let failedCount = 0;

    const processedDetails = visits.map(visit => {
      let visitStatus = 'Fallida';

      if (visit.status === 'completed' && visit.checkout_time) {
        visitStatus = 'Satisfactorio';
      } else if (visit.status === 'pending') {
        visitStatus = 'Pendiente';
      }

      if (visitStatus === 'Satisfactorio') satisfactoryCount++;
      else if (visitStatus === 'Pendiente') pendingCount++;
      else failedCount++;

      const driverName = driverMap.get(visit.driver) || `ID: ${visit.driver}`;
      
      let chartDriverName = driverName;
      if (!driverName.startsWith('ID:')) {
        const nameParts = driverName.split('-');
        const nameOnly = (nameParts.length > 1 ? nameParts.slice(1).join('-') : nameParts[0]).trim();
        const words = nameOnly.split(' ').filter(Boolean);

        if (words.length >= 3) {
          const lastName = words[0];
          const firstName = words[2];
          chartDriverName = `${firstName} ${lastName}`;
        } else if (words.length === 2) {
            chartDriverName = `${words[0]} ${words[1]}`;
        }
         else {
          chartDriverName = nameOnly;
        }
      }
      
      return {
        id: visit.id,
        title: visit.title || `Visita ${visit.id}`,
        address: visit.address || 'N/A',
        driverName: driverName,
        chartDriverName: chartDriverName,
        vehiclePlate: vehicleMap.get(visit.vehicle) || `ID: ${visit.vehicle}`,
        load: visit.load_3 || 0,
        googleMapsUrl: (visit.latitude && visit.longitude) 
          ? `https://www.google.com/maps/search/?api=1&query=${visit.latitude},${visit.longitude}`
          : null,
        status: visitStatus,
        checkout_time: visit.checkout_time ? new Date(visit.checkout_time).toLocaleTimeString('es-ES') : 'N/A',
        originalVisitId: visit.id, // Add original visit ID
      };
    });

    const performanceByDriver = processedDetails.reduce((acc, detail) => {
      const driver = detail.chartDriverName;
      if (!driver.startsWith('ID:')) { 
          if (!acc[driver]) {
            acc[driver] = { driver, 'Satisfactorio': 0, 'Pendiente': 0, 'Fallida': 0 };
          }
          if(acc[driver][detail.status] !== undefined) {
             acc[driver][detail.status]++;
          }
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
  }, [visits, driverMap, vehicleMap, fleetLoading]);

  const filteredDetails = useMemo(() => {
    if (!reportData) return [];
    return reportData.details.filter(detail => {
      const searchTermLower = searchTerm.toLowerCase();
      const clientMatch = detail.title.toLowerCase().includes(searchTermLower);
      const addressMatch = detail.address.toLowerCase().includes(searchTermLower);
      const driverMatch = detail.driverName.toLowerCase().includes(searchTermLower);
      const vehicleMatch = detail.vehiclePlate.toLowerCase().includes(searchTermLower);
      const statusMatch = statusFilter === '' || detail.status === statusFilter;
      
      return (clientMatch || addressMatch || driverMatch || vehicleMatch) && statusMatch;
    });
  }, [reportData, searchTerm, statusFilter]);

  const handleRowClick = (detail) => { // receive detail from table row
    const originalVisit = visits.find(visit => visit.id === detail.originalVisitId);
    setSelectedRecord(originalVisit);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedRecord(null); // Clear selected record on close
  };

  const handleDownloadCsv = () => {
    if (!filteredDetails.length) {
      return;
    }

    const escapeCsvCell = (cell) => {
      if (cell === null || cell === undefined) {
        return '';
      }
      let cellStr = String(cell);
      // Sanitize the string by removing carriage returns that might be part of CRLF
      // and just rely on escaping the LF (\n)
      cellStr = cellStr.replace(/\r/g, '');

      // If the cell contains a comma, a semicolon, a double quote, or a newline, wrap it in double quotes.
      if (cellStr.includes(',') || cellStr.includes(';') || cellStr.includes('"') || cellStr.includes('\n')) {
        // Escape existing double quotes by doubling them
        return `"${cellStr.replace(/"/g, '""')}"`;
      }
      return cellStr;
    };

    const headers = ['N°', 'Cliente', 'Dirección', 'Conductor', 'Vehículo', 'Carga', 'Estado', 'Hora Checkout'];
    const csvRows = [headers.join(',')];

    filteredDetails.forEach((detail, index) => {
      const row = [
        index + 1,
        detail.title,
        detail.address,
        detail.driverName,
        detail.vehiclePlate,
        detail.load,
        detail.status,
        detail.checkout_time,
      ];
      csvRows.push(row.map(escapeCsvCell).join(','));
    });

    let csvString = csvRows.join('\n');
    // Prepend the separator definition for Excel, right after the BOM
    csvString = 'sep=,\n' + csvString;

    const blob = new Blob([`\uFEFF${csvString}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `reporte_entregas_${selectedDate}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading || fleetLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" sx={{ width: '100%', height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }
  
  if (!reportData || reportData.details.length === 0) {
    return <Typography>No se encontraron datos de visitas.</Typography>;
  }

  const pieChartData = [
    { name: 'Satisfactorio', value: reportData.satisfactoryVisits },
    { name: 'Pendiente', value: reportData.pendingVisits },
    { name: 'Fallida', value: reportData.failedVisits },
  ];
  
  const uniqueStatuses = Object.keys(STATUS_COLORS);

  return (
    <Box sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Summary Statistics */}
      <Paper elevation={3} sx={{ mb: 2, display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', flexShrink: 0, backgroundColor: 'transparent', backgroundImage: 'none' }}>
        <Box textAlign="center" m={1}><Typography variant="h6">Total</Typography><Typography variant="h5">{reportData.totalVisits}</Typography></Box>
        <Box textAlign="center" m={1}><Typography variant="h6">Satisfactorio</Typography><Typography variant="h5" sx={{ color: 'success.main' }}>{reportData.satisfactoryVisits}</Typography></Box>
        <Box textAlign="center" m={1}><Typography variant="h6">Pendiente</Typography><Typography variant="h5" sx={{ color: 'warning.main' }}>{reportData.pendingVisits}</Typography></Box>
        <Box textAlign="center" m={1}><Typography variant="h6">Fallida</Typography><Typography variant="h5" sx={{ color: 'error.main' }}>{reportData.failedVisits}</Typography></Box>
      </Paper>
      
      {/* Charts Section */}
      <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2} sx={{ flex: '0 1 40%' }}>
        <Paper elevation={3} sx={{ flex: '0 1 30%', backgroundColor: 'transparent', backgroundImage: 'none' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart margin={{ top: 20, bottom: 20, left: 20, right: 20 }}>
              <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: '10px', color: theme.palette.text.primary }} />
              <Pie 
                data={pieChartData} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius="80%" 
                label={({ percent }) => percent > 0 ? `${(percent * 100).toFixed(0)}%` : ''}
                labelLine={false}
                stroke={theme.palette.background.paper}
              >
                {pieChartData.map((entry) => <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
        <Paper elevation={3} sx={{ flex: '0 1 70%', backgroundColor: 'transparent', backgroundImage: 'none' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportData.driverPerformance} layout="vertical" margin={{ top: 20, right: 30, left: 50, bottom: 20 }}>
              <CartesianGrid stroke={theme.palette.divider} strokeDasharray="3 3" />
              <XAxis 
                type="number" 
                unit=" visitas" 
                stroke={theme.palette.text.secondary}
                axisLine={{ stroke: theme.palette.divider }} 
                tick={{ fill: theme.palette.text.secondary }} 
                domain={[0, dataMax => Math.round(dataMax * 1.1)]}
              />
              <YAxis type="category" dataKey="driver" width={175} interval={0} stroke={theme.palette.text.secondary} axisLine={{ stroke: theme.palette.divider }} tick={{ fill: theme.palette.text.secondary }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend verticalAlign="top" align="center" wrapperStyle={{ paddingBottom: '10px', color: theme.palette.text.primary }} />
              <Bar dataKey="Satisfactorio" stackId="a" fill={STATUS_COLORS['Satisfactorio']}>
                <LabelList dataKey="Satisfactorio" position="center" style={{ fill: theme.palette.getContrastText(STATUS_COLORS['Satisfactorio']) }} formatter={(value) => value === 0 ? '' : value} />
              </Bar>
              <Bar dataKey="Pendiente" stackId="a" fill={STATUS_COLORS['Pendiente']}>
                <LabelList dataKey="Pendiente" position="center" style={{ fill: theme.palette.getContrastText(STATUS_COLORS['Pendiente']) }} formatter={(value) => value === 0 ? '' : value} />
              </Bar>
              <Bar dataKey="Fallida" stackId="a" fill={STATUS_COLORS['Fallida']}>
                <LabelList dataKey="Fallida" position="center" style={{ fill: theme.palette.getContrastText(STATUS_COLORS['Fallida']) }} formatter={(value) => value === 0 ? '' : value} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Paper>
      </Box>

      {/* Table Section */}
      <Box sx={{ flex: '1 1 50%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Filter and Search Section */}
        <Box sx={{ display: 'flex', alignItems: 'stretch', gap: 2, mb: 2, flexShrink: 0, paddingTop: 2 }}>
            <TextField
                label="Buscar por Cliente, Dirección, Conductor o Vehículo"
                variant="outlined"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                sx={{ flexGrow: 1 }}
            />
            <FormControl sx={{ minWidth: 200 }}>
                <InputLabel>Filtrar por Estado</InputLabel>
                <Select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    label="Filtrar por Estado"
                >
                    <MenuItem value="">Todos</MenuItem>
                    {uniqueStatuses.map(status => (
                        <MenuItem key={status} value={status}>{status}</MenuItem>
                    ))}
                </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<FaFileCsv />}
              onClick={handleDownloadCsv}
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                '&:hover': {
                  backgroundColor: theme.palette.primary.dark,
                },
              }}
            >
              CSV
            </Button>
        </Box>

        <TableContainer component={Paper} elevation={3} sx={{ flexGrow: 1, overflow: 'auto', backgroundColor: 'transparent', backgroundImage: 'none' }}>
            <Table sx={{ minWidth: 650 }} stickyHeader>
            <TableHead>
                <TableRow>
                <TableCell>N°</TableCell>
                <TableCell>Cliente</TableCell>
                <TableCell>Dirección</TableCell>
                <TableCell>Conductor</TableCell>
                <TableCell>Vehículo</TableCell>
                <TableCell align="right">Carga</TableCell>
                <TableCell>Ver en Mapa</TableCell>
                <TableCell align="right">Estado</TableCell>
                <TableCell>Hora Checkout</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {filteredDetails.map((detail, index) => (
                <TableRow 
                    key={detail.id} 
                    sx={{ 
                        '&:last-child td, &:last-child th': { border: 0 }, 
                        '&:hover': { backgroundColor: theme.palette.action.hover },
                        cursor: 'pointer' 
                    }} 
                    onClick={() => handleRowClick(detail)}
                >
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{detail.title}</TableCell>
                    <TableCell>{detail.address}</TableCell>
                    <TableCell>{detail.driverName}</TableCell>
                    <TableCell>{detail.vehiclePlate}</TableCell>
                    <TableCell align="right">{detail.load}</TableCell>
                    <TableCell>
                    {detail.googleMapsUrl ? <Link href={detail.googleMapsUrl} target="_blank">Ver Mapa</Link> : 'N/A'}
                    </TableCell>
                    <TableCell align="right">
                        <Typography component="span" sx={{ color: STATUS_COLORS[detail.status], fontWeight: 'bold' }}>
                            {detail.status}
                        </Typography>
                    </TableCell>
                    <TableCell>{detail.checkout_time}</TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </TableContainer>
      </Box>
      <DetailsModal open={openModal} onClose={handleCloseModal} data={selectedRecord} />
    </Box>
  );
}

// Custom Recharts Tooltip component
const CustomTooltip = ({ active, payload, label }) => {
  const theme = useTheme(); // Use theme inside the custom component

  if (active && payload && payload.length) {
    return (
      <Paper elevation={3} sx={{
        padding: theme.spacing(1),
        backgroundColor: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
        color: theme.palette.text.primary, // Ensure text color is primary
      }}>
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{label}</Typography>
        {payload.map((entry, index) => (
          <Typography key={`item-${index}`} variant="caption" sx={{ color: entry.color || theme.palette.text.primary }}>
            {`${entry.name}: ${entry.value === 0 || entry.value === null || entry.value === undefined ? "N/A" : entry.value}`}
          </Typography>
        ))}
      </Paper>
    );
  }

  return null;
};

export default OnTimeDeliveryReport;
