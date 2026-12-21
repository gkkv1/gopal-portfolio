import { useQuery } from '@tanstack/react-query';
import { publicApi } from './api';

export function useSiteContent() {
  return useQuery({ queryKey: ['public', 'site'], queryFn: publicApi.site });
}
