using Microsoft.EntityFrameworkCore;
using RoleMenuAPI.Core.Entities;
using System.Security.Cryptography;
using System.Text;

namespace RoleMenuAPI.Infrastructure.Data;

public static class DataSeeder
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        // Ensure database is created and migrations are applied
        try
        {
            await context.Database.MigrateAsync();
        }
        catch (Exception ex)
        {
            // If migration fails due to existing tables, mark migration as applied
            if (ex.Message.Contains("already exists"))
            {
                try
                {
                    await context.Database.ExecuteSqlRawAsync(@"
                        INSERT INTO ""__EFMigrationsHistory"" (""MigrationId"", ""ProductVersion"")
                        VALUES ('20250820081156_InitialPostgreSQLMigration', '9.0.8')
                        ON CONFLICT (""MigrationId"") DO NOTHING;
                    ");
                }
                catch
                {
                    // Ignore if already exists
                }
            }
        }

        // Seed Roles
        if (!await context.Roles.AnyAsync())
        {
            var roles = new List<Role>
            {
                new() { Name = "SuperAdmin", Description = "Full system access", IsActive = true },
                new() { Name = "Admin", Description = "Administrative access", IsActive = true },
                new() { Name = "Manager", Description = "Management access", IsActive = true },
                new() { Name = "Staff", Description = "Staff access", IsActive = true },
                new() { Name = "Customer", Description = "Customer access", IsActive = true }
            };

            context.Roles.AddRange(roles);
            await context.SaveChangesAsync();
        }

        // Seed Menus
        if (!await context.Menus.AnyAsync())
        {
            var menus = new List<Menu>
            {
                new() { Name = "Dashboard", Route = "/dashboard", Icon = "dashboard", Order = 1, IsActive = true },
                new() { Name = "Product", Route = "/products", Icon = "inventory", Order = 2, IsActive = true },
                new() { Name = "User", Route = "/users", Icon = "people", Order = 3, IsActive = true }
            };

            context.Menus.AddRange(menus);
            await context.SaveChangesAsync();
        }

        // Seed Role Menu Permissions
        if (!await context.RoleMenuPermissions.AnyAsync())
        {
            var roles = await context.Roles.ToListAsync();
            var menus = await context.Menus.ToListAsync();

            var permissions = new List<RoleMenuPermission>();

            foreach (var role in roles)
            {
                foreach (var menu in menus)
                {
                    var permission = new RoleMenuPermission
                    {
                        RoleId = role.Id,
                        MenuId = menu.Id
                    };

                    // Set permissions based on role
                    switch (role.Name)
                    {
                        case "SuperAdmin":
                            permission.CanCreate = true;
                            permission.CanRead = true;
                            permission.CanUpdate = true;
                            permission.CanDelete = true;
                            break;
                        case "Admin":
                            permission.CanCreate = true;
                            permission.CanRead = true;
                            permission.CanUpdate = true;
                            permission.CanDelete = false;
                            break;
                        case "Manager":
                            permission.CanCreate = false;
                            permission.CanRead = true;
                            permission.CanUpdate = true;
                            permission.CanDelete = false;
                            break;
                        case "Staff":
                        case "Customer":
                            permission.CanCreate = false;
                            permission.CanRead = true;
                            permission.CanUpdate = false;
                            permission.CanDelete = false;
                            break;
                    }

                    permissions.Add(permission);
                }
            }

            context.RoleMenuPermissions.AddRange(permissions);
            await context.SaveChangesAsync();
        }

        // Seed Default Users
        if (!await context.Users.AnyAsync())
        {
            var roles = await context.Roles.ToListAsync();
            var superAdminRole = roles.First(r => r.Name == "SuperAdmin");
            var adminRole = roles.First(r => r.Name == "Admin");
            var managerRole = roles.First(r => r.Name == "Manager");
            var staffRole = roles.First(r => r.Name == "Staff");
            var customerRole = roles.First(r => r.Name == "Customer");

            var users = new List<User>
            {
                new User
                {
                    Username = "superadmin",
                    Email = "superadmin@gmail.com",
                    PasswordHash = HashPassword("password"),
                    FirstName = "Super",
                    LastName = "Admin",
                    RoleId = superAdminRole.Id,
                    IsActive = true
                },
                new User
                {
                    Username = "admin",
                    Email = "admin@gmail.com",
                    PasswordHash = HashPassword("password"),
                    FirstName = "System",
                    LastName = "Administrator",
                    RoleId = adminRole.Id,
                    IsActive = true
                },
                new User
                {
                    Username = "manager1",
                    Email = "manager@gmail.com",
                    PasswordHash = HashPassword("password"),
                    FirstName = "John",
                    LastName = "Manager",
                    RoleId = managerRole.Id,
                    IsActive = true
                },
                new User
                {
                    Username = "staff1",
                    Email = "staff@gmail.com",
                    PasswordHash = HashPassword("password"),
                    FirstName = "David",
                    LastName = "Brown",
                    RoleId = staffRole.Id,
                    IsActive = false // Inactive user for testing
                },
                new User
                {
                    Username = "customer1",
                    Email = "customer@gmail.com",
                    PasswordHash = HashPassword("password"),
                    FirstName = "Alice",
                    LastName = "Customer",
                    RoleId = customerRole.Id,
                    IsActive = true
                },
            };

            context.Users.AddRange(users);
            await context.SaveChangesAsync();
        }

        // Seed Sample Products
        if (!await context.Products.AnyAsync())
        {
            var superAdminUser = await context.Users.FirstAsync(u => u.Username == "superadmin");

            var products = new List<Product>
            {
                new() { Name = "Wireless Headphones", Description = "High-quality wireless headphones with noise cancellation", Price = 199.99m, SKU = "WH001", Stock = 50, Category = "Electronics", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Gaming Mouse", Description = "Precision gaming mouse with RGB lighting", Price = 79.99m, SKU = "GM002", Stock = 75, Category = "Electronics", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Mechanical Keyboard", Description = "Cherry MX switches mechanical keyboard", Price = 149.99m, SKU = "MK003", Stock = 30, Category = "Electronics", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "4K Monitor", Description = "27-inch 4K UHD monitor with HDR support", Price = 399.99m, SKU = "4K004", Stock = 20, Category = "Electronics", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Office Chair", Description = "Ergonomic office chair with lumbar support", Price = 299.99m, SKU = "OC005", Stock = 15, Category = "Furniture", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Standing Desk", Description = "Height-adjustable standing desk", Price = 599.99m, SKU = "SD006", Stock = 10, Category = "Furniture", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Coffee Maker", Description = "Programmable coffee maker with thermal carafe", Price = 129.99m, SKU = "CM007", Stock = 25, Category = "Appliances", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Bluetooth Speaker", Description = "Portable Bluetooth speaker with 360-degree sound", Price = 89.99m, SKU = "BS008", Stock = 40, Category = "Electronics", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Laptop Stand", Description = "Adjustable aluminum laptop stand", Price = 49.99m, SKU = "LS009", Stock = 60, Category = "Accessories", CreatedBy = superAdminUser.Id, IsActive = true },
                new() { Name = "Wireless Charger", Description = "Fast wireless charging pad for smartphones", Price = 39.99m, SKU = "WC010", Stock = 80, Category = "Electronics", CreatedBy = superAdminUser.Id, IsActive = true }
            };

            context.Products.AddRange(products);
            await context.SaveChangesAsync();
        }
    }

    private static string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }
}
