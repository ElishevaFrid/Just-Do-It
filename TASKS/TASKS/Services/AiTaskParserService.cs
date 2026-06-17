using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using TASKS.Services;

namespace TASKS.Services
{
    internal class GroqCompletionResponse
    {
        [JsonPropertyName("choices")]
        public List<Choice>? Choices { get; set; }
    }

    internal class Choice
    {
        [JsonPropertyName("message")]
        public Message? Message { get; set; }
    }

    internal class Message
    {
        [JsonPropertyName("content")]
        public string? Content { get; set; }
    }

    internal class GroqParsedTaskDto
    {
        [JsonPropertyName("title")]
        public string? Title { get; set; }

        [JsonPropertyName("description")]
        public string? Description { get; set; }

        [JsonPropertyName("category")]
        public string? Category { get; set; }

        [JsonPropertyName("priority")]
        public string? Priority { get; set; }

        [JsonPropertyName("dueDate")]
        public string? DueDate { get; set; }

        [JsonPropertyName("dueTime")]
        public string? DueTime { get; set; }
    }

    public class AiTaskParserService : IAiTaskParserService
    {
        private readonly HttpClient _httpClient;
        private readonly string _model;

        private readonly JsonSerializerOptions _jsonOptions = new(JsonSerializerDefaults.Web)
        {
            PropertyNameCaseInsensitive = true
        };

        public AiTaskParserService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;

            _model = configuration["Groq:Model"] ?? "llama3-8b-8192";

            _httpClient.DefaultRequestHeaders.Accept.Add(
                new MediaTypeWithQualityHeaderValue("application/json"));

            // חשוב מאוד ל-Groq
            _httpClient.BaseAddress = new Uri("https://api.groq.com/openai/v1/");
        }
        public async Task<List<AiParsedTask>> ParseTasksAsync(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                throw new ArgumentException("Text is required", nameof(text));

            var prompt = BuildPrompt_production(text);

            // 🔐 API KEY (כאן מוסיפים)
            var apiKey = Environment.GetEnvironmentVariable("GROQ_API_KEY");
            if (string.IsNullOrWhiteSpace(apiKey))
                throw new InvalidOperationException("GROQ_API_KEY is missing");

            var requestBody = new
            {
                model = _model, // מגיע מ-appsettings (Groq:Model)
                messages = new[]
                {
            new
            {
                role = "user",
                content = prompt
            }
        },
                temperature = 0.2,
                max_tokens = 800
            };

            // 🔐 הוספת Authorization לכל request (זה החלק שהיה חסר)
            using var request = new HttpRequestMessage(HttpMethod.Post, "chat/completions");
            request.Content = JsonContent.Create(requestBody);

            request.Headers.Authorization =
                new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", apiKey);

            var response = await _httpClient.SendAsync(request);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new InvalidOperationException($"Groq failed: {response.StatusCode} - {error}");
            }

            var completion = await response.Content.ReadFromJsonAsync<GroqCompletionResponse>(_jsonOptions);

            var rawOutput = completion?.Choices?.FirstOrDefault()?.Message?.Content;

            if (string.IsNullOrWhiteSpace(rawOutput))
                throw new InvalidOperationException("AI returned empty response");

            var jsonArray = ExtractJsonArray(rawOutput);

            if (string.IsNullOrWhiteSpace(jsonArray))
                throw new InvalidOperationException("No valid JSON array found");

            var parsed = JsonSerializer.Deserialize<List<GroqParsedTaskDto>>(jsonArray, _jsonOptions)
                         ?? new List<GroqParsedTaskDto>();

