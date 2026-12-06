# เฉลยแบบฝึกหัด บทที่ 18

บทนี้ต่างจากบทอื่น: เฉลยแต่ละข้อคือ **โค้ดที่เพิ่มเข้าไปในโปรเจกต์** ไม่ใช่โปรแกรมเดี่ยว แต่ละข้อบอกว่าต้องใส่ไว้ในไฟล์ไหน ตรงไหน

## ข้อ 1: แบตสำรอง

**Ship.cs** เพิ่มในคลาส `Ship`

```csharp
private int spareBatteries = 3;

// คืนจำนวนแบตที่เหลือ
public int Recharge()
{
    if (spareBatteries == 0) throw new RepairException("แบตสำรองหมดแล้ว");
    spareBatteries--;
    Energy += 30;
    return spareBatteries;
}
```

**Program.cs** เพิ่มใน `switch`

```csharp
case "recharge":
    int left = ship.Recharge();
    Console.WriteLine($"+30 พลังงาน เหลือแบตสำรอง {left} ก้อน");
    break;
```

**ประเด็น:** `Energy` มี `private set` จึงเพิ่มพลังงานจาก `Program.cs` ตรง ๆ ไม่ได้ ต้องผ่านเมธอดของ `Ship` ซึ่งรักษากฎเรื่องจำนวนแบตได้ และใช้ `RepairException` เดิมได้เลย เพราะ `catch` ที่มีอยู่แสดงข้อความให้แล้ว (ถ้าอยากให้ชื่อตรงความหมายขึ้น เปลี่ยนชื่อเป็น `ShipException` ได้)

## ข้อ 2: ระบบใหม่

**ShipSystems.cs** เพิ่มคลาส

```csharp
class Shield : ShipSystem
{
    public Shield(int health) : base("shield", health) { }

    public override int EnergyPerPoint => 3;
    public override bool IsCritical => Health < 20;
}
```

**Ship.cs** แก้ `CreateDamaged`

```csharp
public static Ship CreateDamaged() =>
    new(200, [new LifeSupport(40), new Engine(20), new Airlock(65), new Shield(50)]);
```

**ประเด็น:** ไม่ต้องแก้ `status`, `scan`, `repair`, `save` เลย เพราะทุกอย่างทำงานผ่าน `ShipSystem` นี่คือประโยชน์ของ polymorphism
เกราะต้องใช้อีก 30 × 3 = 90 รวมเป็น 265 มากกว่า 200 จึงชนะไม่ได้ถ้าไม่มีแบตสำรอง (200 + 90 = 290 พอ)
เซฟเก่าที่ไม่มี `shield` ยังโหลดได้ เพราะ `Restore` ข้ามชื่อที่ไม่มีในไฟล์

## ข้อ 3: ที่ปรึกษา

**Ship.cs** เพิ่ม property

```csharp
public int EnergyNeededToEscape =>
    systems.Sum(s => Math.Max(0, EscapeLevel - s.Health) * s.EnergyPerPoint);
```

**Program.cs** เพิ่มท้าย `PrintStatus`

```csharp
Console.WriteLine($"ต้องใช้พลังงานอีก {s.EnergyNeededToEscape} จึงจะหนีได้ (มี {s.Energy})");
```

**ประเด็น:** `Math.Max(0, ...)` กันระบบที่เกิน 80 แล้วไม่ให้ได้ค่าติดลบมาหักออก

## ข้อ 4: ย้อนกลับ

**Program.cs** ประกาศก่อนลูป `while`

```csharp
var history = new Stack<SaveData>();
```

แก้กรณี `"repair"` ให้เก็บสภาพก่อนซ่อม

```csharp
SaveData before = ship.ToSaveData();
int cost = ship.Repair(parts[1], points);
history.Push(before);                      // เก็บเมื่อซ่อมสำเร็จเท่านั้น
Console.WriteLine($"ซ่อม {parts[1]} แล้ว ใช้พลังงาน {cost}");
break;
```

