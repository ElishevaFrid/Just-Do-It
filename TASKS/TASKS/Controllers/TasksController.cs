using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Linq;
using TASKS.Data;
using TASKS.DTOs;
using TASKS.Models;
using TASKS.Services;

namespace TASKS.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]  // Require JWT authentication for all endpoints
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;

        public TasksController(ITaskService taskService)
        {
            _taskService = taskService;
        }

        // Helper method to extract userId from JWT token
        private int GetUserIdFromToken()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
                throw new UnauthorizedAccessException("Invalid or missing user ID in token.");
            return userId;
        }

        private int? GetActiveWorkspaceId()
        {
            if (Request.Headers.TryGetValue("X-Active-Workspace-Id", out var headerValues))
            {
                var rawValue = headerValues.FirstOrDefault();
                if (int.TryParse(rawValue, out var workspaceId) && workspaceId > 0)
                    return workspaceId;
            }

            return null;
        }

        // GET: api/tasks
        // Returns personal tasks when no active workspace is selected, otherwise returns workspace tasks.
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            try
            {
                var userId = GetUserIdFromToken();
                var activeWorkspaceId = GetActiveWorkspaceId();
                var tasks = activeWorkspaceId.HasValue
                    ? await _taskService.GetTasksForWorkspace(activeWorkspaceId.Value, userId)
                    : await _taskService.GetAllTasks(userId);

                return Ok(tasks);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        // GET: api/tasks/{id}
        // Verify access based on personal ownership or workspace membership.
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var userId = GetUserIdFromToken();
                var task = await _taskService.GetTaskById(id);

                if (task == null)
                    return NotFound(new { message = "Task not found." });

                if (task.WorkspaceId.HasValue)
                {
                    var isMember = await _taskService.IsUserWorkspaceMember(task.WorkspaceId.Value, userId);
                    if (!isMember)
                        return Forbid("You do not have permission to access this task.");
                }
                else if (task.UserId != userId)
                {
                    return Forbid("You do not have permission to access this task.");
                }

                return Ok(task);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        // POST: api/tasks
        // Create task for authenticated user within the active workspace context if provided.
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] TaskItem task)
        {
            try
            {
                var userId = GetUserIdFromToken();

                // SECURITY: Override userId with authenticated user's ID
                task.UserId = userId;
                task.WorkspaceId = GetActiveWorkspaceId();

                var createdTask = await _taskService.CreateTask(task);

                return CreatedAtAction(nameof(GetById), new { id = createdTask.Id }, createdTask);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }

        // PUT: api/tasks/{id}
        // Update task - verify access through ownership or workspace membership.
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] TaskItem updatedTask)
        {
            try
            {
                var userId = GetUserIdFromToken();
                if (updatedTask == null)
                    return BadRequest();

                updatedTask.Id = id;
                if (id != updatedTask.Id)
                    return BadRequest(new { message = "ID mismatch." });

                var existingTask = await _taskService.GetTaskById(id);
                if (existingTask == null)
                    return NotFound(new { message = "Task not found." });

                if (existingTask.WorkspaceId.HasValue)
                {
                    var isMember = await _taskService.IsUserWorkspaceMember(existingTask.WorkspaceId.Value, userId);
                    if (!isMember)
                        return Forbid("You do not have permission to update this task.");
                }
                else if (existingTask.UserId != userId)
                {
                    return Forbid("You do not have permission to update this task.");
                }

                // SECURITY: Never allow updating UserId from client
                updatedTask.UserId = existingTask.UserId;
                updatedTask.WorkspaceId = existingTask.WorkspaceId;

                var result = await _taskService.UpdateTask(id, updatedTask);
                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateTaskStatusDto dto)
        {
            var userId = GetUserIdFromToken();

            var existingTask = await _taskService.GetTaskById(id);
            if (existingTask == null)
                return NotFound();

            // הרשאות (אותו לוגיקה שלך)
            if (existingTask.WorkspaceId.HasValue)
            {
                var isMember = await _taskService.IsUserWorkspaceMember(existingTask.WorkspaceId.Value, userId);
                if (!isMember) return Forbid();
            }
            else if (existingTask.UserId != userId)
            {
                return Forbid();
            }

            var result = await _taskService.UpdateTaskStatus(id, dto.Status);
            return Ok(result);
        }
        [HttpPatch("{id}/priority")]
        public async Task<IActionResult> UpdatePriority(int id, [FromBody] UpdateTaskPriorityDto priority)
        { 
            try
            {
                
                var userId = GetUserIdFromToken();

                var existingTask = await _taskService.GetTaskById(id);
                if (existingTask == null)
                    return NotFound(new { message = "Task not found." });

                // הרשאות (אותו לוגיקה כמו Update)
                if (existingTask.WorkspaceId.HasValue)
                {
                    var isMember = await _taskService.IsUserWorkspaceMember(existingTask.WorkspaceId.Value, userId);
                    if (!isMember)
                        return Forbid("No permission.");
                }
                else if (existingTask.UserId != userId)
                {
                    return Forbid("No permission.");
                }

                var result = await _taskService.UpdateTaskPriority(id, priority.Priority);

                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }
        // DELETE: api/tasks/{id}
        // Delete task - verify access through ownership or workspace membership.
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var userId = GetUserIdFromToken();

                var existingTask = await _taskService.GetTaskById(id);
                if (existingTask == null)
                    return NotFound(new { message = "Task not found." });

                if (existingTask.WorkspaceId.HasValue)
                {
                    var isMember = await _taskService.IsUserWorkspaceMember(existingTask.WorkspaceId.Value, userId);
                    if (!isMember)
                        return Forbid("You do not have permission to delete this task.");
                }
                else if (existingTask.UserId != userId)
                {
                    return Forbid("You do not have permission to delete this task.");
                }

                var task = await _taskService.DeleteTask(id);
                return Ok(task);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
        }
        [HttpPost("{id}/comments")]
        public async Task<IActionResult> AddComment(int id, [FromBody] CreateTaskCommentDto dto)
        {
            var userId = GetUserIdFromToken();

            var task = await _taskService.GetTaskById(id);
            if (task == null)
                return NotFound();

            var comment = new TaskComment
            {
                TaskItemId = id,
                Text = dto.Text,
                UserId = userId,
                UserName = User.Identity?.Name ?? "User"
            };

            await _taskService.AddComment(comment);

            return Ok(comment);
        }

        // POST: api/tasks/bulk
        // Create multiple tasks from text input (one task per line)
        [HttpPost("bulk")]
        public async Task<IActionResult> CreateFromText([FromBody] CreateTasksFromTextDto request)
        {
            try
            {
                if (request == null || string.IsNullOrWhiteSpace(request.Text))
                    return BadRequest(new { message = "Text content is required." });

                var userId = GetUserIdFromToken();
                var activeWorkspaceId = GetActiveWorkspaceId();
                var createdTasks = await _taskService.CreateTasksFromTextAsync(userId, request.Text, activeWorkspaceId);

                if (createdTasks.Count == 0)
                    return BadRequest(new { message = "No valid tasks found in the provided text." });

                return Ok(createdTasks);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating tasks.", details = ex.Message });
            }
        }

        [HttpPost("smart-create")]
        public async Task<IActionResult> CreateFromSmartText([FromBody] CreateTasksFromSmartTextDto request)
        {
            try
            {
                if (request == null || string.IsNullOrWhiteSpace(request.Text))
                    return BadRequest(new { message = "Text content is required." });

                var userId = GetUserIdFromToken();
                var activeWorkspaceId = GetActiveWorkspaceId();
                var createdTasks = await _taskService.CreateTasksFromSmartTextAsync(userId, request.Text, activeWorkspaceId);

                if (createdTasks.Count == 0)
                    return BadRequest(new { message = "No valid tasks were created from the provided text." });

                return Ok(createdTasks);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while creating smart tasks.", details = ex.Message });
            }
        }
    }
}
