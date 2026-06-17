namespace TASKS.DTOs
{
    public class WorkspaceInvitationDto
    {
        public int Id { get; set; }
        public int WorkspaceId { get; set; }
        public int InvitedByUserId { get; set; }
        public int InvitedUserId { get; set; }
        public int Status { get; set; }
        public string WorkspaceName { get; set; } = string.Empty;
        public string InvitedByEmail { get; set; } = string.Empty;
    }
}
