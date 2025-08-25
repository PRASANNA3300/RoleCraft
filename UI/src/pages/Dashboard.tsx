import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProducts } from '../hooks/useProducts';
import { useUsers } from '../hooks/useUsers';
import { 
  TrendingUp, 
  Package, 
  Users, 
  DollarSign,
  ShoppingCart,
  AlertTriangle
} from 'lucide-react';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function Dashboard() {
  const { user, hasPermission } = useAuth();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: users, isLoading: usersLoading } = useUsers();

  const stats = [
    {
      name: 'Total Products',
      value: products?.length || 0,
      icon: Package,
      color: 'bg-blue-500',
      visible: hasPermission('products.view'),
    },
    {
      name: 'Total Users',
      value: users?.length || 0,
      icon: Users,
      color: 'bg-green-500',
      visible: hasPermission('users.view'),
    },
    {
      name: 'Active Products',
      value: products?.filter(p => p.isActive).length || 0,
      icon: ShoppingCart,
      color: 'bg-purple-500',
      visible: hasPermission('products.view'),
    },
    {
      name: 'Low Stock Items',
      value: products?.filter(p => p.stock < 10).length || 0,
      icon: AlertTriangle,
      color: 'bg-orange-500',
      visible: hasPermission('products.view'),
    },
  ];

  const visibleStats = stats.filter(stat => stat.visible);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-xl shadow-lg text-white p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-blue-100 text-lg">
              Here's your system overview for today
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-blue-200 text-sm mb-1">Your Role</p>
              <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full capitalize ${
                user?.role === 'superadmin' ? 'bg-red-500 text-white' :
                user?.role === 'admin' ? 'bg-purple-500 text-white' :
                user?.role === 'manager' ? 'bg-blue-500 text-white' :
                user?.role === 'staff' ? 'bg-green-500 text-white' :
                'bg-yellow-500 text-white'
              } shadow-sm`}>
                {user?.role}
              </span>
            </div>
            <div className="h-16 w-16 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {visibleStats.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleStats.map((stat) => (
            <div key={stat.name} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-2">{stat.name}</p>
                  {(productsLoading || usersLoading) ? (
                    <div className="flex items-center">
                      <LoadingSpinner size="sm" />
                      <span className="ml-2 text-gray-400">Loading...</span>
                    </div>
                  ) : (
                    <p className="text-3xl font-bold text-gray-900">{stat.value.toLocaleString()}</p>
                  )}
                </div>
                <div className={`p-4 rounded-xl ${stat.color} shadow-lg`}>
                  <stat.icon className="h-7 w-7 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {hasPermission('products.view') && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-green-50">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Package className="h-5 w-5 text-emerald-600 mr-2" />
                Recent Products
              </h2>
            </div>
            <div className="p-6">
              {productsLoading ? (
                <LoadingSpinner />
              ) : (
                <div className="space-y-4">
                  {products?.slice(0, 5).map((product) => (
                    <div key={product.id} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-medium text-slate-900">{product.name}</p>
                        <p className="text-sm text-slate-500">{product.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-slate-900">${product.price}</p>
                        <p className="text-sm text-slate-500">Stock: {product.stock}</p>
                      </div>
                    </div>
                  ))}
                  {(!products || products.length === 0) && (
                    <p className="text-slate-500 text-center py-4">No products found</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {hasPermission('users.view') && (
          <div className="bg-white rounded-lg shadow-sm border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">Recent Users</h2>
            </div>
            <div className="p-6">
              {usersLoading ? (
                <LoadingSpinner />
              ) : (
                <div className="space-y-4">
                  {users?.slice(0, 5).map((user) => (
                    <div key={user.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center">
                        <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center mr-3">
                          <span className="text-sm font-medium text-slate-600">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{user.name}</p>
                          <p className="text-sm text-slate-500">{user.email}</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-700 capitalize">
                        {user.role}
                      </span>
                    </div>
                  ))}
                  {(!users || users.length === 0) && (
                    <p className="text-slate-500 text-center py-4">No users found</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}