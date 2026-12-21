import { useQuery } from '@tanstack/react-query';
import { publicApi } from './api';

export function useExperience() {
  return useQuery({ queryKey: ['public', 'experience'], queryFn: publicApi.experience });
}
