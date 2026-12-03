# เฉลยแบบฝึกหัด บทที่ 12

## ข้อ 1: รูปทรง

```csharp
List<Shape> shapes = [new Circle(1), new Rectangle(2, 3)];
double total = 0;
foreach (Shape s in shapes) total += s.Area();
Console.WriteLine($"{total:F2}");    // 9.14

abstract class Shape
{
    public abstract double Area();
}

class Circle : Shape
{
    private readonly double radius;
    public Circle(double radius) { this.radius = radius; }
    public override double Area() => Math.PI * radius * radius;
}

class Rectangle : Shape
{
    private readonly double width, height;

    public Rectangle(double width, double height)
    {
        this.width = width;
        this.height = height;
    }

    public override double Area() => width * height;
}
```

## ข้อ 2: หุ่นยนต์

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Robot[] robots = { new RepairBot("R1"), new MedicBot("M1") };
foreach (Robot r in robots) Console.WriteLine(r.Work());

class Robot
{
    public string Name { get; }
    public Robot(string name) { Name = name; }
    public virtual string Work() => $"{Name} เริ่มงาน";
}

class RepairBot : Robot
{
    public RepairBot(string name) : base(name) { }
    public override string Work() => base.Work() + ": ซ่อมผนังยาน";
}

class MedicBot : Robot
{
    public MedicBot(string name) : base(name) { }
    public override string Work() => base.Work() + ": ดูแลลูกเรือ";
}
```

## ข้อ 3: ความเสียหาย

```csharp
int health = 100;
Hazard[] hazards = { new Fire(2), new Radiation(5) };
foreach (Hazard h in hazards)
{
    health = Math.Max(0, health - h.Damage());
    Console.WriteLine($"{h.Name} -{h.Damage()} => {health}");
}
// Fire -20 => 80
// Radiation -25 => 55

abstract class Hazard
{
    protected int Level { get; }
    public string Name { get; }

    protected Hazard(string name, int level)
    {
        Name = name;
        Level = level;
    }

    public abstract int Damage();
}

class Fire : Hazard
{
    public Fire(int level) : base("Fire", level) { }
    public override int Damage() => Level * 10;
}

class Radiation : Hazard
{
    public Radiation(int level) : base("Radiation", level) { }
    public override int Damage() => Level * Level;
}
```

## ข้อ 4: แยกแยะ

- ยานกับลูกเรือ: **มี** (`List<CrewMember>` ในยาน)
- ยานกู้ภัยกับยาน: **เป็น** (`class RescueShip : Ship`)
- ประตูกับตัวล็อก: **มี** เปลี่ยนตัวล็อกได้โดยไม่ต้องเปลี่ยนประตู

## ข้อ 5: Debug

```csharp
Device d = new Beeper();
Console.WriteLine(d.Sound());    // Beep

class Device
{
    public virtual string Sound() => "...";
}

class Beeper : Device
{
    public override string Sound() => "Beep";
}
```

**ประเด็น:** ถ้าไม่มี `virtual`/`override` ลูกแค่ "บัง" เมธอดแม่ ตัวที่ทำงานจึงเลือกตามชนิดของ **ตัวแปร** คอมไพเลอร์เตือน `CS0108` ไว้แล้ว
