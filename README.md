<<<<<<< HEAD
# Role Menu API & Frontend System

A comprehensive role-based access control (RBAC) system with complete authentication flow from Database → API → UI.

## 🚀 Features

### Backend (API)
- **JWT Authentication**: Secure token-based authentication with role claims
- **Role-Based Authorization**: Fine-grained permissions system with custom attributes
- **Dynamic Menu System**: Menu access based on user roles and permissions
- **CRUD Operations**: Full Create, Read, Update, Delete operations for Users and Products
- **Clean Architecture**: Separation of concerns with Domain, Infrastructure, and API layers
- **SQLite Database**: Lightweight database with EF Core migrations
- **Swagger UI**: Interactive API documentation

### Frontend (React)
- **React 19 + Vite + TypeScript**: Modern React setup with TypeScript
- **TailwindCSS**: Utility-first CSS framework
- **TanStack Query**: Data fetching and caching
- **Dynamic UI**: Components show/hide based on user permissions from API
- **JWT Token Management**: Automatic token handling and refresh
- **Role-Based Navigation**: Dynamic menu rendering based on user role

## 📁 Project Structure

```
Project Augment/
├── API/                                    # Backend API
│   ├── RoleMenuAPI.Core/                  # Domain entities, DTOs, interfaces
│   ├── RoleMenuAPI.Infrastructure/        # Data access, repositories, EF Core
│   ├── RoleMenuAPI.API/                   # Controllers, services, API config
│   └── RoleMenuAPI.sln                    # Solution file
└── Role_Menu/                             # Frontend React App
    ├── src/
    │   ├── components/                    # React components
    │   ├── contexts/                      # React contexts (Auth)
    │   ├── hooks/                         # Custom hooks
    │   ├── services/                      # API services
    │   └── types/                         # TypeScript types
    └── package.json
```

## 🔐 Authentication & Authorization

### Roles & Permissions Matrix

| Role       | Dashboard | Product | User | Create | Read | Update | Delete |
|------------|-----------|---------|------|--------|------|--------|--------|
| SuperAdmin | ✓         | ✓       | ✓    | ✓      | ✓    | ✓      | ✓      |
| Admin      | ✓         | ✓       | ✓    | ✓      | ✓    | ✓      | ❌     |
| Manager    | ✓         | ✓       | ✓    | ❌     | ✓    | ✓      | ❌     |
| Staff      | ✓         | ✓       | ✓    | ❌     | ✓    | ❌     | ❌     |
| Customer   | ✓         | ✓       | ✓    | ❌     | ✓    | ❌     | ❌     |

### Special Rules
- **Admin** can create Manager/Staff/Customer users (NOT SuperAdmin/Admin)
- **SuperAdmin** can create any user type
- All roles have read access to their assigned data
- Menu visibility is dynamically controlled by API permissions

## 🗄️ Database

- **Type**: SQLite
- **File**: `rolemenu.db` (auto-created)
- **Migrations**: Auto-applied on startup
- **Seeding**: Automatic on first run

### Seeded Data
- **5 Roles**: SuperAdmin, Admin, Manager, Staff, Customer
- **1 SuperAdmin User**: For initial access
- **10 Sample Products**: Various categories for testing
- **Menu Permissions**: All role-menu combinations configured

## 🔑 Default Credentials

**SuperAdmin Account:**
- **Email**: `superadmin@gmail.com`
- **Password**: `password`
- **Role**: SuperAdmin (Full access to everything)

## 🚀 Quick Start

### Prerequisites
- .NET 9 SDK
- Node.js 18+ and npm/yarn
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd "Project Augment"
```

### 2. Start Backend API
```bash
cd API
dotnet restore
dotnet run --project RoleMenuAPI.API
```

The API will start at: `https://localhost:5014` or `http://localhost:5014`

### 3. Start Frontend
```bash
cd Role_Menu
npm install
npm run dev
```

The frontend will start at: `http://localhost:5173`

### 4. Access the Application
1. Open browser to `http://localhost:5173`
2. Login with SuperAdmin credentials:
   - Email: `superadmin@gmail.com`
   - Password: `password`
3. Explore the dashboard, products, and user management

