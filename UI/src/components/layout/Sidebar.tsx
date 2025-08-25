import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  LayoutDashboard,
  Package,
  Users,
  LogOut,
  Settings,
  Menu,
  X,
  Shield,
  BarChart3,
  FileText,
  Grid3X3,
  Home,
  Star,
  Zap,
  Database,
  Globe,
  Layers,
  Monitor,
  PieChart,
  TrendingUp,
  Activity,
  Calendar,
  Clock,
  Folder,
  Archive,
  BookOpen,
  Briefcase,
  Camera,
  CreditCard,
  Download,
  Edit,
  Eye,
  Filter,
  Flag,
  Gift,
  Heart,
  Image,
  Inbox,
  Key,
  Lock,
  Mail,
  Map,
  MessageSquare,
  Music,
  Navigation,
  Paperclip,
  Phone,
  Play,
  Plus,
  Search,
  Send,
  Share,
  ShoppingCart,
  Tag,
  Target,
  Trash,
  Upload,
  Video,
  Wifi,
  Wrench
} from 'lucide-react';
import { PERMISSIONS } from '../../lib/permissions';
import { Button } from '../ui/Button';
import { useActiveSections } from '../../hooks/useSections';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

interface NavigationItem {
  id: number;
  name: string;
  href: string;
  icon: any;
  order: number;
  permission?: string;
  role?: string;
}

// Professional icon mapping for dynamic sections
const getIconComponent = (iconName: string) => {
  const iconMap: { [key: string]: any } = {
    // Core Navigation Icons
    'LayoutDashboard': LayoutDashboard,
    'Dashboard': LayoutDashboard,
    'Home': Home,
    'Monitor': Monitor,

    // Business & Commerce
    'Package': Package,
    'ShoppingCart': ShoppingCart,
    'CreditCard': CreditCard,
    'Briefcase': Briefcase,
    'Target': Target,
    'TrendingUp': TrendingUp,

    // User Management
    'Users': Users,
    'User': Users,
    'Shield': Shield,
    'Key': Key,
    'Lock': Lock,

    // Analytics & Reports
    'BarChart3': BarChart3,
    'PieChart': PieChart,
    'Activity': Activity,
    'TrendingUp': TrendingUp,
    'FileText': FileText,

    // System & Settings
    'Settings': Settings,
    'Wrench': Wrench,
    'Database': Database,
    'Globe': Globe,
    'Layers': Layers,
    'Grid3X3': Grid3X3,

    // Content & Media
    'BookOpen': BookOpen,
    'Image': Image,
    'Video': Video,
    'Music': Music,
    'Camera': Camera,
    'Archive': Archive,
    'Folder': Folder,

    // Communication
    'Mail': Mail,
    'MessageSquare': MessageSquare,
    'Phone': Phone,
    'Send': Send,
    'Share': Share,

    // Actions & Tools
    'Edit': Edit,
    'Eye': Eye,
    'Search': Search,
    'Filter': Filter,
    'Plus': Plus,
    'Download': Download,
    'Upload': Upload,
    'Trash': Trash,
    'Paperclip': Paperclip,

    // Time & Calendar
    'Calendar': Calendar,
    'Clock': Clock,

    // Status & Indicators
    'Star': Star,
    'Flag': Flag,
    'Heart': Heart,
    'Gift': Gift,
    'Tag': Tag,

    // Navigation & Location
    'Navigation': Navigation,
    'Map': Map,
    'Wifi': Wifi,

    // Media Controls
    'Play': Play,

    // Misc
    'Zap': Zap,
    'Inbox': Inbox,
  };

  return iconMap[iconName] || Settings; // Default to Settings icon if not found
};

