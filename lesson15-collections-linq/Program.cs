// บทที่ 15: คอลเลกชันและ LINQ
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) Dictionary ---
var pins = new Dictionary<string, int> { ["Bridge"] = 4821, ["Engine"] = 1199 };
pins["Cryo"] = 7070;
Console.WriteLine(pins.TryGetValue("Cryo", out int pin) ? $"PIN ห้อง Cryo: {pin}" : "ไม่พบ");
Console.WriteLine(pins.ContainsKey("Garden") ? "มี Garden" : "ไม่มีห้อง Garden");

// --- 2) HashSet, Queue, Stack ---
var visited = new HashSet<string> { "Cryo" };
Console.WriteLine($"เพิ่มซ้ำ: {visited.Add("Cryo")}, เพิ่มใหม่: {visited.Add("Bridge")}");

var queue = new Queue<string>(["ซ่อมไฟ", "ซ่อมประตู"]);
Console.WriteLine($"งานแรก: {queue.Dequeue()}");

var stack = new Stack<string>(["Cryo", "Hall", "Bridge"]);
Console.WriteLine($"ถอยจาก {stack.Pop()} กลับไป {stack.Peek()}");

// --- 3) LINQ กับออบเจกต์ ---
List<Crew> crew =
[
    new("Maya", "Pilot", 90),
    new("Tonkla", "Cadet", 35),
    new("Ken", "Cadet", 60),
];

var cadets = crew.Where(c => c.Role == "Cadet")
                 .OrderBy(c => c.Oxygen)
                 .Select(c => $"{c.Name}({c.Oxygen})");
Console.WriteLine($"Cadet: {string.Join(", ", cadets)}");
Console.WriteLine($"เฉลี่ย {crew.Average(c => c.Oxygen):F1}, ต่ำสุด {crew.MinBy(c => c.Oxygen)?.Name}");

foreach (var group in crew.GroupBy(c => c.Role))
{
    Console.WriteLine($"{group.Key}: {group.Count()} คน");
}

// --- 4) deferred execution ---
List<int> data = [1, 2, 3];
var big = data.Where(x => x >= 2);
var snapshot = data.Where(x => x >= 2).ToList();
data.Add(10);
Console.WriteLine($"สูตร: {big.Count()}, ผลที่เก็บไว้: {snapshot.Count}");

record Crew(string Name, string Role, int Oxygen);
