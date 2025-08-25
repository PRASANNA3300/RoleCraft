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
public class SectionController : ControllerBase
{
    private readonly ISectionRepository _sectionRepository;
    private readonly IMenuRepository _menuRepository;
    private readonly IRoleRepository _roleRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IUserRepository _userRepository;

    public SectionController(
        ISectionRepository sectionRepository,
        IMenuRepository menuRepository,
        IRoleRepository roleRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IUserRepository userRepository)
    {
        _sectionRepository = sectionRepository;
        _menuRepository = menuRepository;
        _roleRepository = roleRepository;
        _permissionRepository = permissionRepository;
        _userRepository = userRepository;
    }

    [HttpGet]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetSections()
    {
        try
        {
            var sections = await _sectionRepository.GetAllAsync();
            var sectionDtos = sections.Select(s => new SectionDto
            {
                Id = s.Id,
                Name = s.Name,
                Description = s.Description,
                Route = s.Route,
                Icon = s.Icon,
                Order = s.Order,
                IsActive = s.IsActive,
                CreatedAt = s.CreatedAt,
                UpdatedAt = s.UpdatedAt,
                CreatedBy = s.CreatedBy,
                UpdatedBy = s.UpdatedBy,
                CreatedByName = s.CreatedByUser?.Username ?? "Unknown",
                UpdatedByName = s.UpdatedByUser?.Username,
                MenuId = s.MenuId
            }).ToList();

            return Ok(sectionDtos);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving sections", error = ex.Message });
        }
    }

    [HttpGet("active")]
    public async Task<IActionResult> GetActiveSections()
    {
        try
        {
            var sections = await _sectionRepository.GetActiveAsync();
            var sectionDtos = sections.Select(s => new SectionDto
            {
                Id = s.Id,
                Name = s.Name,
                Description = s.Description,
                Route = s.Route,
                Icon = s.Icon,
                Order = s.Order,
                IsActive = s.IsActive,
                CreatedAt = s.CreatedAt,
                MenuId = s.MenuId
            }).ToList();

            return Ok(sectionDtos);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving active sections", error = ex.Message });
        }
    }

