namespace RoleMenuAPI.Core.DTOs;

public class DashboardSummaryDto
{
    public int TotalUsers { get; set; }
    public int TotalProducts { get; set; }
    public int ActiveUsers { get; set; }
    public int ActiveProducts { get; set; }
    public List<RecentActivityDto> RecentActivities { get; set; } = new();
    public List<ProductCategoryStatsDto> ProductCategoryStats { get; set; } = new();
}

public class RecentActivityDto
{
    public string Activity { get; set; } = string.Empty;
    public string User { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; }
}

public class ProductCategoryStatsDto
{
    public string Category { get; set; } = string.Empty;
    public int Count { get; set; }
    public decimal TotalValue { get; set; }
}
