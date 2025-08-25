export interface SectionTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'business' | 'management' | 'analytics' | 'system' | 'custom';
  suggestedRoute: string;
  defaultFields?: SectionField[];
  permissions?: {
    defaultCreate: boolean;
    defaultRead: boolean;
    defaultUpdate: boolean;
    defaultDelete: boolean;
  };
}

export interface SectionField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'textarea';
  required: boolean;
  options?: string[]; // For select fields
  placeholder?: string;
}

export const SECTION_TEMPLATES: SectionTemplate[] = [
  // Business Templates
  {
    id: 'customers',
    name: 'Customer Management',
    description: 'Manage customer information, contacts, and relationships',
    icon: '👥',
    category: 'business',
    suggestedRoute: '/customers',
    defaultFields: [
      { id: 'name', name: 'Customer Name', type: 'text', required: true, placeholder: 'Enter customer name' },
      { id: 'email', name: 'Email', type: 'text', required: true, placeholder: 'customer@example.com' },
      { id: 'phone', name: 'Phone', type: 'text', required: false, placeholder: '+1 (555) 123-4567' },
      { id: 'status', name: 'Status', type: 'select', required: true, options: ['Active', 'Inactive', 'Pending'] }
    ],
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  {
    id: 'orders',
    name: 'Order Management',
    description: 'Track and manage customer orders and fulfillment',
    icon: '🛒',
    category: 'business',
    suggestedRoute: '/orders',
    defaultFields: [
      { id: 'orderNumber', name: 'Order Number', type: 'text', required: true, placeholder: 'ORD-001' },
      { id: 'customer', name: 'Customer', type: 'text', required: true, placeholder: 'Customer name' },
      { id: 'amount', name: 'Total Amount', type: 'number', required: true, placeholder: '0.00' },
      { id: 'status', name: 'Status', type: 'select', required: true, options: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] },
      { id: 'orderDate', name: 'Order Date', type: 'date', required: true }
    ],
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  {
    id: 'inventory',
    name: 'Inventory Management',
    description: 'Track stock levels, manage products and suppliers',
    icon: '📦',
    category: 'business',
    suggestedRoute: '/inventory',
    defaultFields: [
      { id: 'sku', name: 'SKU', type: 'text', required: true, placeholder: 'PROD-001' },
      { id: 'productName', name: 'Product Name', type: 'text', required: true, placeholder: 'Product name' },
      { id: 'quantity', name: 'Quantity', type: 'number', required: true, placeholder: '0' },
      { id: 'price', name: 'Unit Price', type: 'number', required: true, placeholder: '0.00' },
      { id: 'category', name: 'Category', type: 'text', required: false, placeholder: 'Product category' }
    ],
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  
  // Management Templates
  {
    id: 'employees',
    name: 'Employee Management',
    description: 'Manage staff information, roles, and performance',
    icon: '👤',
    category: 'management',
    suggestedRoute: '/employees',
    defaultFields: [
      { id: 'employeeId', name: 'Employee ID', type: 'text', required: true, placeholder: 'EMP-001' },
      { id: 'fullName', name: 'Full Name', type: 'text', required: true, placeholder: 'John Doe' },
      { id: 'department', name: 'Department', type: 'select', required: true, options: ['HR', 'IT', 'Sales', 'Marketing', 'Finance'] },
      { id: 'position', name: 'Position', type: 'text', required: true, placeholder: 'Job title' },
      { id: 'hireDate', name: 'Hire Date', type: 'date', required: true },
      { id: 'active', name: 'Active', type: 'boolean', required: true }
    ],
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  {
    id: 'projects',
    name: 'Project Management',
    description: 'Track projects, tasks, and team collaboration',
    icon: '📋',
    category: 'management',
    suggestedRoute: '/projects',
    defaultFields: [
      { id: 'projectName', name: 'Project Name', type: 'text', required: true, placeholder: 'Project Alpha' },
      { id: 'description', name: 'Description', type: 'textarea', required: false, placeholder: 'Project description' },
      { id: 'status', name: 'Status', type: 'select', required: true, options: ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'] },
      { id: 'startDate', name: 'Start Date', type: 'date', required: true },
      { id: 'endDate', name: 'End Date', type: 'date', required: false },
      { id: 'budget', name: 'Budget', type: 'number', required: false, placeholder: '0.00' }
    ],
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  
  // Analytics Templates
  {
    id: 'reports',
    name: 'Reports & Analytics',
    description: 'Generate and view business reports and analytics',
    icon: '📊',
    category: 'analytics',
    suggestedRoute: '/reports',
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  {
    id: 'metrics',
    name: 'Key Metrics',
    description: 'Monitor important business metrics and KPIs',
    icon: '📈',
    category: 'analytics',
    suggestedRoute: '/metrics',
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  
  // System Templates
  {
    id: 'settings',
    name: 'System Settings',
    description: 'Configure application settings and preferences',
    icon: '⚙️',
    category: 'system',
    suggestedRoute: '/settings',
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  {
    id: 'notifications',
    name: 'Notifications',
    description: 'Manage system notifications and alerts',
    icon: '🔔',
    category: 'system',
    suggestedRoute: '/notifications',
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  },
  {
    id: 'audit-logs',
    name: 'Audit Logs',
    description: 'View system activity and audit trails',
    icon: '📄',
    category: 'system',
    suggestedRoute: '/audit-logs',
    permissions: { defaultCreate: false, defaultRead: true, defaultUpdate: false, defaultDelete: false }
  }
];

export const TEMPLATE_CATEGORIES = [
  { id: 'business', name: 'Business Operations', description: 'Customer, orders, inventory management' },
  { id: 'management', name: 'Team & Project Management', description: 'Employee, project, task management' },
  { id: 'analytics', name: 'Reports & Analytics', description: 'Data analysis and reporting tools' },
  { id: 'system', name: 'System Administration', description: 'Settings, logs, and system management' },
  { id: 'custom', name: 'Custom Section', description: 'Create a completely custom section' }
];
