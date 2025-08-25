// API Configuration
const API_BASE_URL = 'http://localhost:5014/api';
const USE_MOCK_API = false; // Set to false when backend is ready - Using enhanced mock for now

// Get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

// API request helper with authentication
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getAuthToken();
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'An error occurred' }));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  // Handle 204 No Content responses
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
};

// Enhanced Mock Database - Persists data in localStorage to simulate real database behavior
const STORAGE_KEY = 'mock_sections_db';

// Initialize mock database from localStorage or default data
const initializeMockDatabase = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const data = JSON.parse(stored);
      return {
        sections: data.sections || [],
        nextId: data.nextId || 1
      };
    } catch (e) {
      console.warn('Failed to parse stored sections, using defaults');
    }
  }

  // Default sections for first time
  const defaultSections = [
    {
      id: 1,
      name: 'Dashboard',
      description: 'Main dashboard with overview and statistics',
      route: '/dashboard',
      icon: 'LayoutDashboard',
      order: 1,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    },
    {
      id: 2,
      name: 'Products',
      description: 'Product management and inventory',
      route: '/products',
      icon: 'Package',
      order: 2,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    },
    {
      id: 3,
      name: 'Users',
      description: 'User management and administration',
      route: '/users',
      icon: 'Users',
      order: 3,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    },
    {
      id: 4,
      name: 'Analytics',
      description: 'Analytics and reporting section',
      route: '/analytics',
      icon: 'BarChart3',
      order: 4,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    },
    {
      id: 5,
      name: 'Reports',
      description: 'Reporting and insights section',
      route: '/reports',
      icon: 'FileText',
      order: 5,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    },
    {
      id: 6,
      name: 'Role Management',
      description: 'Role and permission management',
      route: '/roles',
      icon: 'Shield',
      order: 6,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    },
    {
      id: 7,
      name: 'Section Management',
      description: 'Dynamic section management',
      route: '/sections',
      icon: 'Settings',
      order: 7,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      createdBy: 1,
      createdByName: 'SuperAdmin'
    }
  ];

  return {
    sections: defaultSections,
    nextId: 8
  };
};

// Initialize the database
let mockDatabase = initializeMockDatabase();

// Save database to localStorage
const saveMockDatabase = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mockDatabase));
  console.log('💾 Mock database saved to localStorage');
};

// Get sections array
const getMockSections = () => mockDatabase.sections;

// Get next ID and increment
const getNextMockId = () => {
  const id = mockDatabase.nextId;
  mockDatabase.nextId++;
  saveMockDatabase();
  return id;
};

// Mock API helper
const mockApiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const method = options.method || 'GET';

  const sections = getMockSections();

  console.log(`🔄 Mock API: ${method} ${endpoint}`);

  if (endpoint === '/section') {
    if (method === 'GET') {
      console.log(`📋 Returning ${sections.length} sections`);
      return sections as T;
    } else if (method === 'POST') {
      const data = JSON.parse(options.body as string);
      const newSection = {
        id: getNextMockId(),
        ...data,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdBy: 1,
        createdByName: 'SuperAdmin'
      };
      sections.push(newSection);
      saveMockDatabase();
      console.log(`✅ Created section: ${newSection.name} (ID: ${newSection.id})`);
      console.log(`📊 Total sections: ${sections.length}`);
      return newSection as T;
    }
  } else if (endpoint === '/section/active') {
    const activeSections = sections.filter(s => s.isActive);
    console.log(`📋 Returning ${activeSections.length} active sections`);
    return activeSections as T;
  } else if (endpoint.startsWith('/section/')) {
    const id = parseInt(endpoint.split('/')[2]);
    const sectionIndex = sections.findIndex(s => s.id === id);
    const section = sections[sectionIndex];

    if (method === 'GET') {
      if (!section) {
        console.log(`❌ Section not found: ID ${id}`);
        throw new Error('Section not found');
      }
      console.log(`📄 Returning section: ${section.name}`);
      return section as T;
    } else if (method === 'PUT') {
      if (!section) {
        console.log(`❌ Section not found for update: ID ${id}`);
        throw new Error('Section not found');
      }
      const data = JSON.parse(options.body as string);
      Object.assign(section, data, {
        updatedAt: new Date().toISOString(),
        updatedBy: 1,
        updatedByName: 'SuperAdmin'
      });
      saveMockDatabase();
      console.log(`✅ Updated section: ${section.name} (ID: ${id})`);
      return section as T;
    } else if (method === 'DELETE') {
      if (sectionIndex === -1) {
        console.log(`❌ Section not found for deletion: ID ${id}`);
        throw new Error('Section not found');
      }
      const deletedSection = sections[sectionIndex];
      sections.splice(sectionIndex, 1);
      saveMockDatabase();
      console.log(`🗑️ Deleted section: ${deletedSection.name} (ID: ${id})`);
      console.log(`📊 Remaining sections: ${sections.length}`);
      return {} as T;
    }
  }

  console.log(`❌ Mock API: Endpoint ${endpoint} not implemented`);
  throw new Error(`Mock API: Endpoint ${endpoint} not implemented`);
};

