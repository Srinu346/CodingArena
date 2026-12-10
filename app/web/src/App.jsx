import { Navigate, Route, Routes } from 'react-router-dom';
import Auth from './components/Auth';
import Landing from './components/Landing';
import Home from './components/Home';
import ContestRoom from './components/ContestRoom';
import ProblemView from './components/ProblemView';
import RequireAuth from './components/RequireAuth';

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route
        path="/home"
        element={
          <RequireAuth>
            <Home />
          </RequireAuth>
        }
      />
      <Route
        path="/contest/:code"
        element={
          <RequireAuth>
            <ContestRoom />
          </RequireAuth>
        }
      />
      <Route
        path="/contest/:code/problem/:problemId"
        element={
          <RequireAuth>
            <ProblemView />
          </RequireAuth>
        }
      />
      <Route path="/" element={<Landing />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default App;
