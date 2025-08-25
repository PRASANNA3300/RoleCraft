using Microsoft.IdentityModel.Tokens;
using RoleMenuAPI.Core.DTOs;
using RoleMenuAPI.Core.Interfaces;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace RoleMenuAPI.API.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepository;
    private readonly IMenuRepository _menuRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IConfiguration _configuration;

    public AuthService(
        IUserRepository userRepository,
        IMenuRepository menuRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IConfiguration configuration)
    {
        _userRepository = userRepository;
        _menuRepository = menuRepository;
        _permissionRepository = permissionRepository;
        _configuration = configuration;
    }

    public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto loginRequest)
    {
        var user = await _userRepository.GetByEmailAsync(loginRequest.Email);
        if (user == null || !user.IsActive)
            return null;

        if (!await ValidatePasswordAsync(loginRequest.Password, user.PasswordHash))
            return null;

        var userDto = new UserDto
        {
            Id = user.Id,
            Username = user.Username,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Role = user.Role.Name
        };

        var token = await GenerateJwtTokenAsync(userDto);
        var menus = await GetUserMenusAsync(user.RoleId);
        var permissions = await GetUserPermissionsAsync(user.RoleId);

        return new LoginResponseDto
        {
            Token = token,
            User = userDto,
            Menus = menus,
            Permissions = permissions
        };
    }

    public Task<string> GenerateJwtTokenAsync(UserDto user)
    {
        var jwtSettings = _configuration.GetSection("JwtSettings");
        var key = Encoding.ASCII.GetBytes(jwtSettings["SecretKey"] ?? "YourSuperSecretKeyThatIsAtLeast32CharactersLong!");
        
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name, user.Username),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Role, user.Role),
            new Claim("FirstName", user.FirstName),
            new Claim("LastName", user.LastName)
        };

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddHours(int.Parse(jwtSettings["ExpiryInHours"] ?? "24")),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
            Issuer = jwtSettings["Issuer"],
            Audience = jwtSettings["Audience"]
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return Task.FromResult(tokenHandler.WriteToken(token));
    }

    public Task<bool> ValidatePasswordAsync(string password, string hashedPassword)
    {
        var hashedInput = HashPassword(password);
        return Task.FromResult(hashedInput == hashedPassword);
    }

    public string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToBase64String(hashedBytes);
    }

    private async Task<List<MenuDto>> GetUserMenusAsync(int roleId)
    {
        var menus = await _menuRepository.GetMenusByRoleIdAsync(roleId);
        return menus.Select(m => new MenuDto
        {
            Id = m.Id,
            Name = m.Name,
            Route = m.Route,
            Icon = m.Icon,
            Order = m.Order
        }).ToList();
    }

    private async Task<List<PermissionDto>> GetUserPermissionsAsync(int roleId)
    {
        var permissions = await _permissionRepository.GetPermissionsByRoleIdAsync(roleId);
        return permissions.Select(p => new PermissionDto
        {
            MenuId = p.MenuId,
            MenuName = p.Menu.Name,
            CanCreate = p.CanCreate,
            CanRead = p.CanRead,
            CanUpdate = p.CanUpdate,
            CanDelete = p.CanDelete
        }).ToList();
    }
}
