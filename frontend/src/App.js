import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard/Dashboard';
import MedicineSuggest from './pages/MedicineSuggest/MedicineSuggest';
import HomeRemedies from './pages/HomeRemedies/HomeRemedies';
import FindDoctor from './pages/FindDoctor/FindDoctor';
import Login from './pages/Login/login';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />}>
          <Route path="medicine" element={<MedicineSuggest />} />
          <Route path="home" element={<HomeRemedies />} />
          <Route path="doctor" element={<FindDoctor />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
