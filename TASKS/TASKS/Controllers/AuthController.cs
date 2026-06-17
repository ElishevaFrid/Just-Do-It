using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Linq;
using TASKS.DTOs;
using TASKS.Models;
using TASKS.Data;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Text;

namespace TASKS.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        public AuthController(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        // POST: api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest req)
        {
            // Validate input
            if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
                return BadRequest(new { message = "Email and password are required." });

            // Check if user already exists
            if (await _context.Users.FirstOrDefaultAsync(u => u.Email == req.Email) != null)
                return BadRequest(new { message = "Email already registered." });

            // Create new user
            var user = new User
            {
                FirstName = req.FirstName,
                LastName = req.LastName,
                Email = req.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password)
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var token = GenerateJwtToken(user);
            return Ok(await BuildAuthResponse(user, token));
        }

        // POST: api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
                return BadRequest(new { message = "Email and password are required." });

            // Find user by email
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == req.Email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid email or password." });

            var token = GenerateJwtToken(user);
            return Ok(await BuildAuthResponse(user, token));
        }

        private async Task<object> BuildAuthResponse(User user, string token)
        {
            var workspaces = await _context.WorkspaceMembers
                .Where(wm => wm.UserId == user.Id)
                .Include(wm => wm.Workspace)
                .Select(wm => new WorkspaceDto
                {
                    Id = wm.WorkspaceId,
                    Name = wm.Workspace != null ? wm.Workspace.Name : string.Empty,
                    CreatedByUserId = wm.Workspace != null ? wm.Workspace.CreatedByUserId : 0
                })
                .ToListAsync();

            var invitations = await _context.WorkspaceInvitations
                .Where(inv => inv.InvitedUserId == user.Id && inv.Status == WorkspaceInvitationStatus.Pending)
                .Include(inv => inv.Workspace)
                .Include(inv => inv.InvitedByUser)
                .Select(inv => new WorkspaceInvitationDto
                {
                    Id = inv.Id,
                    WorkspaceId = inv.WorkspaceId,
                    WorkspaceName = inv.Workspace != null ? inv.Workspace.Name : string.Empty,
                    InvitedByUserId = inv.InvitedByUserId,
                    InvitedUserId = inv.InvitedUserId,
                    Status = (int)inv.Status,
                    InvitedByEmail = inv.InvitedByUser != null ? inv.InvitedByUser.Email : string.Empty
                })
                .ToListAsync();

            return new
            {
                token = token,
                user = new
                {
                    id = user.Id,
                    firstName = user.FirstName,
                    lastName = user.LastName,
                    email = user.Email
                },
                workspaces,
                invitations
            };
        }

        private string GenerateJwtToken(User user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:SecretKey"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.FirstName)
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(24),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public class RegisterRequest
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
    }

    public class LoginRequest
    {
        public string Email { get; set; }
        public string Password { get; set; }
    }
}
