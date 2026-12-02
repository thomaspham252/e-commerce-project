import { AppRoutes } from './routes/AppRoutes';
import { SavedJobsProvider } from './context/SavedJobsContext';
import { ApplicationsProvider } from './context/ApplicationsContext';
import { WalletProvider } from './context/WalletContext.jsx';
import { EmployerPackageProvider } from './context/EmployerPackageContext.jsx';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';

function App() {
  return (
    <ErrorBoundary>
      <SavedJobsProvider>
        <ApplicationsProvider>
          <WalletProvider>
            <EmployerPackageProvider>
              <AppRoutes />
            </EmployerPackageProvider>
          </WalletProvider>
        </ApplicationsProvider>
      </SavedJobsProvider>
    </ErrorBoundary>
  );
}

export default App;
