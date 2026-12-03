# บทที่ 11: การห่อหุ้ม (Encapsulation)

> **เป้าหมายของบทนี้**
> - ป้องกันข้อมูลในออบเจกต์ไม่ให้ผิดกฎ
> - ใช้ `private` และ property (`get` / `set` / `init` / `required`)
> - สร้างข้อมูลที่ไม่เปลี่ยนแปลงด้วย `readonly` และ `record`

---

## 1. ปัญหาของ `public` field

```csharp
var tank = new Tank();
tank.Amount = -500;                  // เชื้อเพลิงติดลบ?! แต่คอมไพล์ผ่าน
Console.WriteLine(tank.Amount);

class Tank
{
    public int Amount;
}
```

เมื่อใครก็แก้ได้ เวลาค่าผิด คุณต้องตามหาทั้งโปรแกรม **encapsulation** คือซ่อนข้อมูล แล้วเปิดเฉพาะช่องทางที่รักษากฎให้ เหมือนตู้ ATM ที่ให้ถอนผ่านปุ่ม ไม่ให้ล้วงเงินเอง

กฎที่ต้องจริงเสมอ เช่น "0 ≤ Amount ≤ Capacity" เรียกว่า **invariant** หน้าที่ของคลาสคือรักษามัน

## 2. `private` กับ `public`

```csharp
var tank = new Tank();
Console.WriteLine(tank.Use(30));     // True
Console.WriteLine(tank.Use(500));    // False
// tank.amount = -500;               // ❌ CS0122 เข้าถึงไม่ได้

class Tank
{
    private int amount = 100;        // ใช้ได้เฉพาะในคลาสนี้

    public bool Use(int liters)
    {
        if (liters < 0 || liters > amount) return false;
        amount -= liters;
        return true;
    }
}
```

สมาชิกที่ไม่เขียนอะไรเลยจะเป็น `private` หลักคิดคือ **เริ่มที่ private แล้วเปิดเท่าที่จำเป็น**

## 3. Property: หน้าตาเหมือน field แต่เป็นเมธอด

```csharp
var room = new Room();
room.Oxygen = 150;                   // เรียก set
Console.WriteLine(room.Oxygen);      // เรียก get ได้ 100
Console.WriteLine(room.IsSafe);      // True

class Room
{
    private int oxygen;              // backing field

    public int Oxygen
    {
        get { return oxygen; }
        set { oxygen = Math.Clamp(value, 0, 100); }   // value คือค่าที่ส่งเข้ามา
    }

    public bool IsSafe => oxygen >= 20;               // คำนวณทุกครั้งที่อ่าน
}
```

เบื้องหลัง คอมไพเลอร์แปลงเป็นเมธอด `get_Oxygen()` และ `set_Oxygen(int value)`

### แบบอัตโนมัติ

ถ้าไม่มีกฎพิเศษ ให้คอมไพเลอร์สร้าง field ให้

```csharp
var crew = new Crew("Maya") { Role = "Pilot" };
crew.LevelUp();
Console.WriteLine($"{crew.Name} {crew.Role} {crew.Level}");   // Maya Pilot 2

class Crew
{
    public string Name { get; }                     // กำหนดได้เฉพาะใน constructor
    public int Level { get; private set; } = 1;     // อ่านได้ทุกคน แก้ได้เฉพาะในคลาส
    public string Role { get; init; } = "Cadet";    // กำหนดได้ตอนสร้างเท่านั้น

    public Crew(string name) { Name = name; }
    public void LevelUp() => Level++;
}
```

| รูปแบบ | ใครแก้ได้ เมื่อไร |
|---|---|
| `{ get; set; }` | ทุกคน ตลอดเวลา |
| `{ get; private set; }` | เฉพาะในคลาส |
| `{ get; init; }` | ตอนสร้างออบเจกต์ |
| `{ get; }` | ใน constructor |

### `field` keyword (C# 14)

ใน .NET 10 เขียนกฎได้โดยไม่ต้องประกาศ backing field เอง

```csharp
var room = new Room { Oxygen = 150 };
Console.WriteLine(room.Oxygen);      // 100

class Room
{
    public int Oxygen
    {
        get;
        set => field = Math.Clamp(value, 0, 100);
    }
}
```

