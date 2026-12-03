# บทที่ 10: คลาสและออบเจกต์ (Classes & Objects)

> **เป้าหมายของบทนี้**
> - รวมข้อมูลกับพฤติกรรมที่เกี่ยวข้องกันไว้ในคลาส
> - สร้างออบเจกต์ด้วย `new` และ constructor
> - เข้าใจ `this`, `static`, `null` และ reference ในหน่วยความจำ
> - แยกคลาสออกเป็นไฟล์ของตัวเอง

---

## 1. ทำไมต้องมีคลาส

ถ้าเก็บข้อมูลลูกเรือด้วยอาร์เรย์แยกกัน

```csharp
string[] names = { "Tonkla", "Maya" };
int[] oxygen = { 80, 100 };
// ถ้าเรียง names ใหม่แต่ลืมเรียง oxygen ข้อมูลจะสลับคนทันที
```

ของที่เกี่ยวข้องกันควรอยู่ด้วยกัน **คลาส** คือแบบแปลน บอกว่าของสิ่งหนึ่งมีข้อมูลอะไร และทำอะไรได้
**ออบเจกต์** คือของจริงที่สร้างจากแบบแปลน แบบแปลนเดียวสร้างได้หลายชิ้น แต่ละชิ้นมีข้อมูลของตัวเอง

ถ้าเคยใช้ไลบรารี Arduino เช่น `Servo door; door.attach(9);` นั่นคือคลาส `Servo` และออบเจกต์ `door`

## 2. สร้างคลาสแรก

```csharp
CrewMember maya = new CrewMember();
maya.Name = "Maya";
maya.Oxygen = 100;
maya.Breathe();
Console.WriteLine($"{maya.Name}: {maya.Oxygen}");   // Maya: 95

class CrewMember
{
    public string Name = "";      // field: ข้อมูล
    public int Oxygen;

    public void Breathe()         // method: พฤติกรรม
    {
        Oxygen -= 5;              // Oxygen ของออบเจกต์ที่ถูกเรียก
    }
}
```

- `public` แปลว่าใช้จากข้างนอกคลาสได้ บทหน้าจะเรียนการปิด
- `.` คือเข้าถึงสมาชิกของออบเจกต์
- ในไฟล์ที่มี top-level statements ต้องวาง `class` ไว้ **ล่างสุด**

## 3. Constructor: บังคับให้เกิดมาพร้อมข้อมูล

ตัวอย่างบน ถ้าลืมกำหนด `Name` ก็ได้ลูกเรือไม่มีชื่อ constructor คือเมธอดพิเศษที่ทำงานตอน `new`

```csharp
var tonkla = new CrewMember("Tonkla", 80);
var maya = new CrewMember("Maya");
Console.WriteLine($"{tonkla.Name} {tonkla.Oxygen}, {maya.Name} {maya.Oxygen}");

class CrewMember
{
    public string Name;
    public int Oxygen;

    public CrewMember(string name, int oxygen = 100)   // ชื่อเดียวกับคลาส ไม่มีชนิดที่คืน
    {
        Name = name;
        Oxygen = oxygen;
    }
}
```

เมื่อเขียน constructor ที่มีพารามิเตอร์แล้ว `new CrewMember()` เปล่า ๆ จะใช้ไม่ได้ (`CS7036`) ซึ่งเป็นสิ่งที่เราต้องการ

### `this`

`this` คือ "ออบเจกต์ตัวนี้" จำเป็นเมื่อชื่อพารามิเตอร์ซ้ำกับ field เช่น `this.name = name;`

## 4. เบื้องหลัง: stack กับ heap

```csharp
var a = new Box(10);
var b = a;                 // คัดลอกที่อยู่
b.Weight = 99;
Console.WriteLine(a.Weight);             // 99
Console.WriteLine(a == new Box(99));     // False คนละชิ้น แม้ข้อมูลเหมือนกัน

class Box
{
    public int Weight;
    public Box(int weight) { Weight = weight; }
}
```

```
stack                 heap
a ──────────┐
            ├──────▶ Box { Weight = 99 }
b ──────────┘
```

`new` จองที่บน heap แล้วคืนที่อยู่ คลาสเป็น reference type เหมือนอาร์เรย์
ออบเจกต์ที่ไม่มีใครชี้ถึงแล้ว **garbage collector** จะเก็บคืนเอง ไม่ต้อง `delete` แบบ C++

### `null`

```csharp
string? nickname = null;                 // ? บอกว่าเป็น null ได้
Console.WriteLine(nickname?.Length);     // ถ้า null ก็ได้ null ไม่พัง
Console.WriteLine(nickname?.Length ?? 0);// 0
```

