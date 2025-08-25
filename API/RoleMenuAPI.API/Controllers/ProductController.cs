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
public class ProductController : ControllerBase
{
    private readonly IProductRepository _productRepository;
    private readonly IRoleMenuPermissionRepository _permissionRepository;
    private readonly IUserRepository _userRepository;
    private readonly IMenuRepository _menuRepository;

    public ProductController(
        IProductRepository productRepository,
        IRoleMenuPermissionRepository permissionRepository,
        IUserRepository userRepository,
        IMenuRepository menuRepository)
    {
        _productRepository = productRepository;
        _permissionRepository = permissionRepository;
        _userRepository = userRepository;
        _menuRepository = menuRepository;
    }

    [HttpGet]
    [PermissionAuthorize("Product", "read")]
    public async Task<IActionResult> GetProducts()
    {
        var products = await _productRepository.GetAllAsync();
        var productDtos = products.Select(p => new ProductDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Price = p.Price,
            SKU = p.SKU,
            Stock = p.Stock,
            Category = p.Category,
            IsActive = p.IsActive,
            CreatedAt = p.CreatedAt,
            UpdatedAt = p.UpdatedAt
        }).ToList();

        return Ok(productDtos);
    }

    [HttpGet("{id}")]
    [PermissionAuthorize("Product", "read")]
    public async Task<IActionResult> GetProduct(int id)
    {
        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
        {
            return NotFound();
        }

        var productDto = new ProductDto
        {
            Id = product.Id,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            SKU = product.SKU,
            Stock = product.Stock,
            Category = product.Category,
            IsActive = product.IsActive,
            CreatedAt = product.CreatedAt,
            UpdatedAt = product.UpdatedAt
        };

        return Ok(productDto);
    }

    [HttpPost]
    [PermissionAuthorize("Product", "create")]
    public async Task<IActionResult> CreateProduct([FromBody] CreateProductDto createProductDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

        var product = new Product
        {
            Name = createProductDto.Name,
            Description = createProductDto.Description,
            Price = createProductDto.Price,
            SKU = createProductDto.SKU,
            Stock = createProductDto.Stock,
            Category = createProductDto.Category,
            CreatedBy = userId,
            IsActive = true
        };

        var createdProduct = await _productRepository.CreateAsync(product);

        var productDto = new ProductDto
        {
            Id = createdProduct.Id,
            Name = createdProduct.Name,
            Description = createdProduct.Description,
            Price = createdProduct.Price,
            SKU = createdProduct.SKU,
            Stock = createdProduct.Stock,
            Category = createdProduct.Category,
            IsActive = createdProduct.IsActive,
            CreatedAt = createdProduct.CreatedAt,
            UpdatedAt = createdProduct.UpdatedAt
        };

        return CreatedAtAction(nameof(GetProduct), new { id = createdProduct.Id }, productDto);
    }

    [HttpPut("{id}")]
    [PermissionAuthorize("Product", "update")]
    public async Task<IActionResult> UpdateProduct(int id, [FromBody] UpdateProductDto updateProductDto)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var product = await _productRepository.GetByIdAsync(id);
        if (product == null)
        {
            return NotFound();
        }

        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

        product.Name = updateProductDto.Name;
        product.Description = updateProductDto.Description;
        product.Price = updateProductDto.Price;
        product.SKU = updateProductDto.SKU;
        product.Stock = updateProductDto.Stock;
        product.Category = updateProductDto.Category;
        product.IsActive = updateProductDto.IsActive;
        product.UpdatedBy = userId;

        var updatedProduct = await _productRepository.UpdateAsync(product);

        var productDto = new ProductDto
        {
            Id = updatedProduct.Id,
            Name = updatedProduct.Name,
            Description = updatedProduct.Description,
            Price = updatedProduct.Price,
            SKU = updatedProduct.SKU,
            Stock = updatedProduct.Stock,
            Category = updatedProduct.Category,
            IsActive = updatedProduct.IsActive,
            CreatedAt = updatedProduct.CreatedAt,
            UpdatedAt = updatedProduct.UpdatedAt
        };

        return Ok(productDto);
    }

    [HttpDelete("{id}")]
    [PermissionAuthorize("Product", "delete")]
    public async Task<IActionResult> DeleteProduct(int id)
    {
        var exists = await _productRepository.ExistsAsync(id);
        if (!exists)
        {
            return NotFound();
        }

        await _productRepository.DeleteAsync(id);
        return NoContent();
    }
}
