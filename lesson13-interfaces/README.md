# บทที่ 13: อินเทอร์เฟซ (Interfaces)

> **เป้าหมายของบทนี้**
> - เข้าใจ interface ในฐานะ "สัญญา" ว่าทำอะไรได้
> - ให้คลาสหนึ่งมีหลายความสามารถ
> - ลดการผูกติดกันของโค้ดด้วย dependency injection
> - เลือกระหว่าง interface กับ abstract class

---

## 1. Interface คือสัญญา

ปลั๊กไฟไม่สนว่าคุณเสียบพัดลมหรือทีวี ขอแค่ขาปลั๊กตรงมาตรฐาน **interface** คือมาตรฐานนั้น บอกว่า **ต้องทำอะไรได้** แต่ไม่บอกว่า **ทำอย่างไร**

```csharp
List<IRepairable> broken = [new Door(), new Radio()];
foreach (IRepairable item in broken)
{
    Console.WriteLine(item.Repair());
}

interface IRepairable                    // ธรรมเนียม: ขึ้นต้นด้วย I
{
    string Repair();                     // เป็น public โดยปริยาย ไม่มีเนื้อใน
}

class Door : IRepairable
{
    public string Repair() => "เปลี่ยนบานพับ";
}

class Radio : IRepairable
{
    public string Repair() => "บัดกรีเสาอากาศ";
}
```

`Door` กับ `Radio` ไม่ใช่ญาติกัน ไม่มีแม่ร่วมที่สมเหตุสมผล แต่ซ่อมได้เหมือนกัน interface จึงเหมาะกว่า inheritance

## 2. มีหลายความสามารถได้

```csharp
var drone = new Drone();
Console.WriteLine(drone.Fly());
if (drone is IChargeable c) c.Charge();
Console.WriteLine(drone.Battery);        // 100

interface IFlyable { string Fly(); }
interface IChargeable
{
    int Battery { get; }                 // ใส่ property ได้
    void Charge();
}

class Drone : IFlyable, IChargeable      // คั่นด้วย ,
{
    public int Battery { get; private set; } = 20;
    public string Fly() => "บินขึ้น";
    public void Charge() => Battery = 100;
}
```

สืบทอดคลาสได้หนึ่ง แต่ทำตาม interface ได้ไม่จำกัด ถ้ามีทั้งคู่ คลาสแม่ต้องมาก่อน: `class Drone : Machine, IFlyable`

## 3. ทำไมสำคัญ: ไม่ผูกติดกับของจริง

```csharp
var console = new Ship(new ConsoleLogger());
console.Launch();

var memory = new MemoryLogger();
new Ship(memory).Launch();
Console.WriteLine($"เก็บได้ {memory.Lines.Count} บรรทัด");

interface ILogger { void Log(string message); }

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
    private readonly ILogger logger;
    public Ship(ILogger logger) { this.logger = logger; }    // รับเข้ามา ไม่ new เอง
    public void Launch() => logger.Log("ปล่อยยาน");
}
```

`Ship` รู้แค่ว่ามีอะไรบางอย่างที่ `Log` ได้ การส่งของที่ต้องใช้เข้ามาทาง constructor เรียกว่า **dependency injection** ได้ประโยชน์คือ

- เปลี่ยนจากแสดงจอเป็นเขียนไฟล์ โดยไม่แตะ `Ship`
- ทดสอบง่าย ใช้ `MemoryLogger` แล้วตรวจข้อความที่เก็บไว้

เทียบกับ Arduino: เขียนโค้ดที่รับ "ตัวอ่านค่าใด ๆ" ก็ทดสอบด้วยค่าปลอมได้โดยไม่ต้องต่อเซนเซอร์จริง

## 4. Interface ใน .NET ที่เจอบ่อย

| Interface | สัญญาว่า |
|---|---|
| `IEnumerable<T>` | ใช้กับ `foreach` ได้ |
| `IComparable<T>` | เทียบลำดับได้ ใช้กับ `Sort()` |
| `IDisposable` | มีของต้องคืน ใช้กับ `using` (บทที่ 16) |

