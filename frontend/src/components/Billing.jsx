import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Plus, 
  Minus, 
  Search, 
  ShoppingCart, 
  User, 
  Package, 
  Wrench,
  IndianRupee,
  FileText,
  Printer,
  Save
} from 'lucide-react';

const Billing = () => {
  const [products, setProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [amountReceived, setAmountReceived] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('products');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, servicesRes, customersRes] = await Promise.all([
        axios.get('/products'),
        axios.get('/services'),
        axios.get('/customers')
      ]);
      
      setProducts(productsRes.data);
      setServices(servicesRes.data);
      setCustomers(customersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    }
  };

  const addItemToCart = (item, type) => {
    const existingItem = selectedItems.find(
      selected => selected.item_id === item.id && selected.type === type
    );

    if (existingItem) {
      setSelectedItems(prev => prev.map(selected =>
        selected.item_id === item.id && selected.type === type
          ? { ...selected, quantity: selected.quantity + 1 }
          : selected
      ));
    } else {
      const newItem = {
        item_id: item.id,
        item_name: item.name,
        type,
        quantity: 1,
        price: type === 'product' ? item.selling_price : item.price,
        notes: ''
      };
      setSelectedItems(prev => [...prev, newItem]);
    }
    toast.success(`${item.name} added to cart`);
  };

  const updateQuantity = (itemId, type, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(itemId, type);
      return;
    }

    setSelectedItems(prev => prev.map(item =>
      item.item_id === itemId && item.type === type
        ? { ...item, quantity: newQuantity }
        : item
    ));
  };

  const removeItem = (itemId, type) => {
    setSelectedItems(prev => prev.filter(
      item => !(item.item_id === itemId && item.type === type)
    ));
  };

  const calculateTotals = () => {
    const subtotal = selectedItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    const taxAmount = 0; // Simplified for MVP
    const total = subtotal + taxAmount;
    const balance = total - amountReceived;

    return { subtotal, taxAmount, total, balance };
  };

  const createInvoice = async (status = 'draft') => {
    if (!selectedCustomer) {
      toast.error('Please select a customer');
      return;
    }

    if (selectedItems.length === 0) {
      toast.error('Please add items to the invoice');
      return;
    }

    setLoading(true);
    try {
      const invoiceData = {
        customer_id: selectedCustomer.id,
        items: selectedItems,
        amount_received: amountReceived,
        status
      };

      await axios.post('/invoices', invoiceData);
      
      toast.success(`Invoice ${status === 'draft' ? 'saved as draft' : 'created'} successfully!`);
      
      // Reset form
      setSelectedItems([]);
      setSelectedCustomer(null);
      setAmountReceived(0);
      
    } catch (error) {
      console.error('Error creating invoice:', error);
      toast.error('Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { subtotal, taxAmount, total, balance } = calculateTotals();

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Billing & Invoice</h1>
          <p className="text-gray-600 mt-1">Create invoices and manage billing</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Product/Service Selection */}
          <div className="lg:col-span-2">
            <Card className="p-6 border-0 bg-white">
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    data-testid="billing-search-input"
                    placeholder="Search products or services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-12"
                  />
                </div>
              </div>

              {/* Tabs */}
              <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
                <button
                  data-testid="billing-products-tab"
                  onClick={() => setActiveTab('products')}
                  className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
                    activeTab === 'products'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Package className="w-4 h-4 inline mr-2" />
                  Products ({filteredProducts.length})
                </button>
                <button
                  data-testid="billing-services-tab"
                  onClick={() => setActiveTab('services')}
                  className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
                    activeTab === 'services'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Wrench className="w-4 h-4 inline mr-2" />
                  Services ({filteredServices.length})
                </button>
              </div>

              {/* Items Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {activeTab === 'products' ? (
                  filteredProducts.map(product => (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
                        <Badge variant={product.stock > 10 ? 'default' : 'destructive'} className="text-xs">
                          {product.stock} left
                        </Badge>
                      </div>
                      <p className="text-lg font-bold text-blue-600 mb-3">₹{product.selling_price}</p>
                      <Button
                        data-testid={`add-product-${product.id}`}
                        onClick={() => addItemToCart(product, 'product')}
                        disabled={product.stock === 0}
                        className="w-full"
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add to Cart
                      </Button>
                    </div>
                  ))
                ) : (
                  filteredServices.map(service => (
                    <div key={service.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <h3 className="font-medium text-gray-900 mb-2 truncate">{service.name}</h3>
                      <p className="text-lg font-bold text-green-600 mb-3">₹{service.price}</p>
                      <Button
                        data-testid={`add-service-${service.id}`}
                        onClick={() => addItemToCart(service, 'service')}
                        className="w-full bg-green-600 hover:bg-green-700"
                        size="sm"
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add to Cart
                      </Button>
                    </div>
                  ))
                )}
              </div>

              {((activeTab === 'products' && filteredProducts.length === 0) || 
                (activeTab === 'services' && filteredServices.length === 0)) && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>No {activeTab} found matching your search.</p>
                </div>
              )}
            </Card>
          </div>

          {/* Invoice Cart */}
          <div>
            <Card className="p-6 border-0 bg-white sticky top-4">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <ShoppingCart className="w-5 h-5 mr-2" />
                Invoice Cart
              </h2>

              {/* Customer Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Customer *
                </label>
                <Select onValueChange={(customerId) => {
                  const customer = customers.find(c => c.id === customerId);
                  setSelectedCustomer(customer);
                }}>
                  <SelectTrigger data-testid="billing-customer-select" className="h-12">
                    <SelectValue placeholder="Choose a customer">
                      {selectedCustomer && (
                        <div className="flex items-center">
                          <User className="w-4 h-4 mr-2" />
                          {selectedCustomer.name}
                        </div>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map(customer => (
                      <SelectItem key={customer.id} value={customer.id}>
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-sm text-gray-500">{customer.phone}</p>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Cart Items */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Items ({selectedItems.length})</h3>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {selectedItems.map((item, index) => (
                    <div key={`${item.item_id}-${item.type}-${index}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{item.item_name}</p>
                        <p className="text-xs text-gray-500 capitalize">
                          {item.type} • ₹{item.price} each
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateQuantity(item.item_id, item.type, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateQuantity(item.item_id, item.type, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {selectedItems.length === 0 && (
                  <div className="text-center py-6 text-gray-500">
                    <ShoppingCart className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No items in cart</p>
                  </div>
                )}
              </div>

              {/* Amount Received */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount Received
                </label>
                <div className="relative">
                  <IndianRupee className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    data-testid="billing-amount-received-input"
                    type="number"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(Number(e.target.value))}
                    placeholder="0.00"
                    className="pl-10 h-12"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax:</span>
                  <span>₹{taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-semibold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className={balance > 0 ? 'text-red-600' : 'text-green-600'}>
                    Balance:
                  </span>
                  <span className={balance > 0 ? 'text-red-600' : 'text-green-600'}>
                    ₹{balance.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <Button
                  data-testid="billing-save-draft-btn"
                  onClick={() => createInvoice('draft')}
                  disabled={loading || !selectedCustomer || selectedItems.length === 0}
                  variant="outline"
                  className="w-full"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save as Draft
                </Button>
                
                <Button
                  data-testid="billing-create-invoice-btn"
                  onClick={() => createInvoice(balance <= 0 ? 'paid' : 'pending')}
                  disabled={loading || !selectedCustomer || selectedItems.length === 0}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  ) : (
                    <FileText className="w-4 h-4 mr-2" />
                  )}
                  Create & Save Invoice
                </Button>
                
                <Button
                  data-testid="billing-save-print-btn"
                  onClick={() => createInvoice(balance <= 0 ? 'paid' : 'pending')}
                  disabled={loading || !selectedCustomer || selectedItems.length === 0}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Save & Print
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Billing;