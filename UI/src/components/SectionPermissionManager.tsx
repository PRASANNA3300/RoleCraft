import React, { useState, useEffect } from 'react';
import { Shield, Users, Check, X, Save, AlertCircle } from 'lucide-react';
import { Button } from './ui/Button';
import { Section } from '../types/section';

interface SectionPermissionManagerProps {
  section: Section;
  isOpen: boolean;
  onClose: () => void;
  onSave: (permissions: SectionPermissions) => void;
}

interface RolePermission {
  roleId: number;
  roleName: string;
  canCreate: boolean;
  canRead: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

interface SectionPermissions {
  sectionId: number;
  rolePermissions: RolePermission[];
}

// Mock roles data - in real app this would come from API
const MOCK_ROLES = [
  { id: 1, name: 'SuperAdmin', description: 'Full system access' },
  { id: 2, name: 'Admin', description: 'Administrative access' },
  { id: 3, name: 'Manager', description: 'Management level access' },
  { id: 4, name: 'Staff', description: 'Standard user access' },
  { id: 5, name: 'Customer', description: 'Customer access' },
];

export function SectionPermissionManager({ section, isOpen, onClose, onSave }: SectionPermissionManagerProps) {
  const [permissions, setPermissions] = useState<RolePermission[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (isOpen && section) {
      // Initialize permissions with default values
      const defaultPermissions: RolePermission[] = MOCK_ROLES.map(role => ({
        roleId: role.id,
        roleName: role.name,
        canCreate: role.name === 'SuperAdmin',
        canRead: true, // Default read access for all roles
        canUpdate: role.name === 'SuperAdmin' || role.name === 'Admin',
        canDelete: role.name === 'SuperAdmin',
      }));
      setPermissions(defaultPermissions);
      setHasChanges(false);
    }
  }, [isOpen, section]);

  const updatePermission = (roleId: number, permission: keyof Omit<RolePermission, 'roleId' | 'roleName'>, value: boolean) => {
    setPermissions(prev => prev.map(p => 
      p.roleId === roleId ? { ...p, [permission]: value } : p
    ));
    setHasChanges(true);
  };

  const handleSave = () => {
    const sectionPermissions: SectionPermissions = {
      sectionId: section.id,
      rolePermissions: permissions,
    };
    onSave(sectionPermissions);
    setHasChanges(false);
  };

  const getPermissionColor = (hasPermission: boolean) => {
    return hasPermission ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50';
  };

  const getPermissionIcon = (hasPermission: boolean) => {
    return hasPermission ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white bg-opacity-20 rounded-lg">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Section Permissions</h2>
                <p className="text-blue-100">Configure access permissions for "{section.name}"</p>
              </div>
            </div>
            <Button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-2xl">{section.icon}</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{section.name}</h3>
                <p className="text-gray-600">{section.route}</p>
              </div>
            </div>
            <p className="text-gray-600">
              Configure which roles can perform different actions in this section. SuperAdmin always has full access.
            </p>
          </div>

          {/* Permissions Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Create
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Read
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Update
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Delete
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {permissions.map((rolePermission) => (
                  <tr key={rolePermission.roleId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Users className="h-5 w-5 text-gray-400 mr-3" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {rolePermission.roleName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {MOCK_ROLES.find(r => r.id === rolePermission.roleId)?.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    
                    {/* Create Permission */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => updatePermission(rolePermission.roleId, 'canCreate', !rolePermission.canCreate)}
                        disabled={rolePermission.roleName === 'SuperAdmin'}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                          rolePermission.roleName === 'SuperAdmin' 
                            ? 'bg-green-100 text-green-600 cursor-not-allowed' 
                            : `cursor-pointer hover:scale-110 ${getPermissionColor(rolePermission.canCreate)}`
                        }`}
                      >
                        {getPermissionIcon(rolePermission.canCreate)}
                      </button>
                    </td>
                    
                    {/* Read Permission */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => updatePermission(rolePermission.roleId, 'canRead', !rolePermission.canRead)}
                        disabled={rolePermission.roleName === 'SuperAdmin'}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                          rolePermission.roleName === 'SuperAdmin' 
                            ? 'bg-green-100 text-green-600 cursor-not-allowed' 
                            : `cursor-pointer hover:scale-110 ${getPermissionColor(rolePermission.canRead)}`
                        }`}
                      >
                        {getPermissionIcon(rolePermission.canRead)}
                      </button>
                    </td>
                    
                    {/* Update Permission */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => updatePermission(rolePermission.roleId, 'canUpdate', !rolePermission.canUpdate)}
                        disabled={rolePermission.roleName === 'SuperAdmin'}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                          rolePermission.roleName === 'SuperAdmin' 
                            ? 'bg-green-100 text-green-600 cursor-not-allowed' 
                            : `cursor-pointer hover:scale-110 ${getPermissionColor(rolePermission.canUpdate)}`
                        }`}
                      >
                        {getPermissionIcon(rolePermission.canUpdate)}
                      </button>
                    </td>
                    
                    {/* Delete Permission */}
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => updatePermission(rolePermission.roleId, 'canDelete', !rolePermission.canDelete)}
                        disabled={rolePermission.roleName === 'SuperAdmin'}
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                          rolePermission.roleName === 'SuperAdmin' 
                            ? 'bg-green-100 text-green-600 cursor-not-allowed' 
                            : `cursor-pointer hover:scale-110 ${getPermissionColor(rolePermission.canDelete)}`
                        }`}
                      >
                        {getPermissionIcon(rolePermission.canDelete)}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Permission Legend</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
                  <Check className="h-3 w-3" />
                </div>
                <span className="text-gray-700">Allowed</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-red-50 text-red-600 rounded-full flex items-center justify-center">
                  <X className="h-3 w-3" />
                </div>
                <span className="text-gray-700">Denied</span>
              </div>
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 text-blue-500" />
                <span className="text-gray-700">Click to toggle</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-green-500" />
                <span className="text-gray-700">SuperAdmin: Always allowed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {hasChanges && (
                <div className="flex items-center text-amber-600">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  You have unsaved changes
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <Button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!hasChanges}
                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Permissions
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