// Mock auth data
const mockAuthLogin = async (email: string, password: string) => {
  await new Promise(resolve => setTimeout(resolve, 500));

  if (password !== 'password') {
    throw new Error('Invalid credentials');
  }

  const mockResponse = {
    token: 'mock-jwt-token-' + Date.now(),
    user: {
      id: 1,
      username: 'superadmin',
      email: email,
      firstName: 'Super',
      lastName: 'Admin',
      role: 'SuperAdmin'
    },
    menus: [
      { id: 1, name: 'Dashboard', route: '/dashboard', icon: 'LayoutDashboard', order: 1 },
      { id: 2, name: 'Products', route: '/products', icon: 'Package', order: 2 },
      { id: 3, name: 'Users', route: '/users', icon: 'Users', order: 3 },
      { id: 4, name: 'Roles', route: '/roles', icon: 'Shield', order: 4 },
      { id: 5, name: 'Sections', route: '/sections', icon: 'Grid3X3', order: 5 }
    ],
    permissions: [
      { menuId: 1, menuName: 'Dashboard', canCreate: true, canRead: true, canUpdate: true, canDelete: true },
      { menuId: 2, menuName: 'Products', canCreate: true, canRead: true, canUpdate: true, canDelete: true },
      { menuId: 3, menuName: 'Users', canCreate: true, canRead: true, canUpdate: true, canDelete: true },
      { menuId: 4, menuName: 'Roles', canCreate: true, canRead: true, canUpdate: true, canDelete: true },
      { menuId: 5, menuName: 'Sections', canCreate: true, canRead: true, canUpdate: true, canDelete: true }
    ]
  };

  return mockResponse;
};

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = USE_MOCK_API ?
      await mockAuthLogin(email, password) :
      await apiRequest<{
        token: string;
        user: {
          id: number;
          username: string;
          email: string;
          firstName: string;
          lastName: string;
          role: string;
        };
        menus: Array<{
          id: number;
          name: string;
          route: string;
          icon: string;
          order: number;
        }>;
        permissions: Array<{
          menuId: number;
          menuName: string;
          canCreate: boolean;
          canRead: boolean;
          canUpdate: boolean;
          canDelete: boolean;
        }>;
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

    // Store token in localStorage
    localStorage.setItem('accessToken', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    localStorage.setItem('permissions', JSON.stringify(response.permissions));

    return response;
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    localStorage.removeItem('permissions');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  getPermissions: () => {
    const permissions = localStorage.getItem('permissions');
    return permissions ? JSON.parse(permissions) : [];
  },
};

// Products API
export const productsAPI = {
  getAll: () => apiRequest<any[]>('/product'),
  
  getById: (id: string) => apiRequest<any>(`/product/${id}`),
  
  create: (data: any) => apiRequest<{ message: string; data: any }>('/product', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  update: (id: string, data: any) => apiRequest<{ message: string; data: any }>(`/product/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  
  delete: (id: string) => apiRequest<{ message: string }>(`/product/${id}`, {
    method: 'DELETE',
  }),
};

// Users API
export const usersAPI = {
  getAll: () => apiRequest<any[]>('/user'),

  getById: (id: string) => apiRequest<any>(`/user/${id}`),

  create: (data: any) => apiRequest<any>('/user', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  update: (id: string, data: any) => apiRequest<any>(`/user/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  delete: (id: string) => apiRequest<{ message: string }>(`/user/${id}`, {
    method: 'DELETE',
  }),

  getRoles: () => apiRequest<any[]>('/user/roles'),
};

// Menus API
export const menusAPI = {
  getMenus: () => apiRequest<any[]>('/menu'),
  getPermissions: () => apiRequest<any[]>('/menu/permissions'),
};

// Sections API
export const sectionsAPI = {
  getAll: () => USE_MOCK_API ? mockApiRequest<any[]>('/section') : apiRequest<any[]>('/section'),

  getActive: () => USE_MOCK_API ? mockApiRequest<any[]>('/section/active') : apiRequest<any[]>('/section/active'),

  getById: (id: number) => USE_MOCK_API ? mockApiRequest<any>(`/section/${id}`) : apiRequest<any>(`/section/${id}`),

  create: (data: {
    name: string;
    description: string;
    route: string;
    icon: string;
    order: number;
  }) => USE_MOCK_API ? mockApiRequest<any>('/section', {
    method: 'POST',
    body: JSON.stringify(data),
  }) : apiRequest<any>('/section', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  update: (id: number, data: {
    name: string;
    description: string;
    route: string;
    icon: string;
    order: number;
    isActive: boolean;
  }) => USE_MOCK_API ? mockApiRequest<any>(`/section/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }) : apiRequest<any>(`/section/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),

  delete: (id: number) => USE_MOCK_API ? mockApiRequest<void>(`/section/${id}`, {
    method: 'DELETE',
  }) : apiRequest<void>(`/section/${id}`, {
    method: 'DELETE',
  }),
};

// Dashboard API
export const dashboardAPI = {
  getSummary: () => apiRequest<any>('/dashboard/summary'),
};
