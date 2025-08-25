using System.ComponentModel.DataAnnotations;

namespace RoleMenuAPI.Core.DTOs;

public class ProductDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string SKU { get; set; } = string.Empty;
    public int Stock { get; set; }
    public string Category { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}

public class CreateProductDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
    
    [Required]
    [Range(0.01, double.MaxValue)]
    public decimal Price { get; set; }
    
    [StringLength(50)]
    public string SKU { get; set; } = string.Empty;
    
    [Range(0, int.MaxValue)]
    public int Stock { get; set; }
    
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;
}

public class UpdateProductDto
{
    [Required]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(1000)]
    public string Description { get; set; } = string.Empty;
    
    [Required]
    [Range(0.01, double.MaxValue)]
    public decimal Price { get; set; }
    
    [StringLength(50)]
    public string SKU { get; set; } = string.Empty;
    
    [Range(0, int.MaxValue)]
    public int Stock { get; set; }
    
    [StringLength(100)]
    public string Category { get; set; } = string.Empty;
    
    public bool IsActive { get; set; } = true;
}
