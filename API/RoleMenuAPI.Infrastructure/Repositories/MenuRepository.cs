using Microsoft.EntityFrameworkCore;
using RoleMenuAPI.Core.Entities;
using RoleMenuAPI.Core.Interfaces;
using RoleMenuAPI.Infrastructure.Data;

namespace RoleMenuAPI.Infrastructure.Repositories;

public class MenuRepository : IMenuRepository
{
    private readonly ApplicationDbContext _context;

    public MenuRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Menu>> GetMenusByRoleIdAsync(int roleId)
    {
        return await _context.Menus
            .Where(m => m.IsActive && 
                       m.RoleMenuPermissions.Any(rmp => rmp.RoleId == roleId && rmp.CanRead))
            .OrderBy(m => m.Order)
            .ToListAsync();
    }

    public async Task<IEnumerable<Menu>> GetAllAsync()
    {
        return await _context.Menus
            .OrderBy(m => m.Order)
            .ToListAsync();
    }

    public async Task<Menu?> GetByIdAsync(int id)
    {
        return await _context.Menus.FindAsync(id);
    }

    public async Task<Menu> CreateAsync(Menu menu)
    {
        _context.Menus.Add(menu);
        await _context.SaveChangesAsync();
        return menu;
    }

    public async Task<Menu> UpdateAsync(Menu menu)
    {
        _context.Menus.Update(menu);
        await _context.SaveChangesAsync();
        return menu;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var menu = await _context.Menus.FindAsync(id);
        if (menu == null) return false;

        _context.Menus.Remove(menu);
        await _context.SaveChangesAsync();
        return true;
    }
}
