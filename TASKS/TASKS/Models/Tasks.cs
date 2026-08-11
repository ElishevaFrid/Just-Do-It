using System;

namespace TASKS.Models
{
    public class TaskItem
    {
        public int Id { get; set; }

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public string? Category { get; set; }

        public string? Priority { get; set; }

        public DateTime? DueDate { get; set; }

        public string? DueTime { get; set; }

        public int Status { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // foreign key to user (kept for personal mode compatibility)
        public int UserId { get; set; }

        // Who created this task (explicit)
        public int CreatedByUserId { get; set; }

        // If assigned to a collaborator inside a workspace
        public int? AssignedToUserId { get; set; }

        // Nullable workspace association. Null = personal task (existing behavior)
        public int? WorkspaceId { get; set; }

        public User? User { get; set; }

        public Workspace? Workspace { get; set; }
        public List<TaskComment> Comments { get; set; } = new();
    }
}