    [HttpGet("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> GetSection(int id)
    {
        try
        {
            var section = await _sectionRepository.GetByIdWithDetailsAsync(id);
            if (section == null)
            {
                return NotFound(new { message = "Section not found" });
            }

            var sectionDto = new SectionDto
            {
                Id = section.Id,
                Name = section.Name,
                Description = section.Description,
                Route = section.Route,
                Icon = section.Icon,
                Order = section.Order,
                IsActive = section.IsActive,
                CreatedAt = section.CreatedAt,
                UpdatedAt = section.UpdatedAt,
                CreatedBy = section.CreatedBy,
                UpdatedBy = section.UpdatedBy,
                CreatedByName = section.CreatedByUser?.Username ?? "Unknown",
                UpdatedByName = section.UpdatedByUser?.Username,
                MenuId = section.MenuId
            };

            return Ok(sectionDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while retrieving the section", error = ex.Message });
        }
    }

    [HttpPost]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> CreateSection([FromBody] CreateSectionDto createSectionDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            // Check if route already exists
            if (await _sectionRepository.RouteExistsAsync(createSectionDto.Route))
            {
                return BadRequest(new { message = "Route already exists" });
            }

            // Check if name already exists
            if (await _sectionRepository.NameExistsAsync(createSectionDto.Name))
            {
                return BadRequest(new { message = "Section name already exists" });
            }

            // If no order specified, set it to the next available order
            if (createSectionDto.Order == 0)
            {
                createSectionDto.Order = await _sectionRepository.GetNextOrderAsync();
            }

            // Create the section
            var section = new Section
            {
                Name = createSectionDto.Name,
                Description = createSectionDto.Description,
                Route = createSectionDto.Route,
                Icon = createSectionDto.Icon,
                Order = createSectionDto.Order,
                IsActive = true,
                CreatedBy = userId
            };

            var createdSection = await _sectionRepository.CreateAsync(section);

            // Create corresponding menu entry
            var menu = new Menu
            {
                Name = createdSection.Name,
                Route = createdSection.Route,
                Icon = createdSection.Icon,
                Order = createdSection.Order,
                IsActive = true
            };

            var createdMenu = await _menuRepository.CreateAsync(menu);

            // Update section with menu reference
            createdSection.MenuId = createdMenu.Id;
            await _sectionRepository.UpdateAsync(createdSection);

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

            var sectionDto = new SectionDto
            {
                Id = createdSection.Id,
                Name = createdSection.Name,
                Description = createdSection.Description,
                Route = createdSection.Route,
                Icon = createdSection.Icon,
                Order = createdSection.Order,
                IsActive = createdSection.IsActive,
                CreatedAt = createdSection.CreatedAt,
                CreatedBy = createdSection.CreatedBy,
                MenuId = createdSection.MenuId
            };

            return CreatedAtAction(nameof(GetSection), new { id = createdSection.Id }, sectionDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while creating the section", error = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> UpdateSection(int id, [FromBody] UpdateSectionDto updateSectionDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        try
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var existingSection = await _sectionRepository.GetByIdWithDetailsAsync(id);

            if (existingSection == null)
            {
                return NotFound(new { message = "Section not found" });
            }

            // Check if route already exists (excluding current section)
            if (await _sectionRepository.RouteExistsAsync(updateSectionDto.Route, id))
            {
                return BadRequest(new { message = "Route already exists" });
            }

            // Check if name already exists (excluding current section)
            if (await _sectionRepository.NameExistsAsync(updateSectionDto.Name, id))
            {
                return BadRequest(new { message = "Section name already exists" });
            }

            // Update section
            existingSection.Name = updateSectionDto.Name;
            existingSection.Description = updateSectionDto.Description;
            existingSection.Route = updateSectionDto.Route;
            existingSection.Icon = updateSectionDto.Icon;
            existingSection.Order = updateSectionDto.Order;
            existingSection.IsActive = updateSectionDto.IsActive;
            existingSection.UpdatedBy = userId;

            var updatedSection = await _sectionRepository.UpdateAsync(existingSection);

            // Update corresponding menu entry if it exists
            if (existingSection.MenuId.HasValue)
            {
                var menu = await _menuRepository.GetByIdAsync(existingSection.MenuId.Value);
                if (menu != null)
                {
                    menu.Name = updatedSection.Name;
                    menu.Route = updatedSection.Route;
                    menu.Icon = updatedSection.Icon;
                    menu.Order = updatedSection.Order;
                    menu.IsActive = updatedSection.IsActive;
                    await _menuRepository.UpdateAsync(menu);
                }
            }

            var sectionDto = new SectionDto
            {
                Id = updatedSection.Id,
                Name = updatedSection.Name,
                Description = updatedSection.Description,
                Route = updatedSection.Route,
                Icon = updatedSection.Icon,
                Order = updatedSection.Order,
                IsActive = updatedSection.IsActive,
                CreatedAt = updatedSection.CreatedAt,
                UpdatedAt = updatedSection.UpdatedAt,
                CreatedBy = updatedSection.CreatedBy,
                UpdatedBy = updatedSection.UpdatedBy,
                MenuId = updatedSection.MenuId
            };

            return Ok(sectionDto);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while updating the section", error = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [RoleAuthorize("SuperAdmin")]
    public async Task<IActionResult> DeleteSection(int id)
    {
        try
        {
            var existingSection = await _sectionRepository.GetByIdWithDetailsAsync(id);
            if (existingSection == null)
            {
                return NotFound(new { message = "Section not found" });
            }

            // Delete corresponding menu entry and its permissions if it exists
            if (existingSection.MenuId.HasValue)
            {
                // Delete menu permissions first
                var permissions = await _permissionRepository.GetPermissionsByMenuIdAsync(existingSection.MenuId.Value);
                foreach (var permission in permissions)
                {
                    await _permissionRepository.DeleteAsync(permission.Id);
                }

                // Delete menu entry
                await _menuRepository.DeleteAsync(existingSection.MenuId.Value);
            }

            // Delete section
            await _sectionRepository.DeleteAsync(id);

            return NoContent();
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "An error occurred while deleting the section", error = ex.Message });
        }
    }
}
