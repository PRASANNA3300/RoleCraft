namespace RoleMenuAPI.Core.Entities;

public class RoleMenuPermission
{
    public int Id { get; set; }
    
    public int RoleId { get; set; }
    
    public int MenuId { get; set; }
    
    public bool CanCreate { get; set; }
    
    public bool CanRead { get; set; }
    
    public bool CanUpdate { get; set; }
    
    public bool CanDelete { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation properties
    public Role Role { get; set; } = null!;
    public Menu Menu { get; set; } = null!;
}
