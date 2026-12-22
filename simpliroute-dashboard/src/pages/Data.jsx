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
    <Card elevation={0} sx={{ mb: 1.5, borderRadius: 0, border: `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.background.paper }}>
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle2" fontWeight="bold">{driver.name}</Typography>
          <Chip label={driver.status} size="small" color={driver.status === 'active' ? 'success' : 'default'} sx={{ borderRadius: 0 }} />
        </Box>
        <Typography variant="caption" color="textSecondary" display="block">{driver.email}</Typography>
        <Divider sx={{ my: 1 }} />
        <Box display="flex" justifyContent="space-between">
          <Typography variant="caption">Admin: {driver.is_admin ? 'Sí' : 'No'}</Typography>
          <Typography variant="caption">Login: {driver.last_login ? new Date(driver.last_login).toLocaleDateString() : 'N/A'}</Typography>
        </Box>
      </CardContent>
    </Card>
  );

  const VehicleCard = ({ vehicle }) => (
    <Card elevation={0} sx={{ mb: 1.5, borderRadius: 0, border: `1px solid ${theme.palette.divider}`, backgroundColor: theme.palette.background.paper }}>
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="subtitle2" fontWeight="bold" color="primary">{vehicle.name}</Typography>
          <Chip label={vehicle.status} size="small" variant="outlined" sx={{ borderRadius: 0 }} />
        </Box>
        <Typography variant="caption" color="textSecondary">Fin: {vehicle.location_end_address || 'N/A'}</Typography>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ 
      p: isMobile ? 1 : 2, 
      height: '100%', 
      display: 'flex', 
      flexDirection: isMobile ? 'column' : 'row', 
      gap: 2,
      overflow: 'hidden', // Universal Zero Scroll rule
      boxSizing: 'border-box'
    }}>
      {/* Drivers Half */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {isMobile ? (
          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0.5 }}>
            {drivers.map(d => <DriverCard key={d.id} driver={d} />)}
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              flexGrow: 1,
              overflow: 'auto',
              backgroundColor: theme.palette.background.paper,
              backgroundImage: 'none',
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 0
            }}
          >
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Nombre</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Estado</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Admin</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Último Login</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {drivers.map((driver) => (
                  <TableRow key={driver.id} hover>
                    <TableCell sx={{ fontSize: '0.85rem' }}>{driver.name}</TableCell>
                    <TableCell sx={{ fontSize: '0.85rem' }}>{driver.email}</TableCell>
                    <TableCell><Chip label={driver.status} size="small" sx={{ borderRadius: 0 }} /></TableCell>
                    <TableCell sx={{ fontSize: '0.85rem' }}>{driver.is_admin ? 'Sí' : 'No'}</TableCell>
                    <TableCell sx={{ fontSize: '0.85rem' }}>{driver.last_login ? new Date(driver.last_login).toLocaleDateString() : 'N/A'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Vehicles Half */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        {isMobile ? (
          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0.5 }}>
            {vehicles.map(v => <VehicleCard key={v.id} vehicle={v} />)}
          </Box>
        ) : (
          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              flexGrow: 1,
              overflow: 'auto',
              backgroundColor: theme.palette.background.paper,
              backgroundImage: 'none',
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 0
            }}
          >
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Placa</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Estado</TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Dirección Final</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {vehicles.map((vehicle) => (
                  <TableRow key={vehicle.id} hover>
                    <TableCell sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{vehicle.name}</TableCell>
                    <TableCell><Chip label={vehicle.status} size="small" variant="outlined" sx={{ borderRadius: 0 }} /></TableCell>
                    <TableCell sx={{ fontSize: '0.85rem' }}>{vehicle.location_end_address || 'N/A'}</TableCell>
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
