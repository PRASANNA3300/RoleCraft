using System.ComponentModel.DataAnnotations;

namespace RoleMenuAPI.Core.Entities;

public class Product
{
    public int Id { get; set; }
    
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
    
    [Required]
    public decimal Price { get; set; }
    
    [StringLength(50)]
    public string SKU { get; set; } = string.Empty;
    
    public int Stock { get; set; }
    
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? UpdatedAt { get; set; }
    
    public int CreatedBy { get; set; }
    
    public int? UpdatedBy { get; set; }
}
