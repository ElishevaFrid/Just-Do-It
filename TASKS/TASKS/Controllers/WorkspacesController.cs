using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Linq;
using TASKS.DTOs;
using TASKS.Models;
using TASKS.Data;

namespace TASKS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class WorkspacesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public WorkspacesController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserIdFromToken()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
                throw new UnauthorizedAccessException("Invalid or missing user ID in token.");
            return userId;
        }

        [HttpPost]
        public async Task<IActionResult> CreateWorkspace([FromBody] CreateWorkspaceRequest request)
        {
            try
            {
                if (request == null || string.IsNullOrWhiteSpace(request.Name))
                    return BadRequest(new { message = "Workspace name is required." });

                var userId = GetUserIdFromToken();
                var workspace = new Workspace
                {
                    Name = request.Name.Trim(),
                    CreatedByUserId = userId,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Workspaces.Add(workspace);
                await _context.SaveChangesAsync();

                _context.WorkspaceMembers.Add(new WorkspaceMember
                {
                    WorkspaceId = workspace.Id,
                    UserId = userId,
                    Role = WorkspaceRole.Owner,
                    JoinedAt = DateTime.UtcNow
                });
                await _context.SaveChangesAsync();

                return Ok(new WorkspaceDto
                {
                    Id = workspace.Id,
                    Name = workspace.Name,
                    CreatedByUserId = userId
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        [HttpGet]
        public async Task<IActionResult> GetWorkspaces()
        {
            try
            {
                var userId = GetUserIdFromToken();
                var workspaces = await _context.WorkspaceMembers
                    .Where(wm => wm.UserId == userId)
                    .Include(wm => wm.Workspace)
                    .Select(wm => new WorkspaceDto
                    {
                        Id = wm.WorkspaceId,
                        Name = wm.Workspace != null ? wm.Workspace.Name : string.Empty,
                        CreatedByUserId = wm.Workspace != null ? wm.Workspace.CreatedByUserId : 0
                    })
                    .ToListAsync();

                return Ok(workspaces);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        [HttpGet("invitations")]
        public async Task<IActionResult> GetInvitations()
        {
            try
            {
                var userId = GetUserIdFromToken();
                var invitations = await _context.WorkspaceInvitations
                    .Where(inv => inv.InvitedUserId == userId && inv.Status == WorkspaceInvitationStatus.Pending)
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

                return Ok(invitations);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        [HttpPost("invitations/{invitationId}/respond")]
        public async Task<IActionResult> RespondToInvitation(int invitationId, [FromBody] InvitationResponse request)
        {
            try
            {
                var userId = GetUserIdFromToken();
                var invitation = await _context.WorkspaceInvitations
                    .Include(inv => inv.Workspace)
                    .FirstOrDefaultAsync(inv => inv.Id == invitationId);

                if (invitation == null)
                    return NotFound(new { message = "Invitation not found." });

                if (invitation.InvitedUserId != userId)
                    return Forbid("You do not have permission to respond to this invitation.");

                if (invitation.Status != WorkspaceInvitationStatus.Pending)
                    return BadRequest(new { message = "Invitation has already been responded to." });

                invitation.Status = request.Accepted
                    ? WorkspaceInvitationStatus.Accepted
                    : WorkspaceInvitationStatus.Declined;
                invitation.RespondedAt = DateTime.UtcNow;

                if (request.Accepted)
                {
                    var existingMember = await _context.WorkspaceMembers
                        .AnyAsync(wm => wm.WorkspaceId == invitation.WorkspaceId && wm.UserId == userId);

                    if (!existingMember)
                    {
                        _context.WorkspaceMembers.Add(new WorkspaceMember
                        {
                            WorkspaceId = invitation.WorkspaceId,
                            UserId = userId,
                            Role = WorkspaceRole.Member,
                            JoinedAt = DateTime.UtcNow
                        });
                    }
                }

                await _context.SaveChangesAsync();

                var workspaceDto = new WorkspaceDto
                {
                    Id = invitation.WorkspaceId,
                    Name = invitation.Workspace != null ? invitation.Workspace.Name : string.Empty,
                    CreatedByUserId = invitation.Workspace != null ? invitation.Workspace.CreatedByUserId : 0
                };

                return Ok(new
                {
                    invitationId = invitation.Id,
                    accepted = request.Accepted,
                    workspace = request.Accepted ? workspaceDto : null
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        public class InvitationResponse
        {
            public bool Accepted { get; set; }
        }

        public class CreateWorkspaceRequest
        {
            public string Name { get; set; } = string.Empty;
        }
    }
}
