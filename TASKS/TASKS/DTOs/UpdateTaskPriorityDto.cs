using System.Text.Json.Serialization;

namespace TASKS.DTOs
{
    public class UpdateTaskPriorityDto
    {
        public string Priority { get; set; } = string.Empty;
    }
}
