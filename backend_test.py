#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import time

class BMSPayflowAPITester:
    def __init__(self, base_url="https://smartbill-3.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.shop_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        print(f"   Method: {method}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    self.log_test(name, True)
                    return True, response_data
                except:
                    self.log_test(name, True, "No JSON response")
                    return True, {}
            else:
                try:
                    error_data = response.json()
                    self.log_test(name, False, f"Status {response.status_code}: {error_data}")
                except:
                    self.log_test(name, False, f"Status {response.status_code}: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            self.log_test(name, False, "Request timeout")
            return False, {}
        except requests.exceptions.ConnectionError:
            self.log_test(name, False, "Connection error")
            return False, {}
        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        # Try to login with demo credentials first
        login_data = {
            "email": "demo@example.com",
            "password": "demo123"
        }
        
        success, response = self.run_test(
            "User Login (Demo)",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_shop_creation(self):
        """Test shop creation"""
        shop_data = {
            "name": "Test Shop BMS",
            "address": "123 Test Street, Test City",
            "phone": "+91-9876543210",
            "gst_number": "29ABCDE1234F1Z5"
        }
        
        success, response = self.run_test(
            "Shop Creation",
            "POST",
            "shops",
            200,
            data=shop_data
        )
        
        if success and 'id' in response:
            self.shop_id = response['id']
            return True
        return False

    def test_get_my_shop(self):
        """Test getting user's shop"""
        success, response = self.run_test(
            "Get My Shop",
            "GET",
            "shops/my-shop",
            200
        )
        
        if success:
            if response and 'id' in response:
                self.shop_id = response['id']
                print(f"   Found existing shop: {self.shop_id}")
                return True
            else:
                print("   No shop found for user")
                return True  # This is valid - user just doesn't have a shop yet
        return False

    def test_dashboard_stats(self):
        """Test dashboard stats endpoint"""
        success, response = self.run_test(
            "Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )
        
        if success:
            expected_keys = ['total_products', 'total_services', 'total_customers', 'total_invoices', 'total_revenue']
            missing_keys = [key for key in expected_keys if key not in response]
            if missing_keys:
                self.log_test("Dashboard Stats Structure", False, f"Missing keys: {missing_keys}")
                return False
            else:
                self.log_test("Dashboard Stats Structure", True)
        
        return success

    def test_products_crud(self):
        """Test products CRUD operations"""
        # Create product
        product_data = {
            "name": "Test Product",
            "cost_price": 100.0,
            "selling_price": 150.0,
            "gst_rate": 18.0,
            "stock": 50
        }
        
        success, response = self.run_test(
            "Create Product",
            "POST",
            "products",
            200,
            data=product_data
        )
        
        product_id = None
        if success and 'id' in response:
            product_id = response['id']
        
        # Get products
        success, response = self.run_test(
            "Get Products",
            "GET",
            "products",
            200
        )
        
        return success and product_id is not None

    def test_services_crud(self):
        """Test services CRUD operations"""
        # Create service
        service_data = {
            "name": "Test Service",
            "price": 200.0,
            "gst_rate": 18.0
        }
        
        success, response = self.run_test(
            "Create Service",
            "POST",
            "services",
            200,
            data=service_data
        )
        
        service_id = None
        if success and 'id' in response:
            service_id = response['id']
        
        # Get services
        success, response = self.run_test(
            "Get Services",
            "GET",
            "services",
            200
        )
        
        return success and service_id is not None

    def test_customers_crud(self):
        """Test customers CRUD operations"""
        # Create customer
        customer_data = {
            "name": "Test Customer",
            "phone": "+91-9876543210",
            "email": "customer@example.com",
            "gst_number": "29ABCDE1234F1Z5"
        }
        
        success, response = self.run_test(
            "Create Customer",
            "POST",
            "customers",
            200,
            data=customer_data
        )
        
        customer_id = None
        if success and 'id' in response:
            customer_id = response['id']
        
        # Get customers
        success, response = self.run_test(
            "Get Customers",
            "GET",
            "customers",
            200
        )
        
        return success and customer_id is not None

    def test_invoices_crud(self):
        """Test invoices CRUD operations"""
        # First create a customer for the invoice
        customer_data = {
            "name": "Invoice Test Customer",
            "phone": "+91-9876543211",
            "email": "invoice_customer@example.com"
        }
        
        success, customer_response = self.run_test(
            "Create Customer for Invoice",
            "POST",
            "customers",
            200,
            data=customer_data
        )
        
        if not success or 'id' not in customer_response:
            return False
        
        customer_id = customer_response['id']
        
        # Create invoice
        invoice_data = {
            "customer_id": customer_id,
            "items": [
                {
                    "type": "product",
                    "item_id": "test-product-id",
                    "item_name": "Test Product",
                    "quantity": 2,
                    "price": 150.0,
                    "notes": "Test item"
                }
            ],
            "amount_received": 300.0,
            "status": "paid"
        }
        
        success, response = self.run_test(
            "Create Invoice",
            "POST",
            "invoices",
            200,
            data=invoice_data
        )
        
        invoice_id = None
        if success and 'id' in response:
            invoice_id = response['id']
        
        # Get invoices
        success, response = self.run_test(
            "Get Invoices",
            "GET",
            "invoices",
            200
        )
        
        return success and invoice_id is not None

    def test_ai_chat(self):
        """Test AI chat functionality"""
        chat_data = {
            "message": "Hello Shasti, can you help me with my shop?"
        }
        
        success, response = self.run_test(
            "AI Chat",
            "POST",
            "chat",
            200,
            data=chat_data
        )
        
        if success and 'response' in response:
            print(f"   AI Response: {response['response'][:100]}...")
            return True
        return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting BMS Payflow API Tests")
        print(f"   Base URL: {self.base_url}")
        print(f"   API URL: {self.api_url}")
        print("=" * 60)
        
        # Test authentication first
        if not self.test_user_registration():
            print("\n⚠️  Registration failed, trying login...")
            if not self.test_user_login():
                print("❌ Both registration and login failed. Cannot continue tests.")
                return False
        
        # Test shop setup
        shop_exists = self.test_get_my_shop()
        if not shop_exists:
            print("❌ Failed to check shop status. Cannot continue tests.")
            return False
            
        if not self.shop_id:
            print("\n⚠️  No existing shop found, creating new shop...")
            if not self.test_shop_creation():
                print("❌ Shop creation failed. Cannot continue tests.")
                return False
        
        # Test all endpoints
        self.test_dashboard_stats()
        self.test_products_crud()
        self.test_services_crud()
        self.test_customers_crud()
        self.test_invoices_crud()
        self.test_ai_chat()
        
        return True

    def print_summary(self):
        """Print test summary"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")
        
        # Print failed tests
        failed_tests = [test for test in self.test_results if not test['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"   • {test['test_name']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    """Main test function"""
    tester = BMSPayflowAPITester()
    
    try:
        success = tester.run_all_tests()
        tester.print_summary()
        
        # Save results to file
        with open('/app/test_reports/backend_test_results.json', 'w') as f:
            json.dump({
                'timestamp': datetime.now().isoformat(),
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'success_rate': (tester.tests_passed/tester.tests_run*100) if tester.tests_run > 0 else 0,
                'test_results': tester.test_results
            }, f, indent=2)
        
        return 0 if success else 1
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Tests interrupted by user")
        return 1
    except Exception as e:
        print(f"\n\n❌ Unexpected error: {str(e)}")
        return 1

if __name__ == "__main__":
    sys.exit(main())