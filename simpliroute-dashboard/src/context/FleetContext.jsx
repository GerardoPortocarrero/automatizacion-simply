import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import api, { setApiToken } from '../services/api';

const FleetContext = createContext();

export function useFleet() {
  return useContext(FleetContext);
}

// Helper to get today's date in YYYY-MM-DD format
const getToday = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

export function FleetProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [activeApi, setActiveApi] = useState('PEDREGAL');
  const [selectedDate, setSelectedDate] = useState(getToday()); // Add date state

  const switchApi = (apiName) => {
    setLoading(true); // Set loading state before switching
    setApiToken(apiName);
    setActiveApi(apiName);
  };

  const changeDate = (newDate) => {
    setSelectedDate(newDate);
  };

  useEffect(() => {
    const fetchFleetData = async () => {
      console.log(`Fetching fleet data for API: ${activeApi}`);
      try {
        setLoading(true);
        // We use Promise.allSettled to ensure that even if one endpoint
        // fails (e.g., due to permissions), the others can still load.
        const [driversResponse, vehiclesResponse] = await Promise.allSettled([
          api.get('/v1/accounts/drivers/'),
          api.get('/v1/routes/vehicles/'),
        ]);

        if (driversResponse.status === 'fulfilled') {
          setDrivers(driversResponse.value.data.results || driversResponse.value.data || []);
        } else {
          console.error("Error al obtener conductores:", driversResponse.reason);
          setDrivers([]); // Clear data on error
        }

        if (vehiclesResponse.status === 'fulfilled') {
          setVehicles(vehiclesResponse.value.data.results || vehiclesResponse.value.data || []);
        } else {
          console.error("Error al obtener vehículos:", vehiclesResponse.reason);
          setVehicles([]); // Clear data on error
        }

      } catch (err) {
        // This catches errors if the Promise.allSettled itself fails, which is unlikely.
        console.error("An unexpected error occurred while fetching fleet data:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchFleetData();
  }, [activeApi]); // Re-run effect when activeApi changes

  // useMemo will prevent these maps from being recalculated on every render.
  const driverMap = useMemo(() => {
    const map = new Map(drivers.map(driver => [driver.id, driver.name]));
    return map;
  }, [drivers]);

  const vehicleMap = useMemo(() => {
    const map = new Map(vehicles.map(vehicle => [vehicle.id, vehicle.name]));
    return map;
  }, [vehicles]);

  const value = {
    drivers,
    vehicles,
    driverMap,
    vehicleMap,
    loading,
    error,
    activeApi,
    switchApi,
    selectedDate, // Expose date
    changeDate,   // Expose date changer
  };

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>;
}
