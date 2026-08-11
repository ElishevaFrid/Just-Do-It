using Microsoft.EntityFrameworkCore;
using TASKS.Data;
using TASKS.Models;
using TASKS.DTOs;
using System.Collections.Generic;
using System.Linq;
using System;
using System.Threading.Tasks;

namespace TASKS.Services
{
    public class TaskService : ITaskService
    {
        private readonly AppDbContext _context;
        private readonly IAiTaskParserService _aiTaskParserService;

        public TaskService(AppDbContext context, IAiTaskParserService aiTaskParserService)
        {
            _context = context;
            _aiTaskParserService = aiTaskParserService;
        }

        // Personal tasks only (preserve existing behavior)
        public async Task<List<TaskItem>> GetAllTasks(int userId)
        {
            return await _context.Tasks.Where(t => t.UserId == userId && t.WorkspaceId == null).ToListAsync();
        }

        // New: workspace tasks (requires membership)
        public async Task<List<TaskItem>> GetTasksForWorkspace(int workspaceId, int userId)
        {
            var isMember = await IsUserWorkspaceMember(workspaceId, userId);
            if (!isMember)
                throw new UnauthorizedAccessException("Not a member of this workspace.");

            return await _context.Tasks.Where(t => t.WorkspaceId == workspaceId).ToListAsync();
        }

        public async Task<TaskItem?> GetTaskById(int id)
        {
            return await _context.Tasks.FindAsync(id);
        }

        public async Task<PagedResult<TaskDto>> GetAllTasks_(
          string? search,
          string? status,
          int page = 1,
          int pageSize = 10)
        {
            var query = _context.Tasks.AsQueryable();

            // 🔎 חיפוש
            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(t =>
                    t.Title.Contains(search) ||
                    t.Description.Contains(search));
            }

            // 📌 סינון
            if (!string.IsNullOrWhiteSpace(status))
            {
                query = query.Where(t => t.Status.ToString() == status);
            }

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(t => t.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(t => new TaskDto
                {
                    Id = t.Id,
                    Title = t.Title,
                    Description = t.Description,
                    Status = t.Status
                })
                .ToListAsync();

            return new PagedResult<TaskDto>
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            };
        }
        public async Task<TaskItem> CreateTask(TaskItem task)
        {
            // If creating inside a workspace, ensure creator is a member
            if (task.WorkspaceId.HasValue)
            {
                var isMember = await IsUserWorkspaceMember(task.WorkspaceId.Value, task.UserId);
                if (!isMember)
                    throw new UnauthorizedAccessException("User must be a member of the workspace to create tasks here.");
            }

            task.CreatedAt = DateTime.Now;
            // Ensure CreatedByUserId is set; if not set, default to UserId
            if (task.CreatedByUserId == 0)
                task.CreatedByUserId = task.UserId;

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();
            return task;
        }

        public async Task<bool> IsUserWorkspaceMember(int workspaceId, int userId)
        {
            return await _context.WorkspaceMembers.AnyAsync(wm => wm.WorkspaceId == workspaceId && wm.UserId == userId);
        }

        public async Task<TaskItem?> UpdateTask(int id, TaskItem updatedTask)
        {
            var existingTask = await _context.Tasks.FindAsync(id);

            if (existingTask == null)
            {
                return null;
            }

            existingTask.Title = updatedTask.Title;
            existingTask.Description = updatedTask.Description;
            existingTask.Category = updatedTask.Category;
            existingTask.Priority = updatedTask.Priority;
            existingTask.DueDate = updatedTask.DueDate;
            existingTask.DueTime = updatedTask.DueTime;
            existingTask.Status = updatedTask.Status;
            existingTask.AssignedToUserId = updatedTask.AssignedToUserId;

            await _context.SaveChangesAsync();

            return existingTask;
        }
        public async Task<TaskItem?> DeleteTask(int id)
        {
            var task = await _context.Tasks.FindAsync(id);

            if (task == null)
            {
                return null;
            }

            _context.Tasks.Remove(task);

            await _context.SaveChangesAsync();
            return task;

        }
        public async Task<TaskComment> AddComment(TaskComment comment)
        {
            _context.TaskComments.Add(comment);
            await _context.SaveChangesAsync();
            return comment;
        }
        public async Task<List<TaskDto>> CreateTasksFromTextAsync(int userId, string text, int? workspaceId = null)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return new List<TaskDto>();
            }

            if (workspaceId.HasValue)
            {
                var isMember = await IsUserWorkspaceMember(workspaceId.Value, userId);
                if (!isMember)
                    throw new UnauthorizedAccessException("User must be a member of the workspace to create tasks here.");
            }

            // Split by newline and filter empty lines
            var lines = text
                .Split(new[] { "\r\n", "\r", "\n" }, StringSplitOptions.None)
                .Where(line => !string.IsNullOrWhiteSpace(line))
                .ToList();

            if (lines.Count == 0)
            {
                return new List<TaskDto>();
            }

            var tasks = new List<TaskItem>();

            foreach (var line in lines)
            {
                var task = new TaskItem
                {
                    Title = line.Trim(),
                    Description = "",
                    Status = 0,
                    UserId = userId,
                    CreatedByUserId = userId,
                    CreatedAt = DateTime.Now,
                    WorkspaceId = workspaceId
                };

                tasks.Add(task);
            }

            // Add all tasks at once
            _context.Tasks.AddRange(tasks);
            await _context.SaveChangesAsync();

            // Return as DTOs
            return tasks.Select(t => new TaskDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                Status = t.Status
            }).ToList();
        }
        public async Task<TaskItem?> UpdateTaskStatus(int id, int status)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) return null;

            task.Status = status;
            await _context.SaveChangesAsync();

            return task;
        }
        public async Task<TaskItem?> UpdateTaskPriority(int id, string priority)
        {
            var task = await _context.Tasks.FindAsync(id);

            if (task == null)
                return null;

            task.Priority = priority;

            await _context.SaveChangesAsync();
            return task;
        }
        // Added: create tasks using AI parser (implements ITaskService)
        public async Task<List<TaskDto>> CreateTasksFromSmartTextAsync(int userId, string text, int? workspaceId = null)
        {
            if (string.IsNullOrWhiteSpace(text))
                return new List<TaskDto>();

            if (workspaceId.HasValue)
            {
                var isMember = await IsUserWorkspaceMember(workspaceId.Value, userId);
                if (!isMember)
                    throw new UnauthorizedAccessException("User must be a member of the workspace to create tasks here.");
            }

            // Parse with AI service
            var parsedTasks = await _aiTaskParserService.ParseTasksAsync(text);

            if (parsedTasks == null || parsedTasks.Count == 0)
                return new List<TaskDto>();

            var tasks = parsedTasks.Select(p => new TaskItem
            {
                Title = p.Title ?? string.Empty,
                Description = p.Description ?? string.Empty,
                Category = p.Category,
                Priority = p.Priority,
                DueDate = p.DueDate,
                DueTime = p.DueTime,
                Status = 0,
                UserId = userId,
                CreatedByUserId = userId,
                CreatedAt = DateTime.Now,
                WorkspaceId = workspaceId
            }).ToList();

            _context.Tasks.AddRange(tasks);
            await _context.SaveChangesAsync();

            return tasks.Select(t => new TaskDto
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                Status = t.Status
            }).ToList();
        }
    }
}