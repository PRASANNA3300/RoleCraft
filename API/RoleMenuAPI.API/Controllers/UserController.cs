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
public class UserController : ControllerBase
{
    private readonly IUserRepository _userRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IMenuRepository _menuRepository;
    private readonly IAuthService _authService;

    public UserController(
        IUserRepository userRepository,
        IRoleRepository roleRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IMenuRepository menuRepository,
        IAuthService authService)
    {
        _userRepository = userRepository;
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
        _menuRepository = menuRepository;
        _authService = authService;
    }

    [HttpGet]
    [PermissionAuthorize("User", "read")]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _userRepository.GetAllWithRolesAsync();
        var userDtos = users.Select(u => new UserListDto
        {
            Id = u.Id,
            Username = u.Username,
            Email = u.Email,
            FirstName = u.FirstName,
            LastName = u.LastName,
            Role = u.Role.Name,
            IsActive = u.IsActive,
            CreatedAt = u.CreatedAt
        }).ToList();

        return Ok(userDtos);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUser(int id)
    {
        if (!await HasPermissionAsync("read"))
        {
            return Forbid();
        }

        var user = await _userRepository.GetByIdWithRoleAsync(id);
        if (user == null)
        {
            return NotFound();
        }

        var userDto = new UserListDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Role = user.Role.Name,
            IsActive = user.IsActive,
            CreatedAt = user.CreatedAt
        };

