import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import News from './pages/News';
import Teams from './pages/Teams';
import Drafts from './pages/Drafts';
import Records from './pages/Records';
import Rules from './pages/Rules';
import History from './pages/History';
import Admin from './pages/Admin';
import Login from './pages/Login';
import ProtectedRoute from './auth/ProtectedRoute';

const App: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/news" element={<News />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/drafts" element={<Drafts />} />
        <Route path="/records" element={<Records />} />
        <Route path="/rules" element={<Rules />} />
        <Route path="/history" element={<History />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute requireCommissioner />}> 
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Routes>
    </Layout>
  );
};

export default App;
