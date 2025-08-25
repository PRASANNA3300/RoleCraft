import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface Permission {
  id: number;
  menuId: number;
  menuName: string;
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

interface Role {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}

interface Menu {
  id: number;
  name: string;
  route: string;
  icon: string;
  order: number;
  createdAt?: string;
}

const RoleManagement: React.FC = () => {
  const { user, refreshPermissions } = useAuth();
  const [roles, setRoles] = useState<Role[]>([]);
  const [menus, setMenus] = useState<Menu[]>([]);
  const [permissions, setPermissions] = useState<Record<string, Permission[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastMenuCount, setLastMenuCount] = useState(0);
  const [newSectionNotification, setNewSectionNotification] = useState<string | null>(null);

  // Check if user is SuperAdmin
  if (user?.role !== 'superadmin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Access Restricted</h2>
          <p className="text-slate-600 mb-6">Only SuperAdmin users can access the role management system.</p>
          <div className="text-sm text-slate-500">
            Contact your system administrator if you need access to this feature.
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    fetchData();

    // Set up auto-refresh every 30 seconds to detect new sections
    const interval = setInterval(() => {
      checkForNewSections();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Check for new sections without full refresh
  const checkForNewSections = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const menusResponse = await fetch('http://localhost:5014/api/menu/all', { headers });
      const menusData = await menusResponse.json();

      if (lastMenuCount > 0 && menusData.length > lastMenuCount) {
        const newSections = menusData.length - lastMenuCount;
        setNewSectionNotification(`${newSections} new section${newSections > 1 ? 's' : ''} detected! Click refresh to update.`);

        // Auto-hide notification after 10 seconds
        setTimeout(() => {
          setNewSectionNotification(null);
        }, 10000);
      }
    } catch (error) {
      console.error('Error checking for new sections:', error);
    }
  };

  const fetchData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Fetch roles, menus, and permissions from API
      const token = localStorage.getItem('accessToken');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch roles
      const rolesResponse = await fetch('http://localhost:5014/api/role', { headers });
      const rolesData = await rolesResponse.json();
      setRoles(rolesData);

      // Fetch menus (sorted by order)
      const menusResponse = await fetch('http://localhost:5014/api/menu/all', { headers });
      const menusData = await menusResponse.json();
      // Sort menus by order to maintain consistent display
      const sortedMenus = menusData.sort((a: Menu, b: Menu) => a.order - b.order);
      setMenus(sortedMenus);

      // Update menu count for new section detection
      setLastMenuCount(sortedMenus.length);

      // Fetch permissions for each role
      const permissionsData: Record<string, Permission[]> = {};
      for (const role of rolesData) {
        const permResponse = await fetch(`http://localhost:5014/api/role/${role.id}/permissions`, { headers });
        const rolePermissions = await permResponse.json();
        permissionsData[role.name] = rolePermissions;
      }
      setPermissions(permissionsData);

    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  };

  const handleRefresh = () => {
    setNewSectionNotification(null); // Clear notification
    fetchData(true);
  };

  const updatePermission = async (roleName: string, menuId: number, permissionType: string, value: boolean) => {
    try {
      setSaving(true);
      
      const token = localStorage.getItem('accessToken');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const role = roles.find(r => r.name === roleName);
      if (!role) return;

      // Update permission via API
      await fetch(`http://localhost:5014/api/role/${role.id}/permissions/${menuId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          [permissionType]: value
        })
      });

      // Update local state
      setPermissions(prev => ({
        ...prev,
        [roleName]: prev[roleName].map(perm =>
          perm.menuId === menuId
            ? { ...perm, [permissionType]: value }
            : perm
        )
      }));

      // Refresh user permissions if the current user's role was updated
      if (user && user.role.toLowerCase() === roleName.toLowerCase() && refreshPermissions) {
        await refreshPermissions();
      }

    } catch (error) {
      console.error('Error updating permission:', error);
    } finally {
      setSaving(false);
    }
  };

  const ToggleSwitch: React.FC<{
    roleName: string;
    menuId: number;
    permissionType: string;
    hasPermission: boolean;
    disabled?: boolean;
  }> = ({ roleName, menuId, permissionType, hasPermission, disabled = false }) => (
    <button
        onClick={() => !disabled && updatePermission(roleName, menuId, permissionType, !hasPermission)}
        disabled={disabled || saving}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
          disabled
            ? 'bg-gray-300 cursor-not-allowed'
            : hasPermission
              ? 'bg-blue-500 hover:bg-blue-600'
              : 'bg-gray-300 hover:bg-gray-400'
        }`}
        title={`${hasPermission ? 'Disable' : 'Enable'} ${permissionType} permission`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
            hasPermission ? 'translate-x-5' : 'translate-x-1'
          }`}
        />
    </button>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center max-w-md">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-blue-600 mx-auto mb-6"></div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Loading Role Management</h3>
          <p className="text-slate-600">Please wait while we fetch the permission data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-8 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Permission Matrix</h1>
              <p className="text-indigo-100 mb-2">Toggle switches to grant or revoke permissions for each role</p>
              <p className="text-indigo-200 text-sm">💡 Tip: Scroll horizontally to see all role columns on smaller screens</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center space-x-2 bg-white/20 hover:bg-white/30 disabled:bg-white/10 px-4 py-2 rounded-lg transition-colors"
                title="Refresh menu items and permissions"
              >
                <svg
                  className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="text-sm font-medium">
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </span>
              </button>
              <div className="text-right">
                <div className="text-sm text-indigo-200">Total Menus</div>
                <div className="text-2xl font-bold">{menus.length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* New Section Notification */}
        {newSectionNotification && (
          <div className="mb-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-xl shadow-lg flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <div className="font-semibold">New Sections Available!</div>
                <div className="text-sm text-green-100">{newSectionNotification}</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleRefresh}
                className="bg-white/20 hover:bg-white/30 px-3 py-1 rounded-lg text-sm font-medium transition-colors"
              >
                Refresh Now
              </button>
              <button
                onClick={() => setNewSectionNotification(null)}
                className="text-white/70 hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Permission Matrix Table */}
        <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1200px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left w-64">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600">☰</span>
                    <span className="text-sm font-medium text-gray-900">Menu Items</span>
                  </div>
                </th>
                {roles.map(role => (
                  <th key={role.id} className="px-3 py-4 text-center w-48">
                    <div className="mb-3">
                      <div className={`inline-block px-3 py-1 rounded text-sm font-medium ${
                        role.name === 'Admin' ? 'bg-purple-100 text-purple-800' :
                        role.name === 'Customer' ? 'bg-yellow-100 text-yellow-800' :
                        role.name === 'Manager' ? 'bg-blue-100 text-blue-800' :
                        role.name === 'Staff' ? 'bg-green-100 text-green-800' :
                        role.name === 'SuperAdmin' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {role.name}
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-1 text-xs text-gray-500">
                      <div>C</div>
                      <div>R</div>
                      <div>U</div>
                      <div>D</div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Dynamic Menu Rows */}
              {menus.map((menu, index) => {
                // Check if menu was created recently (within last hour)
                const isNewMenu = menu.createdAt && new Date(menu.createdAt).getTime() > Date.now() - (60 * 60 * 1000);

                // Get icon and color based on menu name or use defaults
                const getMenuIcon = (menuName: string) => {
                  switch (menuName.toLowerCase()) {
                    case 'dashboard': return '📊';
                    case 'product':
                    case 'products': return '📦';
                    case 'user':
                    case 'users': return '👥';
                    case 'roles': return '🛡️';
                    case 'sections': return '📋';
                    default: return '📄'; // Default icon for custom sections
                  }
                };

                const getMenuColor = (menuName: string, index: number) => {
                  const colors = [
                    'from-blue-500 to-indigo-600',
                    'from-emerald-500 to-green-600',
                    'from-purple-500 to-violet-600',
                    'from-orange-500 to-red-600',
                    'from-cyan-500 to-blue-600',
                    'from-pink-500 to-rose-600',
                    'from-yellow-500 to-orange-600',
                    'from-teal-500 to-cyan-600'
                  ];

                  switch (menuName.toLowerCase()) {
                    case 'dashboard': return 'from-blue-500 to-indigo-600';
                    case 'product':
                    case 'products': return 'from-emerald-500 to-green-600';
                    case 'user':
                    case 'users': return 'from-purple-500 to-violet-600';
                    case 'roles': return 'from-orange-500 to-red-600';
                    case 'sections': return 'from-cyan-500 to-blue-600';
                    default: return colors[index % colors.length];
                  }
                };

                const getHoverColor = (menuName: string, index: number) => {
                  const hoverColors = [
                    'hover:from-blue-50 hover:to-indigo-50',
                    'hover:from-emerald-50 hover:to-green-50',
                    'hover:from-purple-50 hover:to-violet-50',
                    'hover:from-orange-50 hover:to-red-50',
                    'hover:from-cyan-50 hover:to-blue-50',
                    'hover:from-pink-50 hover:to-rose-50',
                    'hover:from-yellow-50 hover:to-orange-50',
                    'hover:from-teal-50 hover:to-cyan-50'
                  ];

                  switch (menuName.toLowerCase()) {
                    case 'dashboard': return 'hover:from-blue-50 hover:to-indigo-50';
                    case 'product':
                    case 'products': return 'hover:from-emerald-50 hover:to-green-50';
                    case 'user':
                    case 'users': return 'hover:from-purple-50 hover:to-violet-50';
                    case 'roles': return 'hover:from-orange-50 hover:to-red-50';
                    case 'sections': return 'hover:from-cyan-50 hover:to-blue-50';
                    default: return hoverColors[index % hoverColors.length];
                  }
                };

                return (
                  <tr key={menu.id} className={`border-b border-gray-100 hover:bg-gradient-to-r ${getHoverColor(menu.name, index)} transition-all duration-200 ${isNewMenu ? 'ring-2 ring-green-400 ring-opacity-50' : ''}`}>
                    <td className="px-6 py-6">
                      <div className="flex items-center space-x-4">
                        <div className={`relative w-12 h-12 bg-gradient-to-br ${getMenuColor(menu.name, index)} rounded-xl flex items-center justify-center shadow-lg`}>
                          <span className="text-white text-xl">{getMenuIcon(menu.name)}</span>
                          {isNewMenu && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">!</span>
                            </div>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold text-gray-900">{menu.name}</span>
                            {isNewMenu && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{menu.route}</div>
                        </div>
                      </div>
                    </td>
                    {roles.map(role => {
                      const rolePermissions = permissions[role.name] || [];
                      const menuPermission = rolePermissions.find(p => p.menuId === menu.id);
                      const isDisabled = role.name === 'SuperAdmin'; // Disable SuperAdmin toggles

                      return (
                        <td key={role.id} className="px-3 py-6">
                          <div className="grid grid-cols-4 gap-1 items-center">
                            <ToggleSwitch
                              roleName={role.name}
                              menuId={menu.id}
                              permissionType="canCreate"
                              hasPermission={menuPermission?.canCreate || role.name === 'SuperAdmin'}
                              disabled={isDisabled}
                            />
                            <ToggleSwitch
                              roleName={role.name}
                              menuId={menu.id}
                              permissionType="canRead"
                              hasPermission={menuPermission?.canRead || role.name === 'SuperAdmin'}
                              disabled={isDisabled}
                            />
                            <ToggleSwitch
                              roleName={role.name}
                              menuId={menu.id}
                              permissionType="canUpdate"
                              hasPermission={menuPermission?.canUpdate || role.name === 'SuperAdmin'}
                              disabled={isDisabled}
                            />
                            <ToggleSwitch
                              roleName={role.name}
                              menuId={menu.id}
                              permissionType="canDelete"
                              hasPermission={menuPermission?.canDelete || role.name === 'SuperAdmin'}
                              disabled={isDisabled}
                            />
                          </div>
                          <div className="grid grid-cols-4 gap-1 mt-2 text-xs text-gray-500">
                            <div>Create</div>
                            <div>Read</div>
                            <div>Update</div>
                            <div>Delete</div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {/* All menu items are now handled dynamically above */}
            </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleManagement;
