import api from '../axiosConfig';
import type { LoginRequest, LoginResponse } from './loginTypes';

export const login = async (credenciales: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/login', credenciales);
  return response.data;
};
