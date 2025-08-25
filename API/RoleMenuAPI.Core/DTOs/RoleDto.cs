using System.ComponentModel.DataAnnotations;

namespace RoleMenuAPI.Core.DTOs;

public class RoleDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class CreateRoleDto
{
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(255)]
    public string Description { get; set; } = string.Empty;
}

public class UpdateRoleDto
{
    [Required]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;
    
    [StringLength(255)]
    public string Description { get; set; } = string.Empty;
    
    public bool IsActive { get; set; }
}