เพิ่มกรณีใหม่

```csharp
case "undo":
    if (history.TryPop(out SaveData? previous))
    {
        ship.Restore(previous);
        Console.WriteLine("ย้อนกลับแล้ว");
    }
    else
    {
        Console.WriteLine("ไม่มีอะไรให้ย้อน");
    }
    break;
```

**ประเด็น:** ใช้ `SaveData` ที่มีอยู่แล้วเป็นภาพถ่ายสภาพยาน `ToSaveData()` สร้าง `Dictionary` ใหม่ทุกครั้ง ภาพเก่าจึงไม่เปลี่ยนตาม ถ้า `Push` ก่อน `Repair` แล้วซ่อมไม่สำเร็จ จะได้ภาพซ้ำที่ไม่มีความหมาย

## ข้อ 5: บันทึกการเดินทาง

**Program.cs** ประกาศก่อนลูป

```csharp
string logPath = Path.Combine(Path.GetTempPath(), "northstar7-log.txt");
```

เพิ่มหลังบรรทัด `if (parts.Length == 0) continue;`

```csharp
File.AppendAllText(logPath, $"{ship.Energy}\t{line}{Environment.NewLine}");
```

**ประเด็น:** `AppendAllText` เปิด เขียน และปิดไฟล์ให้ในครั้งเดียว จึงไม่ต้อง `using` ถ้าคำสั่งเยอะมากจนช้า ค่อยเปลี่ยนเป็น `StreamWriter` ที่เปิดค้างไว้ตลอดเกม

## ข้อ 6: ทดสอบอัตโนมัติ

สร้างไฟล์ใหม่ **SelfTest.cs**

```csharp
namespace Northstar;

static class SelfTest
{
    public static void Run()
    {
        int passed = 0, failed = 0;

        void Check(string name, bool ok)
        {
            Console.WriteLine($"{(ok ? "ผ่าน" : "ไม่ผ่าน")}: {name}");
            if (ok) passed++; else failed++;
        }

        // ซ่อม engine 10 หน่วย ต้องใช้ 20
        var ship = Ship.CreateDamaged();
        int before = ship.Energy;
        int cost = ship.Repair("engine", 10);
        Check("engine 10 หน่วยใช้พลังงาน 20", cost == 20 && ship.Energy == before - 20);

        // ซ่อมเกิน 100 ไม่คิดส่วนเกิน
        Check("airlock ซ่อมเกินคิดแค่ 35", ship.Repair("airlock", 999) == 35);

        // ชื่อผิดต้องโยน และไม่เปลี่ยนพลังงาน
        int energy = ship.Energy;
        bool threw = false;
        try { ship.Repair("warp", 5); } catch (RepairException) { threw = true; }
        Check("ชื่อผิดโยน RepairException", threw && ship.Energy == energy);

        // เซฟแล้วโหลดได้สภาพเดิม
        var store = new MemoryStore();
        store.Save(ship.ToSaveData());
        var other = Ship.CreateDamaged();
        other.Restore(store.Load()!);
        Check("เซฟโหลดผ่าน MemoryStore", other.Energy == ship.Energy && other.Find("engine").Health == 30);

        Console.WriteLine($"สรุป: ผ่าน {passed} ไม่ผ่าน {failed}");
    }
}
```

**Program.cs** เพิ่มใน `switch`

```csharp
case "selftest":
    SelfTest.Run();
    break;
```

**ประเด็น:** ทดสอบได้ทั้งหมดโดยไม่ต้องพิมพ์ทีละคำสั่งและไม่ต้องสร้างไฟล์ เพราะกฎอยู่ใน `Ship` ที่ไม่ยุ่งกับหน้าจอ และที่เก็บเปลี่ยนเป็น `MemoryStore` ได้
งานจริงจะแยกเป็นโปรเจกต์ทดสอบด้วยเครื่องมืออย่าง xUnit (`dotnet new xunit`) ซึ่งทำสิ่งเดียวกันนี้แต่ครบกว่า