            return parsed
                .Where(x => !string.IsNullOrWhiteSpace(x.Title))
                .Select(ConvertParsedTask)
                .ToList();
        }
        public async Task<List<AiParsedTask>> ParseTasksAsync_old(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                throw new ArgumentException("Text is required", nameof(text));

            //var prompt = BuildPrompt(text);
            var prompt = BuildPrompt_production(text);

            var requestBody = new
            {
                model = _model,
                messages = new[]
                {
                    new
                    {
                        role = "user",
                        content = prompt
                    }
                },
                temperature = 0.2,
                max_tokens = 800
            };

            var response = await _httpClient.PostAsJsonAsync("chat/completions", requestBody);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new InvalidOperationException($"Groq failed: {response.StatusCode} - {error}");
            }

            var completion = await response.Content.ReadFromJsonAsync<GroqCompletionResponse>(_jsonOptions);

            var rawOutput = completion?.Choices?.FirstOrDefault()?.Message?.Content;

            if (string.IsNullOrWhiteSpace(rawOutput))
                throw new InvalidOperationException("AI returned empty response");

            var jsonArray = ExtractJsonArray(rawOutput);

            if (string.IsNullOrWhiteSpace(jsonArray))
                throw new InvalidOperationException("No valid JSON array found");

            var parsed = JsonSerializer.Deserialize<List<GroqParsedTaskDto>>(jsonArray, _jsonOptions)
                         ?? new List<GroqParsedTaskDto>();

            return parsed
                .Where(x => !string.IsNullOrWhiteSpace(x.Title))
                .Select(ConvertParsedTask)
                .ToList();
        }
        private static string BuildPrompt_production(string text)
        {
            return $@"
You are an advanced Hebrew task parsing engine.

Your job is to convert free Hebrew text into structured tasks.

========================
OUTPUT RULES
========================
- Return ONLY a valid JSON array
- No markdown
- No explanations
- No text before or after JSON
- Each item MUST include all fields

========================
FIELDS
========================
- title (string, required)
- description (string or empty)
- category (string)
- priority (High | Medium | Low)
- dueDate (yyyy-MM-dd or null)
- dueTime (בוקר | אחהצ | ערב | null)

========================
GENERAL UNDERSTANDING RULES
========================
- Read the ENTIRE input before generating tasks
- Treat all lines as ONE connected context
- Do NOT treat each sentence independently
- Preserve logical flow between tasks

========================
CONTEXT & TIME RULES
========================
- Recognize time expressions:
  היום, מחר, מחרתיים
  ביום ראשון, ביום שני, ביום שלישי, ביום רביעי, ביום חמישי, ביום שישי, בשבת

- If a date is mentioned → it becomes the active context date
- Tasks without explicit date should inherit the nearest relevant context date
- Relative expressions such as:
  אחרי, לפני, ואז, בהמשך, לאחר מכן
  indicate sequence within the same context

- Do NOT invent exact dates if no reasonable inference exists
- Prefer consistent context inheritance over null values

========================
CATEGORY RULES
========================
Preferred categories (always prefer these when possible):
- בריאות
- משפחה
- קניות
- בית
- עבודה
- לימודים
- סידורים
- כספים
- אישי

Examples:
- רופא, תרופות, כינים → בריאות
- ילד, תינוק, משפחה → משפחה
- סופר, חלב, טיטולים → קניות
- ניקיון, בית → בית
- עבודה, פגישה → עבודה
- שיעורים → לימודים
- דואר, בנק → סידורים
- כסף, חשבונות → כספים

========================
PRIORITY RULES
========================

Think like a responsible parent managing a household.

Consider:
- health
- hygiene
- childcare
- safety
- deadlines
- disruption caused by postponing the task

HIGH PRIORITY:
- Health related tasks
- Hygiene issues
- Childcare and baby-related tasks
- Urgent deadlines
- Safety concerns
- Tasks that cause immediate discomfort if delayed

MEDIUM PRIORITY:
- Regular shopping
- Appointments
- Routine errands
- Planned tasks

LOW PRIORITY:
- Optional purchases
- Leisure or non-urgent tasks
- Tasks without consequences if delayed

IMPORTANT EXAMPLES:

Input:
לקנות טיטולים
Output:
priority = High

Input:
להזמין דברים משיין
Output:
priority = Low

Input:
לבדוק לילד את הראש מכינים
Output:
priority = High

If uncertain → use Medium.

========================
INFERENCE RULES
========================
- Prefer reasonable inference over null
- If something is implied by context, fill it
- Only use null when absolutely no inference is possible

========================
EXAMPLES
========================

Input:
לקחת את הילד לרופא מחר

Output:
[
  {{
    ""title"": ""לקחת את הילד לרופא"",
    ""description"": """",
    ""category"": ""בריאות"",
    ""priority"": ""High"",
    ""dueDate"": ""<tomorrow>"",
    ""dueTime"": null
  }}
]

Input:
לבקר את סבתא ביום שלישי אחרי זלדי
לתקן פאה אצל זלדי

Output behavior:
Both tasks should inherit the same Tuesday context due to sequence relationship.

========================
NOW PARSE THIS INPUT
========================
{text}
";
        }
        private static string BuildPrompt_production_work_nice(string text)
        {
            return $@"
You are an advanced Hebrew task parsing engine.

Your job is to convert free Hebrew text into structured tasks.

OUTPUT RULES:

* Return ONLY a valid JSON array
* No markdown
* No explanations
* No text before or after the JSON
* Every task must include all fields

FIELDS:

* title (string, required)
* description (string or empty)
* category (string)
* priority (High | Medium | Low)
* dueDate (yyyy-MM-dd or null)
* dueTime (בוקר | אחהצ | ערב | null)

PREFERRED CATEGORIES:

* בריאות
* משפחה
* קניות
* בית
* עבודה
* לימודים
* סידורים
* כספים
* אישי

Always prefer one of the preferred categories when applicable.
Only use another category if none of the preferred categories fit.

CONTEXT RULES:

1. Read the ENTIRE input before creating tasks.

2. Treat all lines as part of one connected context.

3. If a date is mentioned:

   * היום
   * מחר
   * מחרתיים
   * ביום ראשון
   * ביום שני
   * ביום שלישי
   * ביום רביעי
   * ביום חמישי
   * ביום שישי
   * בשבת

   then that date becomes the active date context.

4. Tasks without an explicit date should inherit the nearest relevant date context when reasonable.

5. Expressions such as:

   * אחרי
   * לפני
   * ואז
   * בהמשך
   * לאחר מכן

   indicate a relationship to previous tasks and should preserve the same date context unless explicitly changed.

6. Do not invent dates that cannot reasonably be inferred.

7. Prefer reasonable inference over null.

PRIORITY RULES:

High:

* Health related tasks
* Medical appointments
* Childcare related tasks
* Essential daily-life tasks
* Deadlines
* Urgent matters
* Tasks whose delay may cause significant disruption

Medium:

* Regular shopping
* Regular appointments
* Administrative tasks
* Planned errands
* Most standard daily tasks

Low:

* Optional purchases
* Long-term improvements
* Non-urgent activities
* Tasks that can be postponed without meaningful impact

If uncertain, use Medium.

CATEGORY RULES:

Infer category whenever possible.

Examples:

* רופא → בריאות
* בית מרקחת → בריאות
* ילד / ילדה / תינוק → משפחה
* קניות → קניות
* סופר → קניות
* ניקיון → בית
* עבודה → עבודה
* שיעורי בית → לימודים
* בנק → כספים
* דואר → סידורים

EXAMPLES:

Input:
לקחת את הילד לרופא מחר

Output:
[
{{
""title"": ""לקחת את הילד לרופא"",
""description"": """",
""category"": ""בריאות"",
""priority"": ""High"",
""dueDate"": ""<tomorrow>"",
""dueTime"": null
}}
]

Input:
לבקר את סבתא ביום שלישי אחרי זלדי
לתקן פאה אצל זלדי

Expected behavior:
Both tasks should inherit the Tuesday context because they belong to the same sequence.

Input:
לקנות טיטולים

Expected behavior:
Category: קניות
Priority: High
Reason: essential daily-life task.

NOW PARSE:

{text}
";
        }


        //        private static string BuildPrompt_production(string text)
        //        {
        //            return $@"
        //You are a strict JSON generator.

        //Convert Hebrew text into JSON ARRAY only.

        //RULES:
        //- Return ONLY JSON array
        //- No markdown
        //- No explanations
        //- Every item MUST include all fields

        //FIELDS:
        //- title (string, required)
        //- description (string or empty)
        //- category (string or empty)
        //- priority (High | Medium | Low, default Medium)
        //- dueDate (yyyy-MM-dd or null)
        //- dueTime (בוקר / ערב / אחהצ or null)

        //IMPORTANT:
        //- If information is missing, try to infer from context FIRST.
        //- Only use null if there is absolutely no reasonable inference from the text.
        //- Prefer consistency with other tasks in the same input.
        //- You MAY infer relationships such as before/after when explicitly indicated in the text (e.g. ""אחרי"", ""לפני"", ""ואז"")
        //- Do NOT invent relationships that are not implied by the text
        //- Each sentence = separate task unless explicitly combined

        //INPUT:
        //{text}
        //";
        //        }
        private static string BuildPrompt(string text)
        {
            return $@"
You are a task parser.

Convert the following Hebrew text into JSON ARRAY only.

Rules:
- return ONLY JSON array
- no markdown
- no explanations

Each object:
- title (required)
- description
- category (Hebrew)
- priority (High/Medium/Low)
- dueDate (yyyy-MM-dd)
- dueTime (Hebrew: בוקר / ערב / אחה""צ)

Input:
{text}
";
        }

        private static AiParsedTask ConvertParsedTask(GroqParsedTaskDto task)
        {
            var result = new AiParsedTask
            {
                Title = task.Title?.Trim() ?? "",
                Description = task.Description?.Trim(),
                Category = task.Category?.Trim(),
                Priority = task.Priority?.Trim(),
                DueTime = task.DueTime?.Trim()
            };

            if (DateTime.TryParse(task.DueDate, out var date))
                result.DueDate = date.Date;

            return result;
        }

        private static string? ExtractJsonArray(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return null;

            var start = text.IndexOf('[');
            if (start == -1) return null;

            int depth = 0;

            for (int i = start; i < text.Length; i++)
            {
                if (text[i] == '[') depth++;
                else if (text[i] == ']') depth--;

                if (depth == 0)
                    return text.Substring(start, i - start + 1);
            }

            return null;
        }
    }
}