using Microsoft.EntityFrameworkCore;
using RoleMenuAPI.Core.Entities;
using RoleMenuAPI.Core.Interfaces;
using RoleMenuAPI.Infrastructure.Data;

namespace RoleMenuAPI.Infrastructure.Repositories;

public class SectionRepository : ISectionRepository
{
    private readonly ApplicationDbContext _context;

    public SectionRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<Section>> GetAllAsync()
    {
        return await _context.Sections
            .Include(s => s.CreatedByUser)
            .Include(s => s.UpdatedByUser)
            .Include(s => s.Menu)
            .OrderBy(s => s.Order)
            .ToListAsync();
    }

    public async Task<IEnumerable<Section>> GetActiveAsync()
    {
        return await _context.Sections
            .Include(s => s.CreatedByUser)
            .Include(s => s.UpdatedByUser)
            .Include(s => s.Menu)
            .Where(s => s.IsActive)
            .OrderBy(s => s.Order)
            .ToListAsync();
    }

    public async Task<Section?> GetByIdAsync(int id)
    {
        return await _context.Sections.FindAsync(id);
    }

    public async Task<Section?> GetByIdWithDetailsAsync(int id)
    {
        return await _context.Sections
            .Include(s => s.CreatedByUser)
            .Include(s => s.UpdatedByUser)
            .Include(s => s.Menu)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<Section> CreateAsync(Section section)
    {
        _context.Sections.Add(section);
        await _context.SaveChangesAsync();
        return section;
    }

    public async Task<Section> UpdateAsync(Section section)
    {
        section.UpdatedAt = DateTime.UtcNow;
        _context.Sections.Update(section);
        await _context.SaveChangesAsync();
        return section;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var section = await _context.Sections.FindAsync(id);
        if (section == null) return false;

        _context.Sections.Remove(section);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ExistsAsync(int id)
    {
        return await _context.Sections.AnyAsync(s => s.Id == id);
    }

    public async Task<bool> RouteExistsAsync(string route, int? excludeId = null)
    {
        var query = _context.Sections.Where(s => s.Route.ToLower() == route.ToLower());
        
        if (excludeId.HasValue)
        {
            query = query.Where(s => s.Id != excludeId.Value);
        }
        
        return await query.AnyAsync();
    }

    public async Task<bool> NameExistsAsync(string name, int? excludeId = null)
    {
        var query = _context.Sections.Where(s => s.Name.ToLower() == name.ToLower());
        
        if (excludeId.HasValue)
        {
            query = query.Where(s => s.Id != excludeId.Value);
        }
        
        return await query.AnyAsync();
    }

    public async Task<int> GetNextOrderAsync()
    {
        var maxOrder = await _context.Sections.MaxAsync(s => (int?)s.Order);
        return (maxOrder ?? 0) + 1;
    }
}
