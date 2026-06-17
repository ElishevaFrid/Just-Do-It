using System.Collections.Generic;
using System.Threading.Tasks;

namespace TASKS.Services
{
    public interface IAiTaskParserService
    {
        Task<List<AiParsedTask>> ParseTasksAsync(string text);
    }

    public class AiParsedTask
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string? Category { get; set; }
        public string? Priority { get; set; }
        public DateTime? DueDate { get; set; }
        public string? DueTime { get; set; }
    }
}
