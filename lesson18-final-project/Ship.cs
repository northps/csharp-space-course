// ตัวยาน: เก็บระบบทั้งหมดและกฎของการซ่อม
namespace Northstar;

// exception ของเกมเอง (บทที่ 14): ผู้เรียกจับแยกจาก error อื่นได้
class RepairException : Exception
{
    public RepairException(string message) : base(message) { }
}

// ข้อมูลที่บันทึกลงไฟล์ (บทที่ 16): เก็บแค่ตัวเลข ไม่เก็บออบเจกต์ทั้งก้อน
record SaveData(int Energy, Dictionary<string, int> Health);

class Ship
{
    public const int EscapeLevel = 80;

    private readonly List<ShipSystem> systems;

    public int Energy { get; private set; }
    public IReadOnlyList<ShipSystem> Systems => systems;

    public Ship(int energy, IEnumerable<ShipSystem> systems)
    {
        Energy = energy;
        this.systems = [.. systems];
    }

    // สภาพยานตอนเริ่มเกม
    public static Ship CreateDamaged() => new(200, [new LifeSupport(40), new Engine(20), new Airlock(65)]);

    public bool ReadyToEscape => systems.All(s => s.Health >= EscapeLevel);

    // LINQ (บทที่ 15): ระบบวิกฤต เรียงจากแย่สุด
    public IEnumerable<ShipSystem> CriticalFirst() => systems.Where(s => s.IsCritical).OrderBy(s => s.Health);

    public ShipSystem Find(string name)
    {
        return systems.FirstOrDefault(s => s.Name.Equals(name, StringComparison.OrdinalIgnoreCase))
            ?? throw new RepairException($"ไม่มีระบบชื่อ '{name}'");
    }

    // ซ่อมแล้วคืนพลังงานที่ใช้ไป ถ้าทำไม่ได้โยน RepairException และไม่เปลี่ยนอะไรเลย
    public int Repair(string name, int points)
    {
        if (points <= 0) throw new RepairException("จำนวนที่ซ่อมต้องมากกว่า 0");

        ShipSystem system = Find(name);
        int useful = Math.Min(points, 100 - system.Health);    // ซ่อมเกิน 100 ไม่ได้ ไม่คิดเงินส่วนเกิน
        if (useful == 0) throw new RepairException($"{system.Name} สมบูรณ์อยู่แล้ว");

        int cost = useful * system.EnergyPerPoint;
        if (cost > Energy) throw new RepairException($"พลังงานไม่พอ ต้องใช้ {cost} แต่มี {Energy}");

        Energy -= cost;
        system.Health += useful;
        return cost;
    }

    // async (บทที่ 17): สแกนทุกระบบพร้อมกัน
    public async Task<string[]> ScanAsync()
    {
        return await Task.WhenAll(systems.Select(ScanOneAsync));
    }

    private static async Task<string> ScanOneAsync(ShipSystem system)
    {
        await Task.Delay(100 + system.Name.Length * 20);       // จำลองเวลาที่เซนเซอร์ตอบ
        return system.IsCritical ? $"{system.Name}: วิกฤต ควรซ่อมก่อน" : $"{system.Name}: ใช้งานได้";
    }

    public SaveData ToSaveData() => new(Energy, systems.ToDictionary(s => s.Name, s => s.Health));

    public void Restore(SaveData data)
    {
        Energy = data.Energy;
        foreach (ShipSystem system in systems)
        {
            if (data.Health.TryGetValue(system.Name, out int health)) system.Health = health;
        }
    }
}
