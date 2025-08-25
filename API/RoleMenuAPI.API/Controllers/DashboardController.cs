using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RoleMenuAPI.API.Attributes;
using RoleMenuAPI.Core.DTOs;
using RoleMenuAPI.Core.Interfaces;
using System.Security.Claims;

namespace RoleMenuAPI.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly IUserRepository _userRepository;
    private readonly IProductRepository _productRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IMenuRepository _menuRepository;

    public DashboardController(
        IUserRepository userRepository,
        IProductRepository productRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IMenuRepository menuRepository)
    {
        _userRepository = userRepository;
        _productRepository = productRepository;
        _permissionRepository = permissionRepository;
        _menuRepository = menuRepository;
    }

    [HttpGet("summary")]
    [PermissionAuthorize("Dashboard", "read")]
    public async Task<IActionResult> GetDashboardSummary()
    {

        var totalUsers = (await _userRepository.GetAllAsync()).Count();
        var activeUsers = (await _userRepository.GetAllAsync()).Count(u => u.IsActive);
        var totalProducts = await _productRepository.GetTotalCountAsync();
        var activeProducts = await _productRepository.GetActiveCountAsync();

        // Get recent activities (simplified)
        var recentActivities = new List<RecentActivityDto>
        {
            new() { Activity = "User logged in", User = "Admin", Timestamp = DateTime.UtcNow.AddMinutes(-5) },
            new() { Activity = "Product created", User = "Manager", Timestamp = DateTime.UtcNow.AddMinutes(-15) },
            new() { Activity = "User updated", User = "Admin", Timestamp = DateTime.UtcNow.AddMinutes(-30) }
        };

        // Get product category stats
        var products = await _productRepository.GetAllAsync();
        var categoryStats = products
            .Where(p => !string.IsNullOrEmpty(p.Category))
            .GroupBy(p => p.Category)
            .Select(g => new ProductCategoryStatsDto
            {
                Category = g.Key,
                Count = g.Count(),
                TotalValue = g.Sum(p => p.Price * p.Stock)
            })
            .ToList();

        var dashboardSummary = new DashboardSummaryDto
        {
            TotalUsers = totalUsers,
            ActiveUsers = activeUsers,
            TotalProducts = totalProducts,
            ActiveProducts = activeProducts,
            RecentActivities = recentActivities,
            ProductCategoryStats = categoryStats
        };

        return Ok(dashboardSummary);
    }
}
