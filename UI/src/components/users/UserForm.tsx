import React, { useState, useEffect } from 'react';
import { useCreateUser, useUpdateUser } from '../../hooks/useUsers';
import { UserProfile, CreateUserData } from '../../types/user';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useAuth } from '../../contexts/AuthContext';

interface UserFormProps {
  user?: UserProfile | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function UserForm({ user, onSuccess, onCancel }: UserFormProps) {
  const { user: currentUser } = useAuth();
  const [formData, setFormData] = useState({
    email: user?.email || '',
    username: user?.username || '',
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    password: '',
    roleId: user?.role === 'superadmin' ? '1' :
            user?.role === 'admin' ? '2' :
            user?.role === 'manager' ? '3' :
            user?.role === 'staff' ? '4' :
            user?.role === 'customer' ? '5' : '5',
    phone: user?.phone || '',
    department: user?.department || '',
    isActive: user?.isActive ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();

  const isEditing = !!user;

  // Define role hierarchy and allowed roles based on current user's role
  const getAllowedRoles = () => {
    const allRoles = [
      { value: '1', label: 'SuperAdmin' },
      { value: '2', label: 'Admin' },
      { value: '3', label: 'Manager' },
      { value: '4', label: 'Staff' },
      { value: '5', label: 'Customer' },
    ];

    // Role hierarchy restrictions - users can only create roles below their level
    switch (currentUser?.role) {
      case 'superadmin':
        // SuperAdmin can create: Admin, Manager, Staff, Customer
        // Cannot create: SuperAdmin (to prevent multiple SuperAdmins)
        return allRoles.filter(role => role.value !== '1');

      case 'admin':
        // Admin can create: Manager, Staff, Customer
        // Cannot create: SuperAdmin, Admin (cannot create equal or higher roles)
        return allRoles.filter(role => !['1', '2'].includes(role.value));

      case 'manager':
        // Manager can create: Staff, Customer
        // Cannot create: SuperAdmin, Admin, Manager (cannot create equal or higher roles)
        return allRoles.filter(role => !['1', '2', '3'].includes(role.value));

      case 'staff':
        // Staff can create: Customer only
        // Cannot create: SuperAdmin, Admin, Manager, Staff (cannot create equal or higher roles)
        return allRoles.filter(role => role.value === '5');

      case 'customer':
      default:
        // Customer or unknown roles cannot create any users
        return [];
    }
  };

  const roleOptions = getAllowedRoles();

  // Reset role selection if current role is not allowed for the current user
  useEffect(() => {
    if (formData.roleId && !roleOptions.some(role => role.value === formData.roleId) && !isEditing) {
      setFormData(prev => ({ ...prev, roleId: roleOptions.length > 0 ? roleOptions[0].value : '' }));
    }
  }, [roleOptions, formData.roleId, isEditing]);

  // Check if editing SuperAdmin (should not be allowed)
  const isEditingSuperAdmin = isEditing && user?.role.toLowerCase() === 'superadmin';

  // Check if current user is trying to edit themselves
  const isEditingSelf = isEditing && currentUser?.id === user?.id;

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Prevent editing SuperAdmin or self
    if (isEditingSuperAdmin) {
      newErrors.general = 'Cannot edit SuperAdmin account';
    }

    if (isEditingSelf) {
      newErrors.general = 'Cannot edit your own account';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    }

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!isEditing && !formData.password) {
      newErrors.password = 'Password is required for new users';
    }

    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.roleId) {
      newErrors.roleId = 'Role is required';
    }

    // Check if user has permission to assign the selected role
    if (formData.roleId && roleOptions.length === 0) {
      newErrors.roleId = 'You do not have permission to assign any roles';
    }

    if (formData.roleId && !roleOptions.some(role => role.value === formData.roleId)) {
      newErrors.roleId = 'You do not have permission to assign this role';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const data: CreateUserData = {
      email: formData.email.trim(),
      username: formData.username.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      password: formData.password,
      roleId: formData.roleId,
      phone: formData.phone.trim() || undefined,
      department: formData.department.trim() || undefined,
      isActive: formData.isActive,
    };

    if (isEditing) {
      const updateData = { ...data, id: user!.id };
      if (!formData.password) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...updateWithoutPassword } = updateData;
        updateUserMutation.mutate(updateWithoutPassword, {
          onSuccess: () => {
            onSuccess();
          },
          onError: (error) => {
            console.error('Failed to update user:', error);
          }
        });
      } else {
        updateUserMutation.mutate(updateData, {
          onSuccess: () => {
            onSuccess();
          },
          onError: (error) => {
            console.error('Failed to update user:', error);
          }
        });
      }
    } else {
      createUserMutation.mutate(data, {
        onSuccess: () => {
          onSuccess();
        },
        onError: (error) => {
          console.error('Failed to create user:', error);
        }
      });
    }
  };

  const handleChange = (field: keyof typeof formData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Warning for protected users */}
      {(isEditingSuperAdmin || isEditingSelf) && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                {isEditingSuperAdmin ? 'Cannot Edit SuperAdmin Account' : 'Cannot Edit Your Own Account'}
              </h3>
              <div className="mt-2 text-sm text-red-700">
                <p>
                  {isEditingSuperAdmin
                    ? 'SuperAdmin accounts cannot be modified for security reasons.'
                    : 'You cannot modify your own account. Please ask another administrator to make changes.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {errors.general && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{errors.general}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => handleChange('email', e.target.value)}
          error={errors.email}
          placeholder="user@example.com"
          required
          disabled={isEditingSuperAdmin || isEditingSelf}
        />

        <Input
          label="Username"
          value={formData.username}
          onChange={(e) => handleChange('username', e.target.value)}
          error={errors.username}
          placeholder="johndoe"
          required
          disabled={isEditingSuperAdmin || isEditingSelf}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="First Name"
          value={formData.firstName}
          onChange={(e) => handleChange('firstName', e.target.value)}
          error={errors.firstName}
          placeholder="John"
          required
          disabled={isEditingSuperAdmin || isEditingSelf}
        />

        <Input
          label="Last Name"
          value={formData.lastName}
          onChange={(e) => handleChange('lastName', e.target.value)}
          error={errors.lastName}
          placeholder="Doe"
          required
          disabled={isEditingSuperAdmin || isEditingSelf}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label={isEditing ? "New Password (leave blank to keep current)" : "Password"}
          type="password"
          value={formData.password}
          onChange={(e) => handleChange('password', e.target.value)}
          error={errors.password}
          placeholder="••••••••"
          required={!isEditing}
          disabled={isEditingSuperAdmin || isEditingSelf}
        />

        {roleOptions.length > 0 ? (
          <div className="space-y-2">
            <Select
              label="Role"
              value={formData.roleId}
              onChange={(e) => handleChange('roleId', e.target.value)}
              options={roleOptions}
              error={errors.roleId}
              placeholder="Select a role"
              required
              disabled={isEditingSuperAdmin || isEditingSelf}
            />
            <p className="text-xs text-gray-500">
              💡 As a {currentUser?.role}, you can create: {roleOptions.map(r => r.label).join(', ')}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">Role</label>
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ You don't have permission to assign any roles. Contact your administrator.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
          placeholder="+1 (555) 123-4567"
          helperText="Optional"
          disabled={isEditingSuperAdmin || isEditingSelf}
        />

        <Input
          label="Department"
          value={formData.department}
          onChange={(e) => handleChange('department', e.target.value)}
          placeholder="Engineering"
          helperText="Optional"
          disabled={isEditingSuperAdmin || isEditingSelf}
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          id="isActive"
          type="checkbox"
          checked={formData.isActive}
          onChange={(e) => handleChange('isActive', e.target.checked)}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
          disabled={isEditingSuperAdmin || isEditingSelf}
        />
        <label htmlFor="isActive" className={`text-sm ${isEditingSuperAdmin || isEditingSelf ? 'text-slate-400' : 'text-slate-700'}`}>
          User account is active
        </label>
      </div>

      <div className="flex justify-end space-x-3 pt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isEditing ? updateUserMutation.isPending : createUserMutation.isPending}
          disabled={isEditingSuperAdmin || isEditingSelf}
        >
          {isEditing ? 'Update User' : 'Create User'}
        </Button>
      </div>
    </form>
  );
}