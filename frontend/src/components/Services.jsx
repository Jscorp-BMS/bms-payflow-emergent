import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Plus, 
  Search, 
  Wrench, 
  Edit, 
  Trash2, 
  IndianRupee,
  Settings,
  Download
} from 'lucide-react';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    gst_rate: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get('/services');
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const serviceData = {
        name: formData.name,
        price: parseFloat(formData.price),
        gst_rate: formData.gst_rate ? parseFloat(formData.gst_rate) : null
      };

      if (editingService) {
        await axios.put(`/services/${editingService.id}`, serviceData);
        toast.success('Service updated successfully!');
      } else {
        await axios.post('/services', serviceData);
        toast.success('Service added successfully!');
      }

      setShowAddModal(false);
      setEditingService(null);
      setFormData({
        name: '',
        price: '',
        gst_rate: ''
      });
      fetchServices();
    } catch (error) {
      console.error('Error saving service:', error);
      toast.error('Failed to save service');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      price: service.price.toString(),
      gst_rate: service.gst_rate ? service.gst_rate.toString() : ''
    });
    setShowAddModal(true);
  };

  const handleDelete = async (serviceId) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await axios.delete(`/services/${serviceId}`);
        toast.success('Service deleted successfully!');
        fetchServices();
      } catch (error) {
        console.error('Error deleting service:', error);
        toast.error('Failed to delete service');
      }
    }
  };

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalServices = services.length;
  const averageServicePrice = services.length > 0 
    ? services.reduce((sum, service) => sum + service.price, 0) / services.length 
    : 0;

  if (loading && services.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Services</h1>
            <p className="text-gray-600 mt-1">Manage your service offerings and pricing</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <Button data-testid="services-export-btn" variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
              <DialogTrigger asChild>
                <Button data-testid="services-add-btn" className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Service
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingService ? 'Edit Service' : 'Add New Service'}
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Service Name *</Label>
                    <Input
                      id="name"
                      data-testid="service-name-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter service name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Service Price *</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        id="price"
                        data-testid="service-price-input"
                        type="number"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        placeholder="0.00"
                        className="pl-10"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gst_rate">GST Rate (%) - Optional</Label>
                    <Input
                      id="gst_rate"
                      data-testid="service-gst-rate-input"
                      type="number"
                      value={formData.gst_rate}
                      onChange={(e) => setFormData({ ...formData, gst_rate: e.target.value })}
                      placeholder="18"
                      min="0"
                      max="28"
                      step="0.01"
                    />
                    <p className="text-xs text-gray-500">
                      Leave blank if GST is not applicable
                    </p>
                  </div>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowAddModal(false);
                        setEditingService(null);
                        setFormData({
                          name: '',
                          price: '',
                          gst_rate: ''
                        });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      data-testid="service-submit-btn"
                      type="submit"
                      disabled={loading}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {loading ? 'Saving...' : (editingService ? 'Update' : 'Add Service')}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 border-0 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Services</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{totalServices}</p>
              </div>
              <div className="p-3 rounded-xl bg-green-100">
                <Wrench className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-0 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Service Price</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  ₹{averageServicePrice.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-blue-100">
                <IndianRupee className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Search */}
        <Card className="p-6 mb-6 border-0 bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              data-testid="services-search-input"
              placeholder="Search services by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </Card>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredServices.map(service => (
            <Card key={service.id} className="p-6 border-0 bg-white hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center">
                  <div className="bg-green-100 p-2 rounded-lg mr-3">
                    <Settings className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{service.name}</h3>
                    <p className="text-sm text-gray-500">Service</p>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <Button
                    data-testid={`edit-service-${service.id}`}
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(service)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    data-testid={`delete-service-${service.id}`}
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(service.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Price:</span>
                  <span className="text-2xl font-bold text-green-600">₹{service.price}</span>
                </div>

                {service.gst_rate && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">GST Rate:</span>
                    <span className="font-medium text-gray-900">{service.gst_rate}%</span>
                  </div>
                )}

                <div className="pt-2 border-t border-gray-100">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Total with GST:</span>
                    <span className="font-medium text-gray-900">
                      ₹{(service.price * (1 + (service.gst_rate || 0) / 100)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredServices.length === 0 && !loading && (
          <Card className="p-12 text-center border-0 bg-white">
            <Wrench className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No services found' : 'No services yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Start building your service catalog by adding your first service'
              }
            </p>
            {!searchTerm && (
              <Button
                data-testid="services-add-first-btn"
                onClick={() => setShowAddModal(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Service
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default Services;