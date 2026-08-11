using System;

namespace TASKS.Models
{
    public class TaskComment
    {
        public int Id { get; set; }

        public string Text { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // קשר למשימה
        public int TaskItemId { get; set; }
        public TaskItem TaskItem { get; set; } = null!;

        // מי כתב
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
    }
}