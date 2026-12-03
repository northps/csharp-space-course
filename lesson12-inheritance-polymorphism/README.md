# บทที่ 12: การสืบทอดและพหุสัณฐาน (Inheritance & Polymorphism)

> **เป้าหมายของบทนี้**
> - สร้างคลาสลูกที่ต่อยอดจากคลาสแม่
> - ใช้ `virtual`, `override`, `base` และ `abstract`
> - ทำงานกับของหลายแบบผ่านชนิดเดียว (polymorphism)
> - รู้ว่าเมื่อไรไม่ควรใช้ inheritance

---

## 1. การสืบทอด

เซนเซอร์อุณหภูมิกับเซนเซอร์ความดันมีชื่อและสถานะเปิดปิดเหมือนกัน ไม่ควรเขียนซ้ำ

```csharp
var t = new TemperatureSensor("T1");
t.TurnOn();                                   // มาจากคลาสแม่
Console.WriteLine($"{t.Name} {t.IsOn} {t.Celsius}");

class Sensor                                  // คลาสแม่ (base class)
{
    public string Name { get; }
    public bool IsOn { get; private set; }
    public Sensor(string name) { Name = name; }
    public void TurnOn() => IsOn = true;
}

class TemperatureSensor : Sensor              // คลาสลูก (derived class)
{
    public double Celsius { get; set; } = 25;
    public TemperatureSensor(string name) : base(name) { }   // ส่งต่อให้ constructor แม่
}
```

- `: Sensor` อ่านว่า "**เป็น** Sensor ชนิดหนึ่ง" (is-a)
- constructor ของแม่ทำงานก่อนลูก
- C# สืบทอดได้จากคลาสแม่ **เพียงคลาสเดียว**
- `private` ลูกก็เข้าไม่ถึง ถ้าจะให้ลูกใช้ได้แต่คนนอกใช้ไม่ได้ ใช้ `protected`

## 2. `virtual` กับ `override`

```csharp
Alarm[] alarms = { new Alarm(), new FireAlarm(), new LeakAlarm() };
foreach (Alarm alarm in alarms)
{
    Console.WriteLine(alarm.Message());
}
// แจ้งเตือน
// ไฟไหม้! ใช้ถังดับเพลิง
// แจ้งเตือน: อากาศรั่ว

class Alarm
{
    public virtual string Message() => "แจ้งเตือน";            // ลูกเปลี่ยนได้
}

class FireAlarm : Alarm
{
    public override string Message() => "ไฟไหม้! ใช้ถังดับเพลิง";
}

class LeakAlarm : Alarm
{
    public override string Message() => base.Message() + ": อากาศรั่ว";   // ต่อยอดของแม่
}
```

นี่คือ **polymorphism**: ลูปไม่รู้และไม่ต้องรู้ว่าเป็นสัญญาณแบบไหน แต่ละตัวตอบในแบบของตัวเอง
ถ้าวันหน้ามีสัญญาณใหม่ แค่เพิ่มคลาส ลูปเดิมไม่ต้องแก้ ต่างจาก `if` ยาว ๆ ที่ต้องตามแก้ทุกจุด

### เบื้องหลัง

ตัวแปร `alarm` มีสองชนิดให้คิด

- **ชนิดตอนคอมไพล์** (`Alarm`) กำหนดว่าเรียกอะไรได้บ้าง
- **ชนิดจริงตอนรัน** (`FireAlarm`) กำหนดว่าเมธอด `virtual` ตัวไหนทำงาน

ออบเจกต์ทุกชิ้นบน heap มีตัวชี้ไปยังข้อมูลชนิดของมัน ซึ่งมีตารางเมธอด `virtual` (vtable) ระบบเปิดตารางนี้ตอนเรียก

## 3. `abstract`: แบบแปลนที่ยังไม่ครบ

`Sensor` เฉย ๆ ไม่ควรสร้างได้ เพราะไม่รู้จะวัดอะไร

```csharp
List<Sensor> sensors = [new HeatSensor(), new OxygenSensor()];
foreach (Sensor s in sensors) Console.WriteLine(s.Report());

// new Sensor();    // ❌ CS0144 สร้างจากคลาส abstract ไม่ได้

abstract class Sensor
{
    public abstract string Unit { get; }        // ไม่มีเนื้อใน ลูกต้องเขียน
    public abstract double Read();
    public string Report() => $"{Read()} {Unit}";   // ใช้ร่วมกันได้เลย
}

class HeatSensor : Sensor
{
    public override string Unit => "C";
    public override double Read() => 36.5;
}

class OxygenSensor : Sensor
{
    public override string Unit => "%";
    public override double Read() => 98;
}
```

