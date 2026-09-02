import axios from 'axios';

const BASE_URL = 'https://api.simpliroute.com'; 

export const apiKeys = {
  'PEDREGAL': 'd2b82e15b3671a6038ccbf76e582c3f755355684', 
  'CAMANA': 'fd9ce55f25be9780c7cea2447352b434bb34cf6e',
  'CHALA': '434a2b398c718de3576214371f3571e979e2fd3d',
  'ATICO': '6f7b27d24b361ea76bd09b14ae3504c9ebd4eeb2'
};

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Token ${apiKeys.PEDREGAL}`, // Initialize with PEDREGAL token
    'Content-Type': 'application/json',
  },
});

export const setApiToken = (tokenName) => {
  const token = apiKeys[tokenName];
  if (token) {
    api.defaults.headers['Authorization'] = `Token ${token}`;
  } else {
    console.error(`API token name "${tokenName}" not found.`);
  }
};

export default api;
