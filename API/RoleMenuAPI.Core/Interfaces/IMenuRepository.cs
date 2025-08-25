using RoleMenuAPI.Core.Entities;

namespace RoleMenuAPI.Core.Interfaces;

public interface IMenuRepository
{
    Task<IEnumerable<Menu>> GetMenusByRoleIdAsync(int roleId);
    Task<IEnumerable<Menu>> GetAllAsync();
    Task<Menu?> GetByIdAsync(int id);
    Task<Menu> CreateAsync(Menu menu);
    Task<Menu> UpdateAsync(Menu menu);
    Task<bool> DeleteAsync(int id);
}
