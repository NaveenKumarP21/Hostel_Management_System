import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import StudentLogin from './pages/StudentLogin';
import StudentSignup from './pages/StudentSignup';
import AdminLogin from './pages/AdminLogin';
import StudentDashboard from './pages/StudentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import StudentsPage from './pages/StudentsPage';
import RoomsPage from './pages/RoomsPage';
import HostelsPage from './pages/HostelsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import AllocationsPage from './pages/AllocationsPage';
import NoticesPage from './pages/NoticesPage';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';

function Guard({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/"/>;
  if (role && user.role !== role) return <Navigate to="/"/>;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/login" element={<StudentLogin/>}/>
      <Route path="/signup" element={<StudentSignup/>}/>
      <Route path="/admin/login" element={<AdminLogin/>}/>
      <Route path="/student/*" element={<Guard role="student"><StudentDashboard/></Guard>}/>
      <Route path="/admin/*" element={<Guard role="admin"><AdminDashboard/></Guard>}>
        <Route path="students" element={<StudentsPage/>}/>
        <Route path="rooms" element={<RoomsPage/>}/>
        <Route path="hostels" element={<HostelsPage/>}/>
        <Route path="applications" element={<ApplicationsPage/>}/>
        <Route path="allocations" element={<AllocationsPage/>}/>
        <Route path="notices" element={<NoticesPage/>}/>
        <Route path="profile" element={<Profile/>}/>
      </Route>
    </Routes>
  );
}
