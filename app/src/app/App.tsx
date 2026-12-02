import { RouterProvider } from 'react-router';
import { AuthProvider } from '../data/firebase/authContext';
import { DatabaseProvider } from '../data/db/DatabaseProvider';
import { ThemeProvider } from './ThemeProvider';
import { router } from './router';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <DatabaseProvider skipSeed={false}>
          <RouterProvider router={router} />
        </DatabaseProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
