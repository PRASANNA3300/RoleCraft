using Microsoft.EntityFrameworkCore;
using RoleMenuAPI.Core.Entities;
using RoleMenuAPI.Core.Interfaces;
using RoleMenuAPI.Infrastructure.Data;

namespace RoleMenuAPI.Infrastructure.Repositories;

public class RoleMenuPermissionRepository : IRoleMenuPermissionRepository
{
    private readonly ApplicationDbContext _context;

    public RoleMenuPermissionRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<RoleMenuPermission>> GetPermissionsByRoleIdAsync(int roleId)
    {
        return await _context.RoleMenuPermissions
            .Include(rmp => rmp.Menu)
            .Where(rmp => rmp.RoleId == roleId)
            .ToListAsync();
    }

    public async Task<IEnumerable<RoleMenuPermission>> GetPermissionsByMenuIdAsync(int menuId)
    {
        return await _context.RoleMenuPermissions
            .Include(rmp => rmp.Role)
            .Where(rmp => rmp.MenuId == menuId)
            .ToListAsync();
    }

    public async Task<RoleMenuPermission?> GetPermissionAsync(int roleId, int menuId)
    {
        return await _context.RoleMenuPermissions
            .FirstOrDefaultAsync(rmp => rmp.RoleId == roleId && rmp.MenuId == menuId);
    }

    public async Task<IEnumerable<RoleMenuPermission>> GetAllAsync()
    {
        return await _context.RoleMenuPermissions
            .Include(rmp => rmp.Role)
            .Include(rmp => rmp.Menu)
            .ToListAsync();
    }

    public async Task<RoleMenuPermission> CreateAsync(RoleMenuPermission permission)
    {
        _context.RoleMenuPermissions.Add(permission);
        await _context.SaveChangesAsync();
        return permission;
    }

    public async Task<RoleMenuPermission> UpdateAsync(RoleMenuPermission permission)
    {
        _context.RoleMenuPermissions.Update(permission);
        await _context.SaveChangesAsync();
        return permission;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var permission = await _context.RoleMenuPermissions.FindAsync(id);
        if (permission == null) return false;

        _context.RoleMenuPermissions.Remove(permission);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> HasPermissionAsync(int roleId, int menuId, string action)
    {
        var permission = await GetPermissionAsync(roleId, menuId);
        if (permission == null) return false;

        return action.ToLower() switch
        {
            "create" => permission.CanCreate,
            "read" => permission.CanRead,
            "update" => permission.CanUpdate,
            "delete" => permission.CanDelete,
            _ => false
        };
    }
}