## 4. `required`

```csharp
var mission = new Mission { Code = "NS7" };
Console.WriteLine(mission.Code);

class Mission
{
    public required string Code { get; init; }   // ไม่กำหนดตอนสร้าง = CS9035
}
```

## 5. ระวังลิสต์รั่ว

ซ่อนลิสต์ด้วย `private set` ยังไม่พอ เพราะคนนอกยัง `.Add()` ได้

```csharp
var bag = new Bag();
Console.WriteLine($"{bag.TryAdd("Tape")} {bag.TryAdd("Rope")} {bag.TryAdd("Lamp")}");  // True True False
Console.WriteLine(bag.Items.Count);       // 2
// bag.Items.Add("Bomb");                 // ❌ CS1061 ไม่มี Add

class Bag
{
    private readonly List<string> items = [];
    public IReadOnlyList<string> Items => items;     // เปิดให้อ่านอย่างเดียว

    public bool TryAdd(string item)
    {
        if (items.Count >= 2) return false;
        items.Add(item);
        return true;
    }
}
```

`readonly` ห้ามเปลี่ยนให้ `items` ไปชี้ลิสต์อื่น แต่ **ไม่ได้ห้าม** แก้ข้อมูลในลิสต์

## 6. `record`: ข้อมูลที่เทียบกันด้วยค่า

```csharp
var a = new Position(3, 4);
var b = new Position(3, 4);
Console.WriteLine(a == b);           // True เทียบค่าในตัว
Console.WriteLine(a);                // Position { X = 3, Y = 4 }
var c = a with { Y = 9 };            // สร้างตัวใหม่ที่ต่างบางค่า
Console.WriteLine(c.Y);              // 9

record Position(int X, int Y);
```

บรรทัดเดียวได้ constructor, property แบบ `init`, การเทียบค่า และ `ToString()` เหมาะกับข้อมูลล้วน ๆ

## 7. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| โปรแกรมดับด้วย Stack overflow | `set { Oxygen = value; }` เรียกตัวเองไม่จบ | ใช้ backing field หรือ `field` |
| `CS0122` | เข้าถึงสมาชิก `private` | ใช้ช่องทาง `public` |
| `CS0200` | กำหนดค่าให้ property ที่มีแต่ `get` | ส่งผ่าน constructor |
| `CS0272` | `set` เป็น `private` | เรียกเมธอดของคลาส |
| `CS8852` | แก้ property `init` หลังสร้าง | ใช้ `with` (record) หรือออกแบบใหม่ |

## 8. สรุป

- ซ่อนข้อมูล เปิดพฤติกรรม
- คลาสต้องรักษากฎของตัวเองได้ ไม่ว่าใครเรียก
- ข้อมูลที่ไม่จำเป็นต้องเปลี่ยน ก็อย่าให้เปลี่ยนได้

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 9. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: Thermostat** property `Target` ต้องอยู่ใน 16–30 เสมอ และ `TargetF` แสดงเป็นฟาเรนไฮต์ (อ่านอย่างเดียว)

**ข้อ 2: BankAccount** ยอดเงินอ่านได้อย่างเดียวจากข้างนอก `Deposit` และ `Withdraw` คืน `bool` ห้ามยอดติดลบหรือจำนวนเงินติดลบ

**ข้อ 3: DoorLock** เก็บ PIN แบบ private ใส่ผิด 3 ครั้งแล้วล็อกถาวร แม้ใส่ PIN ถูกก็ไม่เปิด

**ข้อ 4: record** สร้าง `Item(string Name, int Price)` ทดลอง `==` และ `with`

**ข้อ 5: Debug** โปรแกรมนี้ดับทันที แก้ให้ถูก

```csharp
var e = new Engine();
e.Power = 50;
Console.WriteLine(e.Power);

class Engine
{
    public int Power
    {
        get { return Power; }
        set { Power = value; }
    }
}
```

---

➡️ บทถัดไป: [บทที่ 12: การสืบทอดและพหุสัณฐาน](../lesson12-inheritance-polymorphism/README.md)
