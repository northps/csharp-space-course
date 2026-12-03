// บทที่ 11: การห่อหุ้ม
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) คลาสรักษากฎของตัวเอง ---
var tank = new FuelTank(capacity: 100);
tank.Fill(250);
Console.WriteLine($"เติม 250 -> {tank.Amount}/{tank.Capacity} ({tank.Percent}%)");
Console.WriteLine($"ใช้ 30: {tank.TryUse(30)}, ใช้ 500: {tank.TryUse(500)}, ใช้ -10: {tank.TryUse(-10)}");
Console.WriteLine($"เหลือ {tank.Amount}");

// --- 2) property ที่บีบค่าให้อยู่ในช่วง ---
var room = new Room { Name = "Cryo", Oxygen = 150 };
Console.WriteLine($"{room.Name}: {room.Oxygen}% ปลอดภัย: {room.IsSafe}");
room.Oxygen = -20;
Console.WriteLine($"{room.Name}: {room.Oxygen}% ปลอดภัย: {room.IsSafe}");

// --- 3) ลิสต์ที่เปิดให้อ่านอย่างเดียว ---
var bag = new Bag();
foreach (string item in new[] { "Tape", "Rope", "Lamp" })
{
    Console.WriteLine($"{item}: {(bag.TryAdd(item) ? "ใส่แล้ว" : "กระเป๋าเต็ม")}");
}
Console.WriteLine(string.Join(", ", bag.Items));

// --- 4) record เทียบด้วยค่า ---
var a = new Position(3, 4);
var moved = a with { Y = 9 };
Console.WriteLine($"{a} == (3,4)? {a == new Position(3, 4)}, ย้ายไป {moved}");

class FuelTank
{
    public int Capacity { get; }
    public int Amount { get; private set; }
    public int Percent => Amount * 100 / Capacity;

    public FuelTank(int capacity) { Capacity = capacity; }

    public void Fill(int liters)
    {
        if (liters > 0) Amount = Math.Min(Amount + liters, Capacity);
    }

    public bool TryUse(int liters)
    {
        if (liters < 0 || liters > Amount) return false;
        Amount -= liters;
        return true;
    }
}

class Room
{
    private int oxygen;

    public required string Name { get; init; }

    public int Oxygen
    {
        get => oxygen;
        set => oxygen = Math.Clamp(value, 0, 100);
    }

    public bool IsSafe => oxygen >= 20;
}

class Bag
{
    private readonly List<string> items = [];
    public IReadOnlyList<string> Items => items;

    public bool TryAdd(string item)
    {
        if (items.Count >= 2) return false;
        items.Add(item);
        return true;
    }
}

record Position(int X, int Y);
