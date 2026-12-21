import { useQuery } from '@tanstack/react-query';
import { publicApi } from './api';

export function useLabItems() {
  return useQuery({ queryKey: ['public', 'lab'], queryFn: publicApi.lab });
}