## 4. ตรวจและแปลงชนิด

```csharp
List<Tool> tools = [new Torch(), new Wrench()];
foreach (Tool tool in tools)
{
    if (tool is Torch torch)                 // ตรวจและแปลงพร้อมกัน
    {
        Console.WriteLine($"แบตไฟฉาย {torch.Battery}%");
    }
}

class Tool { }
class Torch : Tool { public int Battery = 80; }
class Wrench : Tool { }
```

ลูกใส่ในตัวแปรแม่ได้เสมอ แต่แม่ใส่ในตัวแปรลูกต้องตรวจก่อน `(Torch)tool` ถ้าไม่ใช่จริงจะเจอ `InvalidCastException`
ถ้าเห็นตัวเองเขียน `is` หลายชั้น แปลว่าน่าจะเปลี่ยนเป็นเมธอด `virtual`

ทุกคลาสสืบทอดจาก `object` นี่คือเหตุผลที่ `ToString()` มีอยู่ทุกที่และต้อง `override`

## 5. Composition: "มี" แทน "เป็น"

ยาน **มี** เครื่องยนต์ ไม่ได้ **เป็น** เครื่องยนต์ จึงไม่ควรสืบทอด

```csharp
var ship = new Ship();
Console.WriteLine(ship.Launch());

class Engine { public string Start() => "เครื่องยนต์ติด"; }

class Ship
{
    private readonly Engine engine = new();      // has-a
    public string Launch() => engine.Start() + " ยานขึ้น";
}
```

ถ้าลังเล ให้เลือก composition ก่อน เพราะเปลี่ยนชิ้นส่วนง่ายกว่า สายสืบทอดที่ลึกเกิน 2–3 ชั้นมักอ่านยาก

## 6. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `CS0506` | `override` เมธอดที่ไม่ได้เป็น `virtual` | เพิ่ม `virtual` ที่แม่ |
| คำเตือน `CS0114` แล้วเมธอดแม่ทำงานแทน | ลืม `override` | ใส่ `override` |
| `CS0534` | ลูกเขียนสมาชิก `abstract` ไม่ครบ | เขียนให้ครบ |
| `CS7036` ที่ constructor ลูก | แม่ต้องการพารามิเตอร์ | `: base(...)` |
| `CS1061` | เรียกของลูกผ่านตัวแปรชนิดแม่ | `is Torch torch` |

## 7. สรุป

- inheritance ใช้กับความสัมพันธ์ "เป็น" เท่านั้น
- `virtual` ให้ลูกเปลี่ยนได้ `abstract` บังคับให้ลูกเขียน
- polymorphism ทำให้เพิ่มของใหม่โดยไม่แก้โค้ดเดิม
- ลังเลให้ใช้ composition

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 8. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: รูปทรง** `abstract class Shape` มี `Area()` สร้าง `Circle` และ `Rectangle` แล้วรวมพื้นที่ทั้งลิสต์

**ข้อ 2: หุ่นยนต์** `Robot` มี `virtual string Work()` สร้าง `RepairBot` และ `MedicBot` ที่ต่อยอดข้อความของแม่ด้วย `base`

**ข้อ 3: ความเสียหาย** `Hazard` มีชื่อและ `Damage()` ทำ `Fire` (10 ต่อระดับ) และ `Radiation` (ระดับยกกำลังสอง) คำนวณพลังชีวิตที่เหลือจาก 100

**ข้อ 4: แยกแยะ** ข้อใดควร "เป็น" ข้อใดควร "มี" : ยานกับลูกเรือ, ยานกู้ภัยกับยาน, ประตูกับตัวล็อก

**ข้อ 5: Debug** ทำไมแสดง `...` แทน `Beep`

```csharp
Device d = new Beeper();
Console.WriteLine(d.Sound());

class Device
{
    public string Sound() => "...";
}

class Beeper : Device
{
    public string Sound() => "Beep";
}
```

---

➡️ บทถัดไป: [บทที่ 13: อินเทอร์เฟซ](../lesson13-interfaces/README.md)
