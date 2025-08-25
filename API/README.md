# RoleMenuAPI - .NET 8 Web API with Clean Architecture

A complete .NET 8 Web API backend implementing Clean Architecture with JWT authentication, role-based authorization, and dynamic menu permissions.

## Features

- **Clean Architecture** with Core, Infrastructure, and API layers
- **JWT Token Authentication** with role-based authorization
- **Dynamic Role-Based Menu System** - All menus and permissions fetched from database
- **SQLite Database** with Entity Framework Core
- **Automatic Data Seeding** on startup
- **Swagger Documentation** for API testing

## Project Structure

```
API/
├── RoleMenuAPI.Core/           # Domain entities, DTOs, and interfaces
├── RoleMenuAPI.Infrastructure/ # Data access, repositories, and EF Core
├── RoleMenuAPI.API/           # Controllers, services, and API configuration
└── RoleMenuAPI.sln           # Solution file
```

## Default Roles and Permissions

| Role       | Dashboard | Product | User | Permissions |
|------------|-----------|---------|------|-------------|
| SuperAdmin | ✓         | ✓       | ✓    | Full CRUD   |
| Admin      | ✓         | ✓       | ✓    | Create, Read, Update |
| Manager    | ✓         | ✓       | ✓    | Read, Update |
| Staff      | ✓         | ✓       | ✓    | Read Only   |
| Customer   | ✓         | ✓       | ✓    | Read Only   |

## Default User

- **Email**: `superadmin@gmail.com`
- **Password**: `password`
- **Role**: SuperAdmin

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login (returns JWT token, user info, menus, and permissions)
- `POST /api/auth/refresh` - Refresh token (placeholder)

### Menus
- `GET /api/menu` - Get user's accessible menus
- `GET /api/menu/permissions` - Get user's menu permissions

### Products
- `GET /api/product` - Get all products
- `GET /api/product/{id}` - Get product by ID
- `POST /api/product` - Create new product (requires Create permission)
- `PUT /api/product/{id}` - Update product (requires Update permission)
- `DELETE /api/product/{id}` - Delete product (requires Delete permission)

### Users
- `GET /api/user` - Get all users
- `GET /api/user/{id}` - Get user by ID
- `POST /api/user` - Create new user (requires Create permission)
- `PUT /api/user/{id}` - Update user (requires Update permission)
- `DELETE /api/user/{id}` - Delete user (requires Delete permission)
- `GET /api/user/roles` - Get all available roles

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard summary data

## Running the API

1. Navigate to the API directory:
   ```bash
   cd API
   ```

2. Run the application:
   ```bash
   dotnet run --project RoleMenuAPI.API
   ```

3. The API will be available at: `http://localhost:5014`

4. Access Swagger documentation at: `http://localhost:5014/swagger`

## Testing the API

### 1. Login
```bash
curl -X POST "http://localhost:5014/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "superadmin@gmail.com",
    "password": "password"
  }'
```

### 2. Use the returned JWT token in subsequent requests:
```bash
curl -X GET "http://localhost:5014/api/menu" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Database

- **Type**: SQLite
- **File**: `rolemenu.db` (created automatically)
- **Migrations**: Automatically applied on startup
- **Seeding**: Automatic on first run

## Configuration

Key settings in `appsettings.json`:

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

## Frontend Integration

The API is designed to work with any frontend framework. The login endpoint returns:

```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "username": "superadmin",
    "email": "superadmin@gmail.com",
    "firstName": "Super",
    "lastName": "Admin",
    "role": "SuperAdmin"
  },
  "menus": [
    {
      "id": 1,
      "name": "Dashboard",
      "route": "/dashboard",
      "icon": "dashboard",
      "order": 1
    }
  ],
  "permissions": [
    {
      "menuId": 1,
      "menuName": "Dashboard",
      "canCreate": true,
      "canRead": true,
      "canUpdate": true,
      "canDelete": true
    }
  ]
}
```

This allows the frontend to dynamically build menus and control UI elements based on user permissions.
