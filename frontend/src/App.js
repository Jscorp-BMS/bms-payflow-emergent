import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from '@/components/ui/sonner';
import '@/App.css';

// Import components
import AuthPage from '@/components/AuthPage';
import Dashboard from '@/components/Dashboard';
import Billing from '@/components/Billing';
import Products from '@/components/Products';
import Services from '@/components/Services';
import Invoices from '@/components/Invoices';
import Settings from '@/components/Settings';
import Sidebar from '@/components/Sidebar';
import OnboardingPage from '@/components/OnboardingPage';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Set up axios defaults
axios.defaults.baseURL = API;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      checkAuth();
    } else {
      setLoading(false);
    }
  }, []);

  const checkAuth = async () => {
    try {
      const shopResponse = await axios.get('/shops/my-shop');
      setShop(shopResponse.data);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Auth check failed:', error);
      localStorage.removeItem('access_token');
      delete axios.defaults.headers.common['Authorization'];
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await axios.post('/auth/login', credentials);
      const { access_token, user } = response.data;
      
      localStorage.setItem('access_token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      setUser(user);
      setIsAuthenticated(true);
      
      // Check if user has a shop
      const shopResponse = await axios.get('/shops/my-shop');
      setShop(shopResponse.data);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post('/auth/register', userData);
      const { access_token, user } = response.data;
      
      localStorage.setItem('access_token', access_token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${access_token}`;
      
      setUser(user);
      setIsAuthenticated(true);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setUser(null);
    setShop(null);
  };

  const createShop = async (shopData) => {
    try {
      const response = await axios.post('/shops', shopData);
      setShop(response.data);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Shop creation failed' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="App">
      <Router>
        <Routes>
          {/* Auth Route */}
          <Route 
            path="/auth" 
            element={
              !isAuthenticated ? (
                <AuthPage onLogin={login} onRegister={register} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          
          {/* Onboarding Route */}
          <Route 
            path="/onboarding" 
            element={
              isAuthenticated && !shop ? (
                <OnboardingPage onShopCreate={createShop} />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          
          {/* Protected Routes */}
          <Route 
            path="/*" 
            element={
              isAuthenticated && shop ? (
                <div className="flex h-screen bg-gray-50">
                  <Sidebar onLogout={logout} />
                  <main className="flex-1 overflow-hidden">
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/billing" element={<Billing />} />
                      <Route path="/products" element={<Products />} />
                      <Route path="/services" element={<Services />} />
                      <Route path="/invoices" element={<Invoices />} />
                      <Route path="/settings" element={<Settings shop={shop} setShop={setShop} />} />
                    </Routes>
                  </main>
                </div>
              ) : (
                <Navigate to={isAuthenticated ? "/onboarding" : "/auth"} replace />
              )
            } 
          />
        </Routes>
        
        <Toaster />
      </Router>
    </div>
  );
}

export default App;