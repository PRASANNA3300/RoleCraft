using System.ComponentModel.DataAnnotations;

namespace RoleMenuAPI.Core.Entities;

public class Section
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(500)]
    public string Description { get; set; } = string.Empty;
    
    [Required]
    [StringLength(255)]
    public string Route { get; set; } = string.Empty;
    
    [StringLength(50)]
    public string Icon { get; set; } = string.Empty;
    
    public int Order { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    public int CreatedBy { get; set; }
    
    public int? UpdatedBy { get; set; }
    
    // Navigation properties
    public User CreatedByUser { get; set; } = null!;
    public User? UpdatedByUser { get; set; }
    
    // Each section will have a corresponding menu entry
    public int? MenuId { get; set; }
    public Menu? Menu { get; set; }
}
