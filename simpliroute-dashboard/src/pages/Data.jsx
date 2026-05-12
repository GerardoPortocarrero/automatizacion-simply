import { 
  Box, 
  Typography, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  CircularProgress, 
  Card, 
  CardContent, 
  Grid, 
  useMediaQuery, 
  Divider, 
  Chip 
} from '@mui/material';
import { useFleet } from '../context/FleetContext';
import { useTheme } from '@mui/material/styles';

function DataPage() {
  const { drivers, vehicles, loading: fleetLoading } = useFleet();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (fleetLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" sx={{ height: '100%' }}>
        <CircularProgress />
      </Box>
    );
  }

  const DriverCard = ({ driver }) => (
    <Card elevation={2} sx={{ mb: 1 }}>
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle2" fontWeight="bold">{driver.name}</Typography>
          <Chip label={driver.status} size="small" color={driver.status === 'active' ? 'success' : 'default'} />
        </Box>
        <Typography variant="caption" color="textSecondary" display="block">{driver.email}</Typography>
        <Divider sx={{ my: 1 }} />
        <Box display="flex" justifyContent="space-between">
          <Typography variant="caption">Admin: {driver.is_admin ? 'Sí' : 'No'}</Typography>
          <Typography variant="caption">Último Login: {driver.last_login ? new Date(driver.last_login).toLocaleDateString() : 'N/A'}</Typography>
        </Box>
      </CardContent>
    </Card>
  );

  const VehicleCard = ({ vehicle }) => (
    <Card elevation={2} sx={{ mb: 1 }}>
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle2" fontWeight="bold" color="primary">{vehicle.name}</Typography>
          <Chip label={vehicle.status} size="small" variant="outlined" />
        </Box>
        <Typography variant="caption" color="textSecondary">Fin: {vehicle.location_end_address || 'N/A'}</Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: isMobile ? 1 : 2, height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Drivers Section */}
      <Box sx={{ flex: isMobile ? 'none' : '1 1 50%', display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" gutterBottom sx={{ px: isMobile ? 1 : 0 }}>Conductores</Typography>
        {isMobile ? (
          <Box>{drivers.map(d => <DriverCard key={d.id} driver={d} />)}</Box>
        ) : (
          <TableContainer component={Paper} elevation={3} sx={{ flexGrow: 1, overflow: 'auto', backgroundColor: 'transparent', backgroundImage: 'none' }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Admin</TableCell>
                  <TableCell>Último Login</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {drivers.map((driver) => (
                  <TableRow key={driver.id}>
                    <TableCell>{driver.name}</TableCell>
                    <TableCell>{driver.email}</TableCell>
                    <TableCell><Chip label={driver.status} size="small" /></TableCell>
                    <TableCell>{driver.is_admin ? 'Sí' : 'No'}</TableCell>
                    <TableCell>{driver.last_login ? new Date(driver.last_login).toLocaleString() : 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Vehicles Section */}
      <Box sx={{ flex: isMobile ? 'none' : '1 1 50%', display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h6" gutterBottom sx={{ px: isMobile ? 1 : 0 }}>Vehículos</Typography>
        {isMobile ? (
          <Box>{vehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)}</Box>
        ) : (
          <TableContainer component={Paper} elevation={3} sx={{ flexGrow: 1, overflow: 'auto', backgroundColor: 'transparent', backgroundImage: 'none' }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Dirección Final</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell fontWeight="bold">{vehicle.name}</TableCell>
                    <TableCell><Chip label={vehicle.status} size="small" variant="outlined" /></TableCell>
                    <TableCell>{vehicle.location_end_address || 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Box>
  );
}

export default DataPage;
