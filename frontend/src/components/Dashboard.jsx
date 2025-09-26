import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import axios from 'axios';
import { 
  TrendingUp, 
  Package, 
  Users, 
  FileText, 
  IndianRupee,
  ShoppingCart,
  BarChart3,
  Calendar,
  AlertCircle,
  MessageCircle
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    total_products: 0,
    total_services: 0,
    total_customers: 0,
    total_invoices: 0,
    total_revenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [showAIChat, setShowAIChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get('/dashboard/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!chatMessage.trim()) return;

    const userMessage = chatMessage.trim();
    setChatMessage('');
    setChatLoading(true);

    // Add user message to chat
    setChatHistory(prev => [...prev, { type: 'user', message: userMessage }]);

    try {
      const response = await axios.post('/chat', { message: userMessage });
      setChatHistory(prev => [...prev, { type: 'ai', message: response.data.response }]);
    } catch (error) {
      setChatHistory(prev => [...prev, { type: 'ai', message: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, change }) => (
    <Card className="p-6 hover:shadow-lg transition-all duration-200 border-0 bg-white">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
          {change && (
            <p className="text-sm text-green-600 mt-1">
              <TrendingUp className="w-4 h-4 inline mr-1" />
              {change}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl ${bgColor}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your business.</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <Button
              data-testid="dashboard-ai-chat-toggle-btn"
              onClick={() => setShowAIChat(!showAIChat)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat with Shasti
            </Button>
            <Button data-testid="dashboard-refresh-btn" variant="outline" onClick={fetchDashboardStats}>
              <BarChart3 className="w-4 h-4 mr-2" />
              Refresh Data
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Revenue"
          value={`₹${stats.total_revenue.toLocaleString()}`}
          icon={IndianRupee}
          color="text-green-600"
          bgColor="bg-green-100"
          change="+12% from last month"
        />
        <StatCard
          title="Products"
          value={stats.total_products}
          icon={Package}
          color="text-blue-600"
          bgColor="bg-blue-100"
        />
        <StatCard
          title="Customers"
          value={stats.total_customers}
          icon={Users}
          color="text-purple-600"
          bgColor="bg-purple-100"
        />
        <StatCard
          title="Invoices"
          value={stats.total_invoices}
          icon={FileText}
          color="text-orange-600"
          bgColor="bg-orange-100"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card className="p-6 border-0 bg-white">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
              <Button data-testid="dashboard-view-all-btn" variant="ghost" size="sm">
                View All
              </Button>
            </div>
            
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <FileText className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Invoice #INV-240901{i} created</p>
                    <p className="text-sm text-gray-600">Customer: Sample Customer {i}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">₹{(1000 + i * 500).toLocaleString()}</p>
                    <p className="text-sm text-gray-500">2 hours ago</p>
                  </div>
                </div>
              ))}
            </div>
            
            {stats.total_invoices === 0 && (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No recent activity</h3>
                <p className="text-gray-600 mb-4">Start by creating your first invoice or adding products.</p>
                <Button data-testid="dashboard-start-billing-btn" className="bg-blue-600 hover:bg-blue-700">
                  Start Billing
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Quick Actions & Alerts */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="p-6 border-0 bg-white">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Button data-testid="dashboard-new-invoice-btn" className="w-full justify-start bg-blue-600 hover:bg-blue-700">
                <FileText className="w-4 h-4 mr-2" />
                New Invoice
              </Button>
              <Button data-testid="dashboard-add-product-btn" variant="outline" className="w-full justify-start">
                <Package className="w-4 h-4 mr-2" />
                Add Product
              </Button>
              <Button data-testid="dashboard-add-customer-btn" variant="outline" className="w-full justify-start">
                <Users className="w-4 h-4 mr-2" />
                Add Customer
              </Button>
            </div>
          </Card>

          {/* Alerts */}
          <Card className="p-6 border-0 bg-white">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Alerts</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">Low Stock Alert</p>
                  <p className="text-xs text-yellow-700">2 products are running low on stock</p>
                </div>
              </div>
              
              <div className="text-center py-4 text-gray-500">
                <p className="text-sm">No other alerts at this time</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* AI Chat Modal */}
      {showAIChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg h-96 bg-white flex flex-col">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="bg-purple-100 p-2 rounded-lg">
                  <MessageCircle className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Shasti AI Assistant</h3>
                  <p className="text-sm text-gray-600">Ask me anything about your business</p>
                </div>
              </div>
              <Button
                data-testid="ai-chat-close-btn"
                variant="ghost"
                size="sm"
                onClick={() => setShowAIChat(false)}
              >
                ✕
              </Button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {chatHistory.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <p>👋 Hi! I'm Shasti, your AI assistant.</p>
                  <p className="text-sm mt-2">I can help you create invoices, add products, and answer questions about your business.</p>
                </div>
              )}
              
              {chatHistory.map((chat, index) => (
                <div key={index} className={`flex ${chat.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs rounded-lg p-3 ${
                    chat.type === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    {chat.message}
                  </div>
                </div>
              ))}
              
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200">
              <div className="flex space-x-2">
                <input
                  data-testid="ai-chat-input"
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask Shasti anything..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <Button
                  data-testid="ai-chat-send-btn"
                  onClick={sendMessage}
                  disabled={!chatMessage.trim() || chatLoading}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Send
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Dashboard;