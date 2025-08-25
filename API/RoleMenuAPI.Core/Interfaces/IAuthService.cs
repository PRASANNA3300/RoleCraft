using RoleMenuAPI.Core.DTOs;

namespace RoleMenuAPI.Core.Interfaces;

public interface IAuthService
{
    Task<LoginResponseDto?> LoginAsync(LoginRequestDto loginRequest);
    Task<string> GenerateJwtTokenAsync(UserDto user);
    Task<bool> ValidatePasswordAsync(string password, string hashedPassword);
    string HashPassword(string password);
}
