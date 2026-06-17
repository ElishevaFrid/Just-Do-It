using System;

namespace TASKS.Models
{
    public enum WorkspaceRole
    {
        Owner = 0,
        Member = 1
    }

    public class WorkspaceMember
    {
        // Composite key (WorkspaceId, UserId) configured in DbContext
        public int WorkspaceId { get; set; }
        public int UserId { get; set; }

        public WorkspaceRole Role { get; set; } = WorkspaceRole.Member;
        public DateTime JoinedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public Workspace? Workspace { get; set; }
        public User? User { get; set; }
    }
}