```csharp
List<Task7> tasks = [new("ซ่อมไฟ", 3), new("อุดรอยรั่ว", 1), new("กินข้าว", 5)];
tasks.Sort();                                  // ใช้ CompareTo ของเรา
foreach (Task7 t in tasks) Console.WriteLine($"{t.Priority} {t.Title}");

class Task7 : IComparable<Task7>
{
    public string Title { get; }
    public int Priority { get; }

    public Task7(string title, int priority)
    {
        Title = title;
        Priority = priority;
    }

    // ติดลบ = มาก่อน, 0 = เท่ากัน, บวก = มาหลัง
    public int CompareTo(Task7? other) => Priority.CompareTo(other?.Priority ?? 0);
}
```

(ตั้งชื่อ `Task7` เพื่อไม่ให้สับสนกับ `Task` ของ .NET ในบทที่ 17)

## 5. Interface หรือ abstract class

| คำถาม | interface | abstract class |
|---|---|---|
| ความหมาย | **ทำได้** (can-do) | **เป็น** (is-a) |
| กี่ตัวต่อคลาส | หลายตัว | ตัวเดียว |
| เก็บข้อมูล (field) | ไม่ได้ | ได้ |
| เหมาะกับ | ของที่ไม่ใช่ญาติแต่ทำสิ่งเดียวกันได้ | ญาติที่แบ่งโค้ดกันใช้ |

interface รุ่นใหม่มีเมธอดที่มีเนื้อในได้ (default implementation) แต่ยังเก็บ field ของออบเจกต์ไม่ได้ ใช้เท่าที่จำเป็น

## 6. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `CS0535` | เขียนสมาชิกไม่ครบสัญญา | เขียนให้ครบ (`Ctrl+.` ให้ VS Code สร้างโครงให้) |
| `CS0737` | เมธอดไม่ได้เป็น `public` | ใส่ `public` |
| `CS0144` | `new IRepairable()` | สร้างจากคลาสที่ทำตามสัญญา |
| `CS1722` | เขียน interface ก่อนคลาสแม่ | คลาสแม่ต้องอยู่แรก |
| interface ใหญ่จนคลาสต้องเขียนเมธอดว่าง ๆ | สัญญารวมหลายเรื่อง | แยกเป็น interface เล็ก ๆ |

## 7. สรุป

- interface บอกว่าทำอะไรได้ ไม่บอกวิธี
- คลาสหนึ่งทำตามได้หลาย interface
- รับ interface ทาง constructor ทำให้เปลี่ยนและทดสอบง่าย
- ทำให้เล็กและเจาะจง

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 8. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1:** `ISwitchable` มี `IsOn` และ `Toggle()` ทำ `Lamp` และ `Fan` แล้วสลับทุกตัวในลิสต์

**ข้อ 2:** `IPowerSource` มี `Output` ทำ `SolarPanel` และ `Reactor` เขียนเมธอดรวมกำลังไฟจาก `IEnumerable<IPowerSource>`

**ข้อ 3:** `ISensor` กับ `FakeSensor` ที่คืนค่าจากอาร์เรย์ทีละตัว แล้วทดสอบคลาส `Alarm` ที่เตือนเมื่อค่าเกิน 60

**ข้อ 4:** เรียง `List<Crew>` ตามออกซิเจนจากน้อยไปมากด้วย `IComparable<Crew>`

**ข้อ 5: ปรับโครงสร้าง** โค้ดนี้ทดสอบยากเพราะผูกกับหน้าจอ แก้ให้รับ interface

```csharp
new Navigator().Go("Mars");

class Navigator
{
    public void Go(string planet) => Console.WriteLine($"ไป {planet}");
}
```

---

➡️ บทถัดไป: [บทที่ 14: การจัดการข้อผิดพลาด](../lesson14-exceptions/README.md)
