using TASKS.Models;
using TASKS.DTOs;
namespace TASKS.Services
{
    public interface ITaskService
    {
        Task<List<TaskItem>> GetAllTasks(int userId);
        Task<List<TaskItem>> GetTasksForWorkspace(int workspaceId, int userId);
        Task<TaskItem?> GetTaskById(int id);
        Task<PagedResult<TaskDto>> GetAllTasks_(
        string? search,
        string? status,
        int page,
        int pageSize);
        Task<TaskItem> CreateTask(TaskItem task);
        Task<bool> IsUserWorkspaceMember(int workspaceId, int userId);
        Task<TaskItem?> UpdateTask(int id, TaskItem updatedTask);
        Task<TaskItem?> DeleteTask(int id);
        Task<TaskComment?> AddComment(TaskComment comment);
        Task<TaskItem?> UpdateTaskPriority(int id, string priority);
        Task<TaskItem?> UpdateTaskStatus(int id, int status);
        Task<List<TaskDto>> CreateTasksFromTextAsync(int userId, string text, int? workspaceId = null);
        Task<List<TaskDto>> CreateTasksFromSmartTextAsync(int userId, string text, int? workspaceId = null);
    }

}