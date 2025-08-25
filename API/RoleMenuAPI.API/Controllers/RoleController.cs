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
public class RoleController : ControllerBase
{
    private readonly IRoleRepository _roleRepository;
    private readonly IMenuRepository _menuRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IUserRepository _userRepository;

    public RoleController(
        IRoleRepository roleRepository,
        IMenuRepository menuRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IUserRepository userRepository)
    {
        _roleRepository = roleRepository;
        _menuRepository = menuRepository;
        _permissionRepository = permissionRepository;
        _userRepository = userRepository;
    }

    [HttpGet]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetAllRoles()
    {
        var roles = await _roleRepository.GetAllAsync();
        var roleDtos = roles.Select(r => new RoleDto
        {
            Id = r.Id,
            Name = r.Name,
            Description = r.Description,
            IsActive = r.IsActive
        }).ToList();

        return Ok(roleDtos);
    }

    [HttpGet("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetRole(int id)
    {
        var role = await _roleRepository.GetByIdAsync(id);
        if (role == null)
        {
            return NotFound();
        }

        var roleDto = new RoleDto
        {
            Id = role.Id,
            Name = role.Name,
            Description = role.Description,
            IsActive = role.IsActive
        };

        return Ok(roleDto);
    }

    [HttpGet("{roleId}/permissions")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetRolePermissions(int roleId)
    {
        var permissions = await _permissionRepository.GetPermissionsByRoleIdAsync(roleId);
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

    [HttpPut("{roleId}/permissions/{menuId}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> UpdateRolePermission(int roleId, int menuId, [FromBody] UpdatePermissionDto updateDto)
    {
        try
        {
            // Check if role and menu exist
            var role = await _roleRepository.GetByIdAsync(roleId);
            if (role == null)
            {
                return NotFound("Role not found");
            }

            var menu = await _menuRepository.GetByIdAsync(menuId);
            if (menu == null)
            {
                return NotFound("Menu not found");
            }

            // Don't allow modifying SuperAdmin permissions
            if (role.Name == "SuperAdmin")
            {
                return BadRequest("Cannot modify SuperAdmin permissions");
            }

            // Get existing permission or create new one
            var existingPermissions = await _permissionRepository.GetPermissionsByRoleIdAsync(roleId);
            var permission = existingPermissions.FirstOrDefault(p => p.MenuId == menuId);

            if (permission == null)
            {
                // Create new permission
                permission = new Core.Entities.RoleMenuPermission
                {
                    RoleId = roleId,
                    MenuId = menuId,
                    CanCreate = updateDto.CanCreate ?? false,
                    CanRead = updateDto.CanRead ?? false,
                    CanUpdate = updateDto.CanUpdate ?? false,
                    CanDelete = updateDto.CanDelete ?? false
                };
                await _permissionRepository.CreateAsync(permission);
            }
            else
            {
                // Update existing permission
                if (updateDto.CanCreate.HasValue) permission.CanCreate = updateDto.CanCreate.Value;
                if (updateDto.CanRead.HasValue) permission.CanRead = updateDto.CanRead.Value;
                if (updateDto.CanUpdate.HasValue) permission.CanUpdate = updateDto.CanUpdate.Value;
                if (updateDto.CanDelete.HasValue) permission.CanDelete = updateDto.CanDelete.Value;
                
                await _permissionRepository.UpdateAsync(permission);
            }

            return Ok(new { message = "Permission updated successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating permission", error = ex.Message });
        }
    }

    [HttpPost]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> CreateRole([FromBody] CreateRoleDto createRoleDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            // Check if role name already exists
            var existingRoles = await _roleRepository.GetAllAsync();
            if (existingRoles.Any(r => r.Name.ToLower() == createRoleDto.Name.ToLower()))
            {
                return BadRequest(new { message = "Role name already exists" });
            }

            var role = new Core.Entities.Role
            {
                Name = createRoleDto.Name,
                Description = createRoleDto.Description,
                IsActive = true
            };

            var createdRole = await _roleRepository.CreateAsync(role);

            var roleDto = new RoleDto
            {
                Id = createdRole.Id,
                Name = createdRole.Name,
                Description = createdRole.Description,
                IsActive = createdRole.IsActive
            };

            return CreatedAtAction(nameof(GetRole), new { id = createdRole.Id }, roleDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while creating the role", error = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> UpdateRole(int id, [FromBody] UpdateRoleDto updateRoleDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var role = await _roleRepository.GetByIdAsync(id);
            if (role == null)
            {
                return NotFound();
            }

            // Don't allow modifying SuperAdmin role
            if (role.Name == "SuperAdmin")
            {
                return BadRequest("Cannot modify SuperAdmin role");
            }

            role.Name = updateRoleDto.Name;
            role.Description = updateRoleDto.Description;
            role.IsActive = updateRoleDto.IsActive;

            var updatedRole = await _roleRepository.UpdateAsync(role);

            var roleDto = new RoleDto
            {
                Id = updatedRole.Id,
                Name = updatedRole.Name,
                Description = updatedRole.Description,
                IsActive = updatedRole.IsActive
            };

            return Ok(roleDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating the role", error = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> DeleteRole(int id)
    {
        try
        {
            var role = await _roleRepository.GetByIdAsync(id);
            if (role == null)
            {
                return NotFound();
            }

            // Don't allow deleting SuperAdmin role
            if (role.Name == "SuperAdmin")
            {
                return BadRequest("Cannot delete SuperAdmin role");
            }

            // Check if any users are assigned to this role
            var users = await _userRepository.GetAllAsync();
            if (users.Any(u => u.RoleId == id))
            {
                return BadRequest("Cannot delete role that has assigned users");
            }

            await _roleRepository.DeleteAsync(id);
            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while deleting the role", error = ex.Message });
        }
    }
}
