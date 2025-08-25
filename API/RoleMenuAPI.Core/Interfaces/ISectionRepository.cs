using RoleMenuAPI.Core.Entities;

namespace RoleMenuAPI.Core.Interfaces;

public interface ISectionRepository
{
    Task<IEnumerable<Section>> GetAllAsync();
    Task<IEnumerable<Section>> GetActiveAsync();
    Task<Section?> GetByIdAsync(int id);
    Task<Section?> GetByIdWithDetailsAsync(int id);
    Task<Section> CreateAsync(Section section);
    Task<Section> UpdateAsync(Section section);
    Task<bool> DeleteAsync(int id);
    Task<bool> ExistsAsync(int id);
    Task<bool> RouteExistsAsync(string route, int? excludeId = null);
    Task<bool> NameExistsAsync(string name, int? excludeId = null);
    Task<int> GetNextOrderAsync();
}
