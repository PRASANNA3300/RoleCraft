using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RoleMenuAPI.API.Attributes;
using RoleMenuAPI.Core.DTOs;
using RoleMenuAPI.Core.Entities;
using RoleMenuAPI.Core.Interfaces;
using System.Security.Claims;

namespace RoleMenuAPI.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MenuController : ControllerBase
{
    private readonly IMenuRepository _menuRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;

    public MenuController(
        IMenuRepository menuRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IUserRepository userRepository,
        IRoleRepository roleRepository)
    {
        _menuRepository = menuRepository;
        _permissionRepository = permissionRepository;
        _userRepository = userRepository;
        _roleRepository = roleRepository;
    }

    [HttpGet]
    public async Task<IActionResult> GetMenus()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var user = await _userRepository.GetByIdWithRoleAsync(userId);

        if (user == null)
        {
            return Unauthorized();
        }

        var menus = await _menuRepository.GetMenusByRoleIdAsync(user.RoleId);
        var menuDtos = menus.Select(m => new MenuDto
        {
            Id = m.Id,
            Name = m.Name,
            Route = m.Route,
            Icon = m.Icon,
            Order = m.Order
        }).ToList();

        return Ok(menuDtos);
    }

    [HttpGet("all")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetAllMenus()
    {
        var menus = await _menuRepository.GetAllAsync();
        var menuDtos = menus.Select(m => new MenuDto
        {
            Id = m.Id,
            Name = m.Name,
            Route = m.Route,
            Icon = m.Icon,
            Order = m.Order
        }).OrderBy(m => m.Order).ToList();

        return Ok(menuDtos);
    }

    [HttpGet("permissions")]
    public async Task<IActionResult> GetPermissions()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var user = await _userRepository.GetByIdWithRoleAsync(userId);
        
        if (user == null)
        {
            return Unauthorized();
        }

        var permissions = await _permissionRepository.GetPermissionsByRoleIdAsync(user.RoleId);
        var permissionDtos = permissions.Select(p => new PermissionDto
        {
            MenuId = p.MenuId,
            MenuName = p.Menu.Name,
            CanCreate = p.CanCreate,
            CanRead = p.CanRead,
            CanUpdate = p.CanUpdate,
            CanDelete = p.CanDelete
        }).ToList();

        return Ok(permissionDtos);
    }

    [HttpPost]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> CreateMenu([FromBody] CreateMenuDto createMenuDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            // Check if route already exists
            var existingMenus = await _menuRepository.GetAllAsync();
            if (existingMenus.Any(m => m.Route.ToLower() == createMenuDto.Route.ToLower()))
            {
                return BadRequest(new { message = "Route already exists" });
            }

            // If no order specified, set it to the next available order
            if (createMenuDto.Order == 0)
            {
                createMenuDto.Order = existingMenus.Any() ? existingMenus.Max(m => m.Order) + 1 : 1;
            }

            var menu = new Menu
            {
                Name = createMenuDto.Name,
                Route = createMenuDto.Route,
                Icon = createMenuDto.Icon,
                Order = createMenuDto.Order,
                IsActive = true
            };

            var createdMenu = await _menuRepository.CreateAsync(menu);

            // Create default permissions for all roles
            var roles = await _roleRepository.GetAllAsync();
            foreach (var role in roles)
            {
                var permission = new RoleMenuPermission
                {
                    RoleId = role.Id,
                    MenuId = createdMenu.Id,
                    CanCreate = role.Name == "SuperAdmin",
                    CanRead = true, // Default read access for all roles
                    CanUpdate = role.Name == "SuperAdmin" || role.Name == "Admin",
                    CanDelete = role.Name == "SuperAdmin"
                };

                await _permissionRepository.CreateAsync(permission);
            }

            var menuDto = new MenuDto
            {
                Id = createdMenu.Id,
                Name = createdMenu.Name,
                Route = createdMenu.Route,
                Icon = createdMenu.Icon,
                Order = createdMenu.Order,
                IsActive = createdMenu.IsActive,
                CreatedAt = createdMenu.CreatedAt
            };

            return CreatedAtAction(nameof(GetAllMenus), new { id = createdMenu.Id }, menuDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while creating the menu", error = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> UpdateMenu(int id, [FromBody] UpdateMenuDto updateMenuDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var existingMenu = await _menuRepository.GetByIdAsync(id);
            if (existingMenu == null)
            {
                return NotFound(new { message = "Menu not found" });
            }

            // Check if route already exists (excluding current menu)
            var existingMenus = await _menuRepository.GetAllAsync();
            if (existingMenus.Any(m => m.Id != id && m.Route.ToLower() == updateMenuDto.Route.ToLower()))
            {
                return BadRequest(new { message = "Route already exists" });
            }

            existingMenu.Name = updateMenuDto.Name;
            existingMenu.Route = updateMenuDto.Route;
            existingMenu.Icon = updateMenuDto.Icon;
            existingMenu.Order = updateMenuDto.Order;
            existingMenu.IsActive = updateMenuDto.IsActive;

            var updatedMenu = await _menuRepository.UpdateAsync(existingMenu);

            var menuDto = new MenuDto
            {
                Id = updatedMenu.Id,
                Name = updatedMenu.Name,
                Route = updatedMenu.Route,
                Icon = updatedMenu.Icon,
                Order = updatedMenu.Order,
                IsActive = updatedMenu.IsActive,
                CreatedAt = updatedMenu.CreatedAt
            };

            return Ok(menuDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating the menu", error = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> DeleteMenu(int id)
    {
        try
        {
            var existingMenu = await _menuRepository.GetByIdAsync(id);
            if (existingMenu == null)
            {
                return NotFound(new { message = "Menu not found" });
            }

            // Check if this is a core menu that shouldn't be deleted
            var coreMenus = new[] { "Dashboard", "Products", "Users", "Role Management" };
            if (coreMenus.Contains(existingMenu.Name))
            {
                return BadRequest(new { message = "Core system menus cannot be deleted" });
            }

            await _menuRepository.DeleteAsync(id);
            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while deleting the menu", error = ex.Message });
        }
    }

    [HttpPost("{menuId}/permissions")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> CreateMenuPermissions(int menuId, [FromBody] BulkPermissionDto bulkPermissionDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var menu = await _menuRepository.GetByIdAsync(menuId);
            if (menu == null)
            {
                return NotFound(new { message = "Menu not found" });
            }

            foreach (var rolePermission in bulkPermissionDto.RolePermissions)
            {
                var existingPermission = await _permissionRepository.GetPermissionAsync(rolePermission.RoleId, menuId);

                if (existingPermission != null)
                {
                    // Update existing permission
                    existingPermission.CanCreate = rolePermission.CanCreate;
                    existingPermission.CanRead = rolePermission.CanRead;
                    existingPermission.CanUpdate = rolePermission.CanUpdate;
                    existingPermission.CanDelete = rolePermission.CanDelete;
                    await _permissionRepository.UpdateAsync(existingPermission);
                }
                else
                {
                    // Create new permission
                    var permission = new RoleMenuPermission
                    {
                        RoleId = rolePermission.RoleId,
                        MenuId = menuId,
                        CanCreate = rolePermission.CanCreate,
                        CanRead = rolePermission.CanRead,
                        CanUpdate = rolePermission.CanUpdate,
                        CanDelete = rolePermission.CanDelete
                    };
                    await _permissionRepository.CreateAsync(permission);
                }
            }

            return Ok(new { message = "Permissions updated successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating permissions", error = ex.Message });
        }
    }

    [HttpGet("{menuId}/permissions")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetMenuPermissions(int menuId)
    {
        try
        {
            var menu = await _menuRepository.GetByIdAsync(menuId);
            if (menu == null)
            {
                return NotFound(new { message = "Menu not found" });
            }

            var roles = await _roleRepository.GetAllAsync();
            var permissions = new List<RolePermissionDto>();

            foreach (var role in roles)
            {
                var permission = await _permissionRepository.GetPermissionAsync(role.Id, menuId);
                permissions.Add(new RolePermissionDto
                {
                    RoleId = role.Id,
                    RoleName = role.Name,
                    CanCreate = permission?.CanCreate ?? false,
                    CanRead = permission?.CanRead ?? false,
                    CanUpdate = permission?.CanUpdate ?? false,
                    CanDelete = permission?.CanDelete ?? false
                });
            }

            return Ok(permissions);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving permissions", error = ex.Message });
        }
    }

    [HttpPut("{menuId}/permissions/{roleId}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> UpdateMenuPermission(int menuId, int roleId, [FromBody] UpdatePermissionDto updatePermissionDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var menu = await _menuRepository.GetByIdAsync(menuId);
            if (menu == null)
            {
                return NotFound(new { message = "Menu not found" });
            }

            var role = await _roleRepository.GetByIdAsync(roleId);
            if (role == null)
            {
                return NotFound(new { message = "Role not found" });
            }

            var permission = await _permissionRepository.GetPermissionAsync(roleId, menuId);

            if (permission == null)
            {
                // Create new permission
                permission = new RoleMenuPermission
                {
                    RoleId = roleId,
                    MenuId = menuId,
                    CanCreate = updatePermissionDto.CanCreate ?? false,
                    CanRead = updatePermissionDto.CanRead ?? false,
                    CanUpdate = updatePermissionDto.CanUpdate ?? false,
                    CanDelete = updatePermissionDto.CanDelete ?? false
                };
                await _permissionRepository.CreateAsync(permission);
            }
            else
            {
                // Update existing permission
                if (updatePermissionDto.CanCreate.HasValue) permission.CanCreate = updatePermissionDto.CanCreate.Value;
                if (updatePermissionDto.CanRead.HasValue) permission.CanRead = updatePermissionDto.CanRead.Value;
                if (updatePermissionDto.CanUpdate.HasValue) permission.CanUpdate = updatePermissionDto.CanUpdate.Value;
                if (updatePermissionDto.CanDelete.HasValue) permission.CanDelete = updatePermissionDto.CanDelete.Value;
                await _permissionRepository.UpdateAsync(permission);
            }

            return Ok(new { message = "Permission updated successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating permission", error = ex.Message });
        }
    }
}
