import { useQuery } from '@tanstack/react-query';
import { publicApi } from './api';

export function useResume() {
  return useQuery({ queryKey: ['public', 'resume'], queryFn: publicApi.resume });
}