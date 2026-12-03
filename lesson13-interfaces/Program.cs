// บทที่ 13: อินเทอร์เฟซ
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) ของที่ไม่ใช่ญาติกัน แต่ซ่อมได้เหมือนกัน ---
IRepairable[] broken = { new Door(), new Drone() };
foreach (IRepairable item in broken)
{
    Console.WriteLine(item.Repair());
}

// --- 2) คลาสเดียว หลายความสามารถ ---
foreach (IRepairable item in broken)
{
    if (item is IChargeable chargeable)
    {
        chargeable.Charge();
        Console.WriteLine($"ชาร์จแล้ว แบต {chargeable.Battery}%");
    }
}

// --- 3) dependency injection: เปลี่ยน logger ได้โดยไม่แก้ Ship ---
new Ship("NORTHSTAR-7", new ConsoleLogger()).Launch();

var memory = new MemoryLogger();
new Ship("TEST-SHIP", memory).Launch();
Console.WriteLine($"logger สำหรับทดสอบเก็บไว้ {memory.Lines.Count} บรรทัด: {memory.Lines[0]}");

// --- 4) IComparable ทำให้ Sort() รู้วิธีเรียง ---
List<Job> jobs = [new("ซ่อมไฟ", 3), new("อุดรอยรั่ว", 1), new("กินข้าว", 5)];
jobs.Sort();
foreach (Job job in jobs)
{
    Console.WriteLine($"{job.Priority}. {job.Title}");
}

interface IRepairable
{
    string Repair();
}

interface IChargeable
{
    int Battery { get; }
    void Charge();
}

class Door : IRepairable
{
    public string Repair() => "ประตู: เปลี่ยนบานพับ";
}

class Drone : IRepairable, IChargeable
{
    public int Battery { get; private set; } = 20;
    public string Repair() => "โดรน: เปลี่ยนใบพัด";
    public void Charge() => Battery = 100;
}

interface ILogger
{
    void Log(string message);
}

class ConsoleLogger : ILogger
{
    public void Log(string message) => Console.WriteLine($"LOG {message}");
}

class MemoryLogger : ILogger
{
    public List<string> Lines { get; } = [];
    public void Log(string message) => Lines.Add(message);
}

class Ship
{
    private readonly string name;
    private readonly ILogger logger;

    public Ship(string name, ILogger logger)
    {
        this.name = name;
        this.logger = logger;
    }

    public void Launch() => logger.Log($"{name} ออกเดินทาง");
}

class Job : IComparable<Job>
{
    public string Title { get; }
    public int Priority { get; }

    public Job(string title, int priority)
    {
        Title = title;
        Priority = priority;
    }

    public int CompareTo(Job? other) => other is null ? 1 : Priority.CompareTo(other.Priority);
}