        return Ok(userDto);
    }

    [HttpPost]
    [PermissionAuthorize("User", "create")]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserDto createUserDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        // Check if email already exists
        if (await _userRepository.EmailExistsAsync(createUserDto.Email))
        {
            return BadRequest(new { message = "Email already exists" });
        }

        // Check if username already exists
        if (await _userRepository.UsernameExistsAsync(createUserDto.Username))
        {
            return BadRequest(new { message = "Username already exists" });
        }

        // Check if role exists
        if (!await _roleRepository.ExistsAsync(createUserDto.RoleId))
        {
            return BadRequest(new { message = "Invalid role" });
        }

        // Role-based restrictions and SuperAdmin uniqueness
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
        var targetRole = await _roleRepository.GetByIdAsync(createUserDto.RoleId);

        if (targetRole == null)
        {
            return BadRequest(new { message = "Invalid role" });
        }

        // Prevent creating multiple SuperAdmins
        if (targetRole.Name == "SuperAdmin")
        {
            var existingSuperAdmins = await _userRepository.GetAllWithRolesAsync();
            if (existingSuperAdmins.Any(u => u.Role.Name == "SuperAdmin"))
            {
                return BadRequest(new { message = "Only one SuperAdmin can exist in the system" });
            }
        }

        // Role hierarchy validation
        if (!CanModifyRole(currentUserRole, "Customer", targetRole.Name)) // Using "Customer" as lowest level for creation check
        {
            return BadRequest(new { message = "You don't have permission to create users with this role" });
        }

        var user = new User
        {
            Username = createUserDto.Username,
            Email = createUserDto.Email,
            PasswordHash = _authService.HashPassword(createUserDto.Password),
            FirstName = createUserDto.FirstName,
            LastName = createUserDto.LastName,
            RoleId = createUserDto.RoleId,
            IsActive = true
        };

        var createdUser = await _userRepository.CreateAsync(user);
        var userWithRole = await _userRepository.GetByIdWithRoleAsync(createdUser.Id);
        
        var userDto = new UserListDto
        {
            Id = userWithRole!.Id,
            Username = userWithRole.Username,
            Email = userWithRole.Email,
            FirstName = userWithRole.FirstName,
            LastName = userWithRole.LastName,
            Role = userWithRole.Role.Name,
            IsActive = userWithRole.IsActive,
            CreatedAt = userWithRole.CreatedAt
        };

        return CreatedAtAction(nameof(GetUser), new { id = createdUser.Id }, userDto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserDto updateUserDto)
    {
        if (!await HasPermissionAsync("update"))
        {
            return Forbid();
        }

        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var user = await _userRepository.GetByIdWithRoleAsync(id);
        if (user == null)
        {
            return NotFound();
        }

        // Prevent updating your own account
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        if (id == currentUserId)
        {
            return BadRequest(new { message = "Cannot update your own account" });
        }

        // Prevent updating SuperAdmin account
        if (user.Role.Name == "SuperAdmin")
        {
            return BadRequest(new { message = "Cannot update SuperAdmin account" });
        }

        // Role hierarchy protection
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
        var targetRole = await _roleRepository.GetByIdAsync(updateUserDto.RoleId);

        if (!CanModifyRole(currentUserRole, user.Role.Name, targetRole?.Name))
        {
            return BadRequest(new { message = "You don't have permission to update this user or assign this role" });
        }

        // Check if email already exists (excluding current user)
        if (await _userRepository.EmailExistsAsync(updateUserDto.Email, id))
        {
            return BadRequest(new { message = "Email already exists" });
        }

        // Check if username already exists (excluding current user)
        if (await _userRepository.UsernameExistsAsync(updateUserDto.Username, id))
        {
            return BadRequest(new { message = "Username already exists" });
        }

        // Check if role exists
        if (!await _roleRepository.ExistsAsync(updateUserDto.RoleId))
        {
            return BadRequest(new { message = "Invalid role" });
        }

        user.Username = updateUserDto.Username;
        user.Email = updateUserDto.Email;
        user.FirstName = updateUserDto.FirstName;
        user.LastName = updateUserDto.LastName;
        user.RoleId = updateUserDto.RoleId;
        user.IsActive = updateUserDto.IsActive;

        var updatedUser = await _userRepository.UpdateAsync(user);
        var userWithRole = await _userRepository.GetByIdWithRoleAsync(updatedUser.Id);
        
        var userDto = new UserListDto
        {
            Id = userWithRole!.Id,
            Username = userWithRole.Username,
            Email = userWithRole.Email,
            FirstName = userWithRole.FirstName,
            LastName = userWithRole.LastName,
            Role = userWithRole.Role.Name,
            IsActive = userWithRole.IsActive,
            CreatedAt = userWithRole.CreatedAt
        };

        return Ok(userDto);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        if (!await HasPermissionAsync("delete"))
        {
            return Forbid();
        }

        var user = await _userRepository.GetByIdWithRoleAsync(id);
        if (user == null)
        {
            return NotFound();
        }

        // Prevent deleting your own account
        var currentUserId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        if (id == currentUserId)
        {
            return BadRequest(new { message = "Cannot delete your own account" });
        }

        // Prevent deleting SuperAdmin account
        if (user.Role.Name == "SuperAdmin")
        {
            return BadRequest(new { message = "Cannot delete SuperAdmin account" });
        }

        // Role hierarchy protection
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
        if (!CanModifyRole(currentUserRole, user.Role.Name, null))
        {
            return BadRequest(new { message = "You don't have permission to delete this user" });
        }

        await _userRepository.DeleteAsync(id);
        return NoContent();
    }

    [HttpGet("roles")]
    public async Task<IActionResult> GetRoles()
    {
        var roles = await _roleRepository.GetAllAsync();
        return Ok(roles);
    }

    private async Task<bool> HasPermissionAsync(string action)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
        var user = await _userRepository.GetByIdWithRoleAsync(userId);

        if (user == null) return false;

        var menus = await _menuRepository.GetAllAsync();
        var userMenu = menus.FirstOrDefault(m => m.Name == "User");

        if (userMenu == null) return false;

        return await _permissionRepository.HasPermissionAsync(user.RoleId, userMenu.Id, action);
    }

    private bool CanModifyRole(string? currentUserRole, string targetUserRole, string? newRole)
    {
        // Define role hierarchy levels (higher number = higher privilege)
        var roleHierarchy = new Dictionary<string, int>
        {
            { "Customer", 1 },
            { "Staff", 2 },
            { "Manager", 3 },
            { "Admin", 4 },
            { "SuperAdmin", 5 }
        };

        if (!roleHierarchy.TryGetValue(currentUserRole ?? "", out int currentLevel))
            return false;

        if (!roleHierarchy.TryGetValue(targetUserRole, out int targetLevel))
            return false;

        // Users can only modify accounts with lower roles than their own
        if (targetLevel >= currentLevel)
            return false;

        // If assigning a new role, check if current user can assign that role
        if (newRole != null)
        {
            if (!roleHierarchy.TryGetValue(newRole, out int newRoleLevel))
                return false;

            // Users can only assign roles lower than their own
            if (newRoleLevel >= currentLevel)
                return false;
        }

        return true;
    }
}
