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
  Skeleton, 
  Card, 
  CardContent, 
  useMediaQuery, 
  Divider, 
  Chip 
} from '@mui/material';
import { useFleet } from '../context/FleetContext';
import { useTheme } from '@mui/material/styles';

// --- SKELETON DE CARGA: DATA ---
const DataPageSkeleton = ({ isMobile, theme }) => {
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

  // Esqueleto de una tabla
  const tableSkeleton = (columns, rows) => (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        flexGrow: 1,
        overflow: 'hidden',
        backgroundColor: theme.palette.background.paper,
        backgroundImage: 'none',
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 0,
        p: 1
      }}
    >
      <Table stickyHeader size="small">
        <TableHead>
          <TableRow>
            {Array.from({ length: columns }).map((_, index) => (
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
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {Array.from({ length: columns }).map((_, cellIndex) => (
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
  );

  // Esqueleto de las tarjetas móviles
  const cardSkeleton = (isDriver, key) => (
    <Card
      key={key}
      elevation={0}
      sx={{
        mb: 1.5,
        borderRadius: 0,
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper
      }}
    >
      <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={1}
          gap={1}
        >
          <Skeleton
            variant="text"
            width="55%"
            height={24}
            sx={skeletonSx}
          />

          <Skeleton
            variant="rounded"
            width={65}
            height={22}
            sx={{ ...skeletonSx, borderRadius: 0 }}
          />
        </Box>

        <Skeleton
          variant="text"
          width={isDriver ? '85%' : '95%'}
          height={19}
          sx={skeletonSx}
        />

        {isDriver && (
          <>
            <Divider sx={{ my: 1 }} />

            <Box display="flex" justifyContent="space-between" gap={1}>
              <Skeleton
                variant="text"
                width="35%"
                height={18}
                sx={skeletonSx}
              />
              <Skeleton
                variant="text"
                width="40%"
                height={18}
                sx={skeletonSx}
              />
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box
      sx={{
        p: isMobile ? 1 : 2,
        height: '100%',
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        gap: 2,
        overflow: 'hidden',
        boxSizing: 'border-box'
      }}
    >
      {/* CONDUCTORES */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          minWidth: 0
        }}
      >
        {isMobile ? (
          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0.5 }}>
            {Array.from({ length: 5 }).map((_, index) =>
              cardSkeleton(true, index)
            )}
          </Box>
        ) : (
          tableSkeleton(5, 9)
        )}
      </Box>

      {/* VEHÍCULOS */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          minWidth: 0
        }}
      >
        {isMobile ? (
          <Box sx={{ flexGrow: 1, overflowY: 'hidden', p: 0.5 }}>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 0.5 }}>
              {Array.from({ length: 5 }).map((_, index) =>
                cardSkeleton(false, index)
              )}
            </Box>
          </Box>
        ) : (
          tableSkeleton(3, 9)
        )}
      </Box>
    </Box>
  );
};

function DataPage() {
  const { drivers, vehicles, loading: fleetLoading } = useFleet();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (fleetLoading) {
    return (
      <DataPageSkeleton
        isMobile={isMobile}
        theme={theme}
      />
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
