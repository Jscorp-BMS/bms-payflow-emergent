import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Store, 
  Users, 
  Settings2, 
  Bell, 
  FileText, 
  Upload,
  Save,
  Plus,
  Edit,
  Trash2,
  Mail,
  Shield
} from 'lucide-react';

const Settings = ({ shop, setShop }) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('shop');
  
  // Shop Settings
  const [shopData, setShopData] = useState({
    name: shop?.name || '',
    address: shop?.address || '',
    phone: shop?.phone || '',
    gst_number: shop?.gst_number || '',
    logo_url: shop?.logo_url || ''
  });

  // Employee Management
  const [employees] = useState([
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Manager', status: 'active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Cashier', status: 'active' }
  ]);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ name: '', email: '', role: 'Cashier' });

  // Invoice Settings
  const [invoiceSettings, setInvoiceSettings] = useState({
    invoice_prefix: 'INV',
    auto_numbering: true,
    include_gst: true,
    thermal_print: false,
    low_stock_alert: 10
  });

  // Notification Settings
  const [notifications, setNotifications] = useState({
    email_notifications: true,
    low_stock_alerts: true,
    payment_reminders: false,
    daily_reports: true
  });

  const handleShopSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.put('/shops', shopData);
      setShop(response.data);
      toast.success('Shop details updated successfully!');
    } catch (error) {
      console.error('Error updating shop:', error);
      toast.error('Failed to update shop details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Employee invitation sent!');
      setNewEmployee({ name: '', email: '', role: 'Cashier' });
      setShowAddEmployee(false);
    } catch (error) {
      toast.error('Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Owner':
        return <Badge className="bg-purple-100 text-purple-800 border-purple-200">Owner</Badge>;
      case 'Manager':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Manager</Badge>;
      case 'Cashier':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Cashier</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Manage your shop settings and preferences</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger data-testid="settings-shop-tab" value="shop" className="flex items-center space-x-2">
              <Store className="w-4 h-4" />
              <span>Shop</span>
            </TabsTrigger>
            <TabsTrigger data-testid="settings-employees-tab" value="employees" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>Employees</span>
            </TabsTrigger>
            <TabsTrigger data-testid="settings-preferences-tab" value="preferences" className="flex items-center space-x-2">
              <Settings2 className="w-4 h-4" />
              <span>Preferences</span>
            </TabsTrigger>
            <TabsTrigger data-testid="settings-notifications-tab" value="notifications" className="flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <span>Notifications</span>
            </TabsTrigger>
          </TabsList>

          {/* Shop Settings */}
          <TabsContent value="shop">
            <Card className="p-6 border-0 bg-white">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-blue-100 p-3 rounded-xl">
                  <Store className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Shop Details</h2>
                  <p className="text-gray-600">Update your shop information</p>
                </div>
              </div>

              <form onSubmit={handleShopSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="shopName">Shop Name *</Label>
                    <Input
                      id="shopName"
                      data-testid="settings-shop-name-input"
                      value={shopData.name}
                      onChange={(e) => setShopData({ ...shopData, name: e.target.value })}
                      placeholder="Enter shop name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <div className="flex">
                      <div className="bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg px-3 flex items-center text-gray-600 font-medium">
                        +91
                      </div>
                      <Input
                        id="phone"
                        data-testid="settings-shop-phone-input"
                        value={shopData.phone}
                        onChange={(e) => setShopData({ ...shopData, phone: e.target.value })}
                        placeholder="Enter phone number"
                        className="rounded-l-none border-l-0"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Shop Address *</Label>
                  <Textarea
                    id="address"
                    data-testid="settings-shop-address-input"
                    value={shopData.address}
                    onChange={(e) => setShopData({ ...shopData, address: e.target.value })}
                    placeholder="Enter complete shop address"
                    className="min-h-[100px] resize-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="gst">GST Number</Label>
                    <Input
                      id="gst"
                      data-testid="settings-shop-gst-input"
                      value={shopData.gst_number}
                      onChange={(e) => setShopData({ ...shopData, gst_number: e.target.value.toUpperCase() })}
                      placeholder="Enter GST number (optional)"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Shop Logo</Label>
                    <div className="flex items-center space-x-3">
                      <Button data-testid="settings-upload-logo-btn" type="button" variant="outline" size="sm">
                        <Upload className="w-4 h-4 mr-2" />
                        Upload Logo
                      </Button>
                      <span className="text-sm text-gray-500">JPG, PNG up to 2MB</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    data-testid="settings-save-shop-btn"
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {loading ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          </TabsContent>

          {/* Employee Management */}
          <TabsContent value="employees">
            <Card className="p-6 border-0 bg-white">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-3 rounded-xl">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">Employee Management</h2>
                    <p className="text-gray-600">Manage your team members and their access</p>
                  </div>
                </div>
                <Button
                  data-testid="settings-add-employee-btn"
                  onClick={() => setShowAddEmployee(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Invite Employee
                </Button>
              </div>

              {/* Add Employee Form */}
              {showAddEmployee && (
                <Card className="p-4 mb-6 bg-gray-50 border">
                  <form onSubmit={handleAddEmployee} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input
                        data-testid="settings-employee-name-input"
                        placeholder="Employee Name"
                        value={newEmployee.name}
                        onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                        required
                      />
                      <Input
                        data-testid="settings-employee-email-input"
                        type="email"
                        placeholder="Email Address"
                        value={newEmployee.email}
                        onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                        required
                      />
                      <select
                        data-testid="settings-employee-role-select"
                        value={newEmployee.role}
                        onChange={(e) => setNewEmployee({ ...newEmployee, role: e.target.value })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="Cashier">Cashier</option>
                        <option value="Manager">Manager</option>
                      </select>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowAddEmployee(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        data-testid="settings-send-invite-btn"
                        type="submit"
                        disabled={loading}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Send Invitation
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {/* Employee List */}
              <div className="space-y-3">
                {employees.map(employee => (
                  <div key={employee.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="bg-white p-3 rounded-full">
                        <Users className="w-5 h-5 text-gray-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{employee.name}</h3>
                        <p className="text-sm text-gray-600">{employee.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      {getRoleBadge(employee.role)}
                      <div className="flex space-x-1">
                        <Button data-testid={`edit-employee-${employee.id}`} size="sm" variant="ghost">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          data-testid={`delete-employee-${employee.id}`}
                          size="sm" 
                          variant="ghost" 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {employees.length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No employees yet</h3>
                  <p className="text-gray-600 mb-4">Start building your team by inviting employees</p>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Preferences */}
          <TabsContent value="preferences">
            <Card className="p-6 border-0 bg-white">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-orange-100 p-3 rounded-xl">
                  <Settings2 className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Preferences</h2>
                  <p className="text-gray-600">Customize your invoice and system settings</p>
                </div>
              </div>

              <div className="space-y-6">
                {/* Invoice Settings */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Invoice Settings
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="font-medium">Auto Invoice Numbering</Label>
                        <p className="text-sm text-gray-600">Automatically generate sequential invoice numbers</p>
                      </div>
                      <Switch
                        data-testid="settings-auto-numbering-switch"
                        checked={invoiceSettings.auto_numbering}
                        onCheckedChange={(checked) => 
                          setInvoiceSettings({ ...invoiceSettings, auto_numbering: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="font-medium">Include GST in Invoices</Label>
                        <p className="text-sm text-gray-600">Show GST breakdown in invoice calculations</p>
                      </div>
                      <Switch
                        data-testid="settings-include-gst-switch"
                        checked={invoiceSettings.include_gst}
                        onCheckedChange={(checked) => 
                          setInvoiceSettings({ ...invoiceSettings, include_gst: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="font-medium">Thermal Printing</Label>
                        <p className="text-sm text-gray-600">Enable thermal printer support (80mm)</p>
                      </div>
                      <Switch
                        data-testid="settings-thermal-print-switch"
                        checked={invoiceSettings.thermal_print}
                        onCheckedChange={(checked) => 
                          setInvoiceSettings({ ...invoiceSettings, thermal_print: checked })
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Invoice Prefix</Label>
                        <Input
                          data-testid="settings-invoice-prefix-input"
                          value={invoiceSettings.invoice_prefix}
                          onChange={(e) => 
                            setInvoiceSettings({ ...invoiceSettings, invoice_prefix: e.target.value })
                          }
                          placeholder="INV"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Low Stock Alert Threshold</Label>
                        <Input
                          data-testid="settings-low-stock-input"
                          type="number"
                          value={invoiceSettings.low_stock_alert}
                          onChange={(e) => 
                            setInvoiceSettings({ ...invoiceSettings, low_stock_alert: parseInt(e.target.value) })
                          }
                          min="0"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications">
            <Card className="p-6 border-0 bg-white">
              <div className="flex items-center space-x-3 mb-6">
                <div className="bg-purple-100 p-3 rounded-xl">
                  <Bell className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
                  <p className="text-gray-600">Manage your notification preferences</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-600" />
                    <div>
                      <Label className="font-medium">Email Notifications</Label>
                      <p className="text-sm text-gray-600">Receive important updates via email</p>
                    </div>
                  </div>
                  <Switch
                    data-testid="settings-email-notifications-switch"
                    checked={notifications.email_notifications}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, email_notifications: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Bell className="w-5 h-5 text-gray-600" />
                    <div>
                      <Label className="font-medium">Low Stock Alerts</Label>
                      <p className="text-sm text-gray-600">Get notified when products are running low</p>
                    </div>
                  </div>
                  <Switch
                    data-testid="settings-low-stock-alerts-switch"
                    checked={notifications.low_stock_alerts}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, low_stock_alerts: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-gray-600" />
                    <div>
                      <Label className="font-medium">Payment Reminders</Label>
                      <p className="text-sm text-gray-600">Send reminders for pending payments</p>
                    </div>
                  </div>
                  <Switch
                    data-testid="settings-payment-reminders-switch"
                    checked={notifications.payment_reminders}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, payment_reminders: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-600" />
                    <div>
                      <Label className="font-medium">Daily Reports</Label>
                      <p className="text-sm text-gray-600">Receive daily sales and performance reports</p>
                    </div>
                  </div>
                  <Switch
                    data-testid="settings-daily-reports-switch"
                    checked={notifications.daily_reports}
                    onCheckedChange={(checked) => 
                      setNotifications({ ...notifications, daily_reports: checked })
                    }
                  />
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Settings;