`null` คือไม่ได้ชี้ไปที่ไหน ถ้าเรียกสมาชิกผ่าน `null` ตรง ๆ จะเจอ `NullReferenceException` คำเตือน `CS8602` ช่วยบอกล่วงหน้า อย่ามองข้าม

## 5. `static`: ของส่วนกลาง

```csharp
var d1 = new Door();
var d2 = new Door();
Console.WriteLine($"{d1.Id} {d2.Id} รวม {Door.Count}");   // 1 2 รวม 2

class Door
{
    public static int Count;      // มีชุดเดียว ใช้ร่วมกันทั้งคลาส
    public int Id;                // แต่ละออบเจกต์มีของตัวเอง

    public Door()
    {
        Count++;
        Id = Count;
    }
}
```

เรียกสมาชิก `static` ผ่านชื่อคลาส เช่น `Math.Max`, `Console.WriteLine`

## 6. `ToString()`

```csharp
Console.WriteLine(new Tank(40));     // ถัง 40 ลิตร

class Tank
{
    public int Liters;
    public Tank(int liters) { Liters = liters; }
    public override string ToString() => $"ถัง {Liters} ลิตร";
}
```

ถ้าไม่เขียน จะแสดงแค่ชื่อคลาส คำว่า `override` จะเข้าใจเต็ม ๆ ในบทที่ 12

## 7. แยกไฟล์

โปรแกรมจริงแยกคลาสละไฟล์ เช่น `CrewMember.cs` อยู่ข้าง `Program.cs` ไม่ต้อง `#include` เพราะ `dotnet` รวมทุก `.cs` ในโปรเจกต์ให้เอง

```csharp
// ไฟล์ CrewMember.cs
namespace Northstar;            // ชื่อกลุ่ม กันชื่อคลาสชนกัน

class CrewMember
{
    public string Name = "";
}
```

แล้วใน `Program.cs` เขียน `using Northstar;` ไว้บนสุด

## 8. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `NullReferenceException` | ตัวแปรเป็น `null` | สร้างด้วย `new` หรือตรวจ `null` |
| `CS7036` | `new` โดยไม่ส่งค่าที่ constructor ต้องการ | ใส่ให้ครบ |
| `CS8803` | มีคำสั่ง top-level หลัง `class` | ย้าย `class` ลงล่าง |
| `CS0120` | เรียกสมาชิกปกติผ่านชื่อคลาส | สร้างออบเจกต์ก่อน |
| `CS8618` | field ที่ห้าม null ไม่ถูกกำหนดค่า | กำหนดใน constructor |
| ค่าใน field ไม่เปลี่ยนหลัง `new` | เขียน `name = name;` | ใช้ `this.name = name;` |

## 9. สรุป

- คลาสคือแบบแปลน ออบเจกต์คือของจริง
- constructor ทำให้ออบเจกต์เกิดมาพร้อมใช้
- ตัวแปรออบเจกต์เก็บที่อยู่ ไม่ใช่ตัวข้อมูล
- `static` เป็นของคลาส ไม่ใช่ของออบเจกต์

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs) และ [CrewMember.cs](CrewMember.cs)

## 10. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1:** คลาส `Planet` มีชื่อและแรงโน้มถ่วง พร้อมเมธอด `WeightOf(double kg)` คืนน้ำหนักเป็นนิวตัน

**ข้อ 2:** คลาส `FuelTank` มีความจุและปริมาณ เมธอด `Fill` ห้ามเกินความจุ `Use` คืน `false` ถ้าไม่พอ

**ข้อ 3:** สร้าง `List<FuelTank>` 3 ถัง หาถังที่มีเชื้อเพลิงมากสุด

**ข้อ 4:** คลาส `Ticket` ที่แต่ละใบมีเลขรันอัตโนมัติจาก `static`

**ข้อ 5: ทายผล** ก่อนรัน โค้ดนี้แสดงอะไร เพราะอะไร

```csharp
var x = new Robot("R1");
var y = x;
var z = new Robot("R1");
y.Name = "R2";
Console.WriteLine($"{x.Name} {z.Name} {x == y} {x == z}");

class Robot
{
    public string Name;
    public Robot(string name) { Name = name; }
}
```

**ข้อ 6: Debug** ทำไมแสดงชื่อว่าง

```csharp
Console.WriteLine($"[{new Pilot("Maya").name}]");

class Pilot
{
    public string name = "";
    public Pilot(string name) { name = name; }
}
```

---

➡️ บทถัดไป: [บทที่ 11: การห่อหุ้ม](../lesson11-encapsulation/README.md)
