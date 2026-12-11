import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Stays from './pages/Stays';
import StayDetail from './pages/StayDetail';
import Favourites from './pages/Favourites';
import Bookings from './pages/Bookings';
import HostHomes from './pages/HostHomes';
import HostHomeForm from './pages/HostHomeForm';
import Login from './pages/Login';
import Signup from './pages/Signup';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="stays" element={<Stays />} />
        <Route path="stays/:homeId" element={<StayDetail />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />

        <Route element={<ProtectedRoute role="guest" />}>
          <Route path="favourites" element={<Favourites />} />
          <Route path="bookings" element={<Bookings />} />
        </Route>

        <Route element={<ProtectedRoute role="host" />}>
          <Route path="host/homes" element={<HostHomes />} />
          <Route path="host/homes/new" element={<HostHomeForm />} />
          <Route path="host/homes/:homeId/edit" element={<HostHomeForm />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