export function Sidebar({ isOpen, onToggle }: SidebarProps) {
  const { user, logout, hasPermission } = useAuth();
  const location = useLocation();
  const { data: sections = [], isLoading } = useActiveSections();



  // Core navigation items that should always be available
  const staticNavigation: NavigationItem[] = [
    {
      id: 1,
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
      order: 10, // Lower order = higher priority
      permission: PERMISSIONS.VIEW_DASHBOARD
    },
    {
      id: 2,
      name: 'Products',
      href: '/products',
      icon: Package,
      order: 20,
      permission: PERMISSIONS.VIEW_PRODUCTS
    },
    {
      id: 3,
      name: 'Users',
      href: '/users',
      icon: Users,
      order: 30,
      permission: PERMISSIONS.VIEW_USERS
    },
    {
      id: 4,
      name: 'Roles',
      href: '/roles',
      icon: Shield,
      order: 90, // Admin sections at the end
      role: 'superadmin'
    },
    {
      id: 5,
      name: 'Sections',
      href: '/sections',
      icon: Grid3X3,
      order: 100, // Admin sections at the end
      role: 'superadmin'
    }
  ];

  // Convert sections from database to navigation items
  const dynamicNavigation: NavigationItem[] = useMemo(() => {
    if (isLoading || sections.length === 0) {
      return [];
    }

    return sections
      .map((section: any) => ({
        id: section.id,
        name: section.name,
        href: section.route,
        icon: getIconComponent(section.icon),
        order: section.order,
        // Apply role-based filtering for admin sections
        role: (section.route === '/roles' || section.route === '/sections') ? 'superadmin' : undefined,
        // Apply permission-based filtering for core sections
        permission: section.route === '/dashboard' ? PERMISSIONS.VIEW_DASHBOARD :
                   section.route === '/products' ? PERMISSIONS.VIEW_PRODUCTS :
                   section.route === '/users' ? PERMISSIONS.VIEW_USERS :
                   undefined
      }))
      .sort((a, b) => a.order - b.order); // Sort by order
  }, [sections, isLoading]);

  // Combine static navigation with dynamic sections, avoiding duplicates
  const allNavigation: NavigationItem[] = useMemo(() => {
    const staticRoutes = staticNavigation.map(item => item.href);

    // Filter out dynamic sections that duplicate static routes
    const uniqueDynamicNavigation = dynamicNavigation.filter(
      item => !staticRoutes.includes(item.href)
    );

    // Combine static navigation with unique dynamic sections
    const combined = [...staticNavigation, ...uniqueDynamicNavigation];

    // Sort by order
    return combined.sort((a, b) => a.order - b.order);
  }, [dynamicNavigation]);

  const filteredNavigation = allNavigation.filter(item => {
    // Check role-based access first (for admin sections)
    if (item.role) {
      return user?.role === item.role;
    }
    // Check permission-based access for core sections
    if (item.permission) {
      return hasPermission(item.permission);
    }
    // For other dynamic sections, allow access if user can view dashboard
    return hasPermission('dashboard.view');
  });

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-600 bg-opacity-75 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        lg:translate-x-0 lg:static lg:inset-0 lg:transform-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-6 bg-slate-50 border-b border-slate-200">
            <h1 className="text-xl font-semibold text-slate-900">
              {import.meta.env.VITE_APP_NAME}
            </h1>
            <button
              onClick={onToggle}
              className="lg:hidden p-1 rounded-md hover:bg-slate-200 transition-colors"
            >
              <X className="h-5 w-5 text-slate-600" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-slate-500">Loading sections...</span>
              </div>
            ) : filteredNavigation.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-slate-500">No navigation items available</p>
                <p className="text-xs text-slate-400 mt-1">Check your permissions or login status</p>
              </div>
            ) : (
              filteredNavigation.map((item) => {
                return (
                  <NavLink
                    key={`${item.id}-${item.name}`} // Use unique key with ID
                    to={item.href}
                    className={({ isActive: navLinkActive }) => `
                      flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      ${navLinkActive
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }
                    `}
                    onClick={() => {
                      // Close mobile sidebar when navigating
                      if (window.innerWidth < 1024) {
                        onToggle();
                      }
                    }}
                  >
                    {({ isActive: navLinkActive }) => (
                      <>
                        <item.icon className={`mr-3 h-5 w-5 ${navLinkActive ? 'text-blue-700' : 'text-slate-400'}`} />
                        {item.name}
                      </>
                    )}
                  </NavLink>
                );
              })
            )}
          </nav>

          {/* User info and logout */}
          <div className="p-4 border-t border-slate-200">
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-700">
                    {user?.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}