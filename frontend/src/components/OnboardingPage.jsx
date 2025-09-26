import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Store, MapPin, Phone, FileText, CheckCircle } from 'lucide-react';

const OnboardingPage = ({ onShopCreate }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    gst_number: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await onShopCreate(formData);
      
      if (result.success) {
        toast.success('Shop setup completed successfully!');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center mb-6">
            <div className="bg-blue-600 p-4 rounded-2xl shadow-lg">
              <Store className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Welcome to BMS Payflow!
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Let's set up your shop to get started
          </p>
          <p className="text-gray-500">
            This information will appear on your invoices and reports
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center items-center mb-8">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-medium text-green-600">Account Created</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-300"></div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                2
              </div>
              <span className="text-sm font-medium text-blue-600">Shop Setup</span>
            </div>
            <div className="w-8 h-0.5 bg-gray-200"></div>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold">
                3
              </div>
              <span className="text-sm font-medium text-gray-400">Ready to Go</span>
            </div>
          </div>
        </div>

        {/* Setup Form */}
        <Card className="p-8 shadow-xl border-0 bg-white">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="shopName" className="text-sm font-semibold text-gray-700 flex items-center">
                <Store className="w-4 h-4 mr-2 text-blue-600" />
                Shop Name *
              </Label>
              <Input
                id="shopName"
                data-testid="onboarding-shop-name-input"
                type="text"
                placeholder="Enter your shop name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="h-12 text-lg"
              />
              <p className="text-xs text-gray-500">This will appear on all your invoices</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-semibold text-gray-700 flex items-center">
                <MapPin className="w-4 h-4 mr-2 text-blue-600" />
                Shop Address *
              </Label>
              <Textarea
                id="address"
                data-testid="onboarding-address-input"
                placeholder="Enter your complete shop address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
                className="min-h-[100px] text-lg resize-none"
              />
              <p className="text-xs text-gray-500">Include area, city, state and PIN code</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-semibold text-gray-700 flex items-center">
                <Phone className="w-4 h-4 mr-2 text-blue-600" />
                Phone Number *
              </Label>
              <div className="flex">
                <div className="bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg px-3 flex items-center text-gray-600 font-medium">
                  +91
                </div>
                <Input
                  id="phone"
                  data-testid="onboarding-phone-input"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="h-12 text-lg rounded-l-none border-l-0"
                  maxLength={10}
                />
              </div>
              <p className="text-xs text-gray-500">10-digit mobile number without country code</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="gst" className="text-sm font-semibold text-gray-700 flex items-center">
                <FileText className="w-4 h-4 mr-2 text-blue-600" />
                GST Number (Optional)
              </Label>
              <Input
                id="gst"
                data-testid="onboarding-gst-input"
                type="text"
                placeholder="Enter your GST number (if applicable)"
                value={formData.gst_number}
                onChange={(e) => setFormData({ ...formData, gst_number: e.target.value.toUpperCase() })}
                className="h-12 text-lg"
                maxLength={15}
              />
              <p className="text-xs text-gray-500">
                Example: 22AAAAA0000A1Z5 (Leave blank if you don't have GST registration)
              </p>
            </div>

            <div className="pt-4">
              <Button
                data-testid="onboarding-submit-btn"
                type="submit"
                className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg"
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Setting up your shop...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <Store className="w-5 h-5" />
                    <span>Complete Setup & Get Started</span>
                  </div>
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          <Card className="p-4 text-center border-0 bg-white shadow-md">
            <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Professional Invoices</h3>
            <p className="text-xs text-gray-600">Generate A4 and thermal invoices</p>
          </Card>
          
          <Card className="p-4 text-center border-0 bg-white shadow-md">
            <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Smart Inventory</h3>
            <p className="text-xs text-gray-600">Track products and stock levels</p>
          </Card>
          
          <Card className="p-4 text-center border-0 bg-white shadow-md">
            <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <Store className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">AI Assistant</h3>
            <p className="text-xs text-gray-600">Shasti helps with daily operations</p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;