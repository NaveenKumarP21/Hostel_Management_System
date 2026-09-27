import axios from 'axios';
import { BASE_URL } from '../config';

const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  withCredentials: true,
});

export default api;