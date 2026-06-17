using System;

namespace TASKS.Models
{
    public enum WorkspaceInvitationStatus
    {
        Pending = 0,
        Accepted = 1,
        Declined = 2
    }

    public class WorkspaceInvitation
    {
        public int Id { get; set; }
        public int WorkspaceId { get; set; }
        public int InvitedUserId { get; set; }
        public int InvitedByUserId { get; set; }
        public WorkspaceInvitationStatus Status { get; set; } = WorkspaceInvitationStatus.Pending;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? RespondedAt { get; set; }

        public Workspace? Workspace { get; set; }
        public User? InvitedUser { get; set; }
        public User? InvitedByUser { get; set; }
    }
}
