using RoleMenuAPI.Core.Entities;

namespace RoleMenuAPI.Core.Interfaces;

public interface IRoleMenuPermissionRepository
{
    Task<IEnumerable<RoleMenuPermission>> GetPermissionsByRoleIdAsync(int roleId);
    Task<IEnumerable<RoleMenuPermission>> GetPermissionsByMenuIdAsync(int menuId);
    Task<RoleMenuPermission?> GetPermissionAsync(int roleId, int menuId);
    Task<IEnumerable<RoleMenuPermission>> GetAllAsync();
    Task<RoleMenuPermission> CreateAsync(RoleMenuPermission permission);
    Task<RoleMenuPermission> UpdateAsync(RoleMenuPermission permission);
    Task<bool> DeleteAsync(int id);
    Task<bool> HasPermissionAsync(int roleId, int menuId, string action);
}
