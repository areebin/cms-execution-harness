export type AdminRoute = {
  path: string;
  label: string;
};

export const adminRoutes: AdminRoute[] = [
  { path: '/', label: 'Dashboard' },
  { path: '/content', label: 'Content' },
  { path: '/media', label: 'Media' },
  { path: '/users', label: 'Users' },
  { path: '/audit', label: 'Audit' }
];
