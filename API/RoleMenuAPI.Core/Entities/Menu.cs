using System.ComponentModel.DataAnnotations;

namespace RoleMenuAPI.Core.Entities;

public class Menu
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [StringLength(255)]
    public string Route { get; set; } = string.Empty;
    
    [StringLength(50)]
    public string Icon { get; set; } = string.Empty;
    
    public int Order { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public ICollection<RoleMenuPermission> RoleMenuPermissions { get; set; } = new List<RoleMenuPermission>();
}
