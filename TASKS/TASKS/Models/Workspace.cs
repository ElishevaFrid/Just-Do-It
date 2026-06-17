using System;
using System.Collections.Generic;
namespace TASKS.Models
{
    public class Workspace
    {
        public int Id { get; set; }

        // Friendly name
        public string Name { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Creator / owner user id
        public int CreatedByUserId { get; set; }

        // Navigation
        public ICollection<WorkspaceMember> Members { get; set; } = new List<WorkspaceMember>();
        public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
    }
}