## 📋 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token (placeholder)

### Users
- `GET /api/user` - Get all users
- `GET /api/user/{id}` - Get user by ID
- `POST /api/user` - Create new user
- `PUT /api/user/{id}` - Update user
- `DELETE /api/user/{id}` - Delete user

### Products
- `GET /api/product` - Get all products
- `GET /api/product/{id}` - Get product by ID
- `POST /api/product` - Create new product
- `PUT /api/product/{id}` - Update product
- `DELETE /api/product/{id}` - Delete product

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard statistics

### Menus
- `GET /api/menu` - Get user's accessible menus

## 🔧 Configuration

### Backend Configuration (`appsettings.json`)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=rolemenu.db"
  },
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!",
    "Issuer": "RoleMenuAPI",
    "Audience": "RoleMenuAPI",
    "ExpiryInHours": "24"
  }
}
```

### Frontend Configuration
The frontend automatically connects to `http://localhost:5014/api` for the backend API.

## 🧪 Testing

### Test Authentication Flow
1. **Login**: Use SuperAdmin credentials to login
2. **Token Storage**: JWT token is stored in localStorage
3. **API Calls**: All API calls include Authorization header
4. **Role Verification**: Try accessing different features with different roles
5. **Logout**: Clear tokens and redirect to login

### Test Role-Based Access
1. **Create Users**: Create users with different roles
2. **Login as Different Roles**: Test permissions for each role
3. **UI Changes**: Verify UI shows/hides features based on role
4. **API Restrictions**: Verify API blocks unauthorized actions

## 🏗️ Architecture

### Backend Architecture
- **Clean Architecture**: Domain, Application, Infrastructure, API layers
- **Repository Pattern**: Data access abstraction
- **JWT Authentication**: Stateless authentication
- **Custom Authorization Attributes**: Role and permission-based access control
- **Entity Framework Core**: ORM with SQLite

### Frontend Architecture
- **Component-Based**: Reusable React components
- **Context API**: Global state management for authentication
- **Custom Hooks**: Reusable logic for API calls
- **TypeScript**: Type safety throughout the application
- **TanStack Query**: Server state management and caching

## 🔒 Security Features

- **Password Hashing**: SHA256 hashing for passwords
- **JWT Tokens**: Secure token-based authentication
- **Role-Based Authorization**: Fine-grained access control
- **CORS Configuration**: Cross-origin request handling
- **Input Validation**: Model validation on API endpoints
- **SQL Injection Protection**: EF Core parameterized queries

## 📝 Development Notes

### Adding New Roles
1. Add role to DataSeeder.cs
2. Configure permissions in DataSeeder.cs
3. Update frontend role types
4. Test all permission combinations

### Adding New Features
1. Create entities in Core project
2. Add repositories in Infrastructure
3. Create controllers in API project
4. Add authorization attributes
5. Update frontend components and hooks

## 🐛 Troubleshooting

### Common Issues
1. **Database not created**: Ensure API starts successfully to trigger seeding
2. **CORS errors**: Check API CORS configuration
3. **Authentication fails**: Verify JWT settings and token format
4. **Permission denied**: Check user role and menu permissions

### Logs
- Backend logs appear in console when running `dotnet run`
- Frontend logs appear in browser developer console
- Check network tab for API call details

## 📄 License

This project is for educational/demonstration purposes.
=======
# React 19 Admin Dashboard

A modern, role-based admin dashboard built with React 19, TypeScript, and TanStack Query. Features clean architecture, comprehensive CRUD operations, and production-ready code organization.

## 🚀 Features

- **Modern Tech Stack**: React 19, TypeScript, Vite, Tailwind CSS
- **Data Management**: TanStack Query for caching, optimistic updates, and synchronization
- **Authentication**: Context-based auth with JWT token management
- **Role-Based Access**: Granular permissions system (Admin, Manager, User)
- **Responsive Design**: Mobile-first approach with clean, professional UI
- **Feature Separation**: Clean architecture with organized file structure
- **CRUD Operations**: Complete Create, Read, Update, Delete functionality
- **Optimistic Updates**: Immediate UI feedback with automatic rollback on errors
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Type Safety**: Full TypeScript coverage for robust development

## 🏗️ Architecture

### Feature-Based Structure
```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Base UI components (Button, Input, Modal, etc.)
│   ├── auth/            # Authentication components
│   ├── layout/          # Layout components (Sidebar, Header, etc.)
│   ├── products/        # Product-specific components
│   └── users/           # User-specific components
├── contexts/            # React contexts (Auth)
├── hooks/               # Custom hooks for data fetching
├── lib/                 # Utilities (API client, permissions)
├── pages/               # Main application pages
├── types/               # TypeScript type definitions
└── App.tsx             # Main app component
```

### Permissions System
- **Admin**: Full access to all features
- **Manager**: Dashboard, Products (view/create/update), Users (view only)
- **User**: Dashboard and Products (view only)

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation
```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

### Environment Variables
Create a `.env` file with the following variables:

```env
# Backend API Configuration
VITE_API_BASE_URL=http://localhost:3001/api
VITE_APP_NAME="Admin Dashboard"
VITE_APP_VERSION="1.0.0"
VITE_NODE_ENV=development
```

## 📖 Usage

### Development
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linting
npm run lint
```

### Demo Credentials
Since this is a frontend-only demo, the API calls will fail. For a complete experience, implement a backend API that matches the expected endpoints.

**Demo Login Credentials:**
- **Admin**: admin@example.com / password
- **Manager**: manager@example.com / password  
- **User**: user@example.com / password

## 🔗 API Integration

The app expects a backend API with the following endpoints:

### Authentication
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `GET /auth/me` - Get current user
- `POST /auth/refresh` - Refresh access token

### Products
- `GET /products` - List products (with filtering)
- `GET /products/:id` - Get product by ID
- `POST /products` - Create new product
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product

### Users
- `GET /users` - List users (with filtering)
- `GET /users/:id` - Get user by ID
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

## 🎯 Key Features Explained

### TanStack Query Hooks
The app uses custom hooks for data management:

```typescript
// Products
const { data, isLoading, error } = useProducts(filters);
const createMutation = useCreateProduct();
const updateMutation = useUpdateProduct();
const deleteMutation = useDeleteProduct();

// Users
const { data, isLoading, error } = useUsers(filters);
const createMutation = useCreateUser();
const updateMutation = useUpdateUser();
const deleteMutation = useDeleteUser();
```

### Optimistic Updates
All mutations include optimistic updates for immediate user feedback:

```typescript
onSuccess: (newProduct) => {
  // Optimistic update: Add the new product to the cache
  queryClient.setQueryData<Product[]>([PRODUCTS_QUERY_KEY], (old) => {
    return old ? [newProduct, ...old] : [newProduct];
  });
  
  // Invalidate and refetch
  queryClient.invalidateQueries({ queryKey: [PRODUCTS_QUERY_KEY] });
}
```

### Role-Based Permissions
Components and routes are protected based on user permissions:

```typescript
{hasPermission(PERMISSIONS.CREATE_PRODUCTS) && (
  <Button onClick={() => setIsModalOpen(true)}>
    <Plus className="h-4 w-4 mr-2" />
    Add Product
  </Button>
)}
```

### Responsive Design
Built mobile-first with Tailwind CSS:
- Collapsible sidebar on mobile
- Responsive grids and layouts
- Touch-friendly interface elements

## 🔧 Customization

### Adding New Features
1. Create types in `src/types/`
2. Add API methods to `src/lib/api.ts`
3. Create custom hooks in `src/hooks/`
4. Build components in appropriate feature folders
5. Add routes to `src/App.tsx`
6. Update permissions in `src/lib/permissions.ts`

### Styling
The app uses Tailwind CSS with a consistent design system:
- Primary: Blue (#3B82F6)
- Secondary: Slate (#64748B)
- Success: Green (#10B981)
- Warning: Amber (#F59E0B)
- Error: Red (#EF4444)

### Environment Configuration
All configuration is handled through environment variables and can be customized per deployment environment.

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For questions or support, please open an issue on the GitHub repository.
>>>>>>> c895627be3ade77795cbdf2c0e0363c03009a734
