import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import axios from 'axios';
import { 
  Plus, 
  Search, 
  Package, 
  Edit, 
  Trash2, 
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  Download
} from 'lucide-react';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    cost_price: '',
    selling_price: '',
    gst_rate: '',
    stock: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/products');
      setProducts(response.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        name: formData.name,
        cost_price: parseFloat(formData.cost_price),
        selling_price: parseFloat(formData.selling_price),
        gst_rate: formData.gst_rate ? parseFloat(formData.gst_rate) : null,
        stock: parseInt(formData.stock)
      };

      if (editingProduct) {
        await axios.put(`/products/${editingProduct.id}`, productData);
        toast.success('Product updated successfully!');
      } else {
        await axios.post('/products', productData);
        toast.success('Product added successfully!');
      }

      setShowAddModal(false);
      setEditingProduct(null);
      setFormData({
        name: '',
        cost_price: '',
        selling_price: '',
        gst_rate: '',
        stock: ''
      });
      fetchProducts();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error('Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      cost_price: product.cost_price.toString(),
      selling_price: product.selling_price.toString(),
      gst_rate: product.gst_rate ? product.gst_rate.toString() : '',
      stock: product.stock.toString()
    });
    setShowAddModal(true);
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/products/${productId}`);
        toast.success('Product deleted successfully!');
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        toast.error('Failed to delete product');
      }
    }
  };

  const calculateProfit = (costPrice, sellingPrice) => {
    return sellingPrice - costPrice;
  };

  const calculateProfitMargin = (costPrice, sellingPrice) => {
    return ((sellingPrice - costPrice) / sellingPrice * 100);
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockProducts = products.filter(product => product.stock <= 10);
  const totalProducts = products.length;
  const totalValue = products.reduce((sum, product) => sum + (product.selling_price * product.stock), 0);

  if (loading && products.length === 0) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-600 mt-1">Manage your product catalog and inventory</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <Button data-testid="products-export-btn" variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
              <DialogTrigger asChild>
                <Button data-testid="products-add-btn" className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Product Name *</Label>
                    <Input
                      id="name"
                      data-testid="product-name-input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter product name"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="cost_price">Cost Price *</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <Input
                          id="cost_price"
                          data-testid="product-cost-price-input"
                          type="number"
                          value={formData.cost_price}
                          onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                          placeholder="0.00"
                          className="pl-10"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="selling_price">Selling Price *</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                        <Input
                          id="selling_price"
                          data-testid="product-selling-price-input"
                          type="number"
                          value={formData.selling_price}
                          onChange={(e) => setFormData({ ...formData, selling_price: e.target.value })}
                          placeholder="0.00"
                          className="pl-10"
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="stock">Stock Quantity *</Label>
                      <Input
                        id="stock"
                        data-testid="product-stock-input"
                        type="number"
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                        placeholder="0"
                        min="0"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gst_rate">GST Rate (%)</Label>
                      <Input
                        id="gst_rate"
                        data-testid="product-gst-rate-input"
                        type="number"
                        value={formData.gst_rate}
                        onChange={(e) => setFormData({ ...formData, gst_rate: e.target.value })}
                        placeholder="18"
                        min="0"
                        max="28"
                        step="0.01"
                      />
                    </div>
                  </div>

                  {formData.cost_price && formData.selling_price && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between text-sm">
                        <span>Profit per unit:</span>
                        <span className="font-medium text-green-600">
                          ₹{calculateProfit(parseFloat(formData.cost_price), parseFloat(formData.selling_price)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Profit margin:</span>
                        <span className="font-medium text-green-600">
                          {calculateProfitMargin(parseFloat(formData.cost_price), parseFloat(formData.selling_price)).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowAddModal(false);
                        setEditingProduct(null);
                        setFormData({
                          name: '',
                          cost_price: '',
                          selling_price: '',
                          gst_rate: '',
                          stock: ''
                        });
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      data-testid="product-submit-btn"
                      type="submit"
                      disabled={loading}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {loading ? 'Saving...' : (editingProduct ? 'Update' : 'Add Product')}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 border-0 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{totalProducts}</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-100">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-0 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Inventory Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">₹{totalValue.toLocaleString()}</p>
              </div>
              <div className="p-3 rounded-xl bg-green-100">
                <IndianRupee className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6 border-0 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Low Stock Items</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{lowStockProducts.length}</p>
                {lowStockProducts.length > 0 && (
                  <p className="text-sm text-orange-600 mt-1">
                    <AlertTriangle className="w-4 h-4 inline mr-1" />
                    Needs attention
                  </p>
                )}
              </div>
              <div className="p-3 rounded-xl bg-orange-100">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Search */}
        <Card className="p-6 mb-6 border-0 bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <Input
              data-testid="products-search-input"
              placeholder="Search products by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </Card>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <Card key={product.id} className="p-4 border-0 bg-white hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-gray-900 truncate flex-1 mr-2">{product.name}</h3>
                <div className="flex space-x-1">
                  <Button
                    data-testid={`edit-product-${product.id}`}
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEdit(product)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    data-testid={`delete-product-${product.id}`}
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(product.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Cost Price:</span>
                  <span className="font-medium">₹{product.cost_price}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Selling Price:</span>
                  <span className="font-medium text-blue-600">₹{product.selling_price}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Profit:</span>
                  <span className="font-medium text-green-600">
                    ₹{calculateProfit(product.cost_price, product.selling_price).toFixed(2)}
                    <span className="text-xs ml-1">
                      ({calculateProfitMargin(product.cost_price, product.selling_price).toFixed(1)}%)
                    </span>
                  </span>
                </div>
                {product.gst_rate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">GST:</span>
                    <span className="font-medium">{product.gst_rate}%</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center">
                <Badge 
                  variant={product.stock > 10 ? 'default' : product.stock > 0 ? 'secondary' : 'destructive'}
                  className="text-xs"
                >
                  Stock: {product.stock}
                </Badge>
                <div className="flex items-center text-green-600">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  <span className="text-xs font-medium">
                    {calculateProfitMargin(product.cost_price, product.selling_price).toFixed(1)}% margin
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && !loading && (
          <Card className="p-12 text-center border-0 bg-white">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm ? 'No products found' : 'No products yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm 
                ? 'Try adjusting your search terms'
                : 'Start building your product catalog by adding your first product'
              }
            </p>
            {!searchTerm && (
              <Button
                data-testid="products-add-first-btn"
                onClick={() => setShowAddModal(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Product
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default Products;