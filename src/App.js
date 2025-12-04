import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import UsersList from './pages/UsersList';
import UserForm from './pages/UserForm';



function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/users" />} />
        <Route path="/login" element={<Login />} />
             <Route path="/register" element={<Register />} />
        <Route path="/users" element={<UsersList />} />
        <Route path="/edit-user/:id" element={<UserForm />} />
      </Routes>
    </Router>
  );
}

export default App;

