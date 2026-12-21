import { useQuery } from '@tanstack/react-query';
import { publicApi } from './api';

export function useProjects() {
  return useQuery({ queryKey: ['public', 'projects'], queryFn: publicApi.projects });
}

export function useSkills() {
  return useQuery({ queryKey: ['public', 'skills'], queryFn: publicApi.skills });
}
