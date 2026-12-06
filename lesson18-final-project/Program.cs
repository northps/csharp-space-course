// บทที่ 18: โปรเจกต์สุดท้าย ศูนย์ควบคุมยาน NORTHSTAR-7
// ไฟล์นี้ดูแลแค่การคุยกับผู้ใช้ กฎของเกมอยู่ใน Ship.cs
using Northstar;

Console.OutputEncoding = System.Text.Encoding.UTF8;

Ship ship = Ship.CreateDamaged();
ISaveStore store = new JsonFileStore(Path.Combine(Path.GetTempPath(), "northstar7-save.json"));

Console.WriteLine("=== NORTHSTAR-7 ศูนย์ควบคุม ===");
Console.WriteLine($"ซ่อมทุกระบบให้ถึง {Ship.EscapeLevel}% ก่อนพลังงานหมด");
PrintHelp();

while (!ship.ReadyToEscape)
{
    Console.Write($"\n[พลังงาน {ship.Energy}] > ");
    string? line = Console.ReadLine();
    if (line is null) break;                                 // ไม่มี input แล้ว
    if (Console.IsInputRedirected) Console.WriteLine(line);   // อ่านจากไฟล์ แสดงให้เห็นว่าพิมพ์อะไร

    string[] parts = line.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
    if (parts.Length == 0) continue;

    try
    {
        switch (parts[0].ToLower())
        {
            case "status":
                PrintStatus(ship);
                break;

            case "repair":
                if (parts.Length != 3 || !int.TryParse(parts[2], out int points))
                {
                    Console.WriteLine("ใช้แบบนี้: repair ชื่อระบบ จำนวน   เช่น repair engine 10");
                    break;
                }
                int cost = ship.Repair(parts[1], points);
                Console.WriteLine($"ซ่อม {parts[1]} แล้ว ใช้พลังงาน {cost}");
                break;

            case "scan":
                Console.WriteLine("กำลังสแกนทุกระบบพร้อมกัน...");
                foreach (string result in await ship.ScanAsync()) Console.WriteLine(result);
                break;

            case "save":
                store.Save(ship.ToSaveData());
                Console.WriteLine("บันทึกแล้ว");
                break;

            case "load":
                SaveData? data = store.Load();
                if (data is null)
                {
                    Console.WriteLine("ไม่มีเซฟ หรือเซฟเสีย");
                }
                else
                {
                    ship.Restore(data);
                    Console.WriteLine("โหลดเซฟแล้ว");
                }
                break;

            case "help":
                PrintHelp();
                break;

            case "exit":
                Console.WriteLine("ออกจากศูนย์ควบคุม");
                return;

            default:
                Console.WriteLine($"ไม่รู้จักคำสั่ง '{parts[0]}' พิมพ์ help เพื่อดูคำสั่ง");
                break;
        }
    }
    catch (RepairException ex)
    {
        Console.WriteLine($"ซ่อมไม่ได้: {ex.Message}");
    }
}

if (ship.ReadyToEscape)
{
    Console.WriteLine($"\nทุกระบบพร้อม! ยานหนีออกจากแถบอุกกาบาตได้ เหลือพลังงาน {ship.Energy}");
}

void PrintHelp()
{
    Console.WriteLine("คำสั่ง: status | repair ชื่อ จำนวน | scan | save | load | help | exit");
}

void PrintStatus(Ship s)
{
    foreach (ShipSystem system in s.Systems) Console.WriteLine(system);

    var urgent = s.CriticalFirst().Select(x => x.Name).ToList();
    Console.WriteLine(urgent.Count == 0 ? "ไม่มีระบบวิกฤต" : $"ควรซ่อมก่อน: {string.Join(", ", urgent)}");
}
