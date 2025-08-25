using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using RoleMenuAPI.Core.Interfaces;
using System.Security.Claims;

namespace RoleMenuAPI.API.Attributes;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
public class PermissionAuthorizeAttribute : Attribute, IAsyncAuthorizationFilter
{
    private readonly string _menuName;
    private readonly string _action;

    public PermissionAuthorizeAttribute(string menuName, string action)
    {
        _menuName = menuName;
        _action = action;
    }

    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        // Check if user is authenticated
        if (!context.HttpContext.User.Identity?.IsAuthenticated ?? true)
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        // Get required services
        var userRepository = context.HttpContext.RequestServices.GetService<IUserRepository>();
        var menuRepository = context.HttpContext.RequestServices.GetService<IMenuRepository>();
        var permissionRepository = context.HttpContext.RequestServices.GetService<IRoleMenuPermissionRepository>();

        if (userRepository == null || menuRepository == null || permissionRepository == null)
        {
            context.Result = new StatusCodeResult(500);
            return;
        }

        // Get user ID from claims
        var userIdClaim = context.HttpContext.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out int userId))
        {
            context.Result = new ForbidResult();
            return;
        }

        try
        {
            // Get user with role
            var user = await userRepository.GetByIdWithRoleAsync(userId);
            if (user == null)
            {
                context.Result = new ForbidResult();
                return;
            }

            // SuperAdmin has access to everything - bypass permission checks
            if (user.Role.Name == "SuperAdmin")
            {
                return; // Allow access
            }

            // Get menu
            var menus = await menuRepository.GetAllAsync();
            var menu = menus.FirstOrDefault(m => m.Name == _menuName);
            if (menu == null)
            {
                context.Result = new ForbidResult();
                return;
            }

            // Check permission for non-SuperAdmin users
            var hasPermission = await permissionRepository.HasPermissionAsync(user.RoleId, menu.Id, _action);
            if (!hasPermission)
            {
                context.Result = new ForbidResult();
                return;
            }
        }
        catch
        {
            context.Result = new StatusCodeResult(500);
        }
    }
}
