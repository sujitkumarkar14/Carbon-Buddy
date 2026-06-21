import { RouterProvider } from 'react-router-dom';
import { router } from '@/app/router';
import { useAppBootstrap } from '@/hooks/useAppBootstrap';

export const App = () => {
  useAppBootstrap();
  return <RouterProvider router={router} />;
};
