# เฉลยแบบฝึกหัด บทที่ 10

## ข้อ 1: Planet

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

var mars = new Planet("Mars", 3.71);
Console.WriteLine($"60 kg บน {mars.Name} = {mars.WeightOf(60):F1} N");   // 222.6 N

class Planet
{
    public string Name;
    public double Gravity;

    public Planet(string name, double gravity)
    {
        Name = name;
        Gravity = gravity;
    }

    public double WeightOf(double kg) => kg * Gravity;
}
```

## ข้อ 2: FuelTank

```csharp
var tank = new FuelTank(100);
tank.Fill(150);
Console.WriteLine(tank.Amount);      // 100
Console.WriteLine(tank.Use(30));     // True
Console.WriteLine(tank.Use(80));     // False
Console.WriteLine(tank.Amount);      // 70

class FuelTank
{
    public double Capacity;
    public double Amount;

    public FuelTank(double capacity) { Capacity = capacity; }

    public void Fill(double liters) => Amount = Math.Min(Amount + liters, Capacity);

    public bool Use(double liters)
    {
        if (liters > Amount) return false;
        Amount -= liters;
        return true;
    }
}
```

**ประเด็น:** กฎเรื่องเชื้อเพลิงอยู่ในคลาส แต่ `tank.Amount = 9999` ยังทำได้ บทที่ 11 จะปิดช่องนี้

## ข้อ 3: ถังที่มากสุด

```csharp
List<FuelTank> tanks = [new("A", 40), new("B", 75), new("C", 60)];

FuelTank fullest = tanks[0];
foreach (FuelTank t in tanks)
{
    if (t.Amount > fullest.Amount) fullest = t;
}
Console.WriteLine($"{fullest.Name} {fullest.Amount}");   // B 75

class FuelTank
{
    public string Name;
    public double Amount;

    public FuelTank(string name, double amount)
    {
        Name = name;
        Amount = amount;
    }
}
```

**ประเด็น:** `new("A", 40)` ละชื่อชนิดได้เมื่อคอมไพเลอร์รู้จากบริบท

## ข้อ 4: Ticket

```csharp
Console.WriteLine(new Ticket("Maya"));      // #001 Maya
Console.WriteLine(new Ticket("Tonkla"));    // #002 Tonkla

class Ticket
{
    static int lastNumber;
    public int Number;
    public string Owner;

    public Ticket(string owner)
    {
        Number = ++lastNumber;
        Owner = owner;
    }

    public override string ToString() => $"#{Number:D3} {Owner}";
}
```

## ข้อ 5: ทายผล

```csharp
var x = new Robot("R1");
var y = x;
var z = new Robot("R1");
y.Name = "R2";
Console.WriteLine($"{x.Name} {z.Name} {x == y} {x == z}");   // R2 R1 True False

class Robot
{
    public string Name;
    public Robot(string name) { Name = name; }
}
```

**ประเด็น:** `x` กับ `y` ชี้หุ่นตัวเดียวกัน ส่วน `z` เป็นอีกตัว `==` ของคลาสเทียบว่าเป็นชิ้นเดียวกันไหม

## ข้อ 6: Debug

```csharp
Console.WriteLine($"[{new Pilot("Maya").name}]");   // [Maya]

class Pilot
{
    public string name = "";
    public Pilot(string name) { this.name = name; }
}
```

**ประเด็น:** `name = name;` คือเอาพารามิเตอร์ใส่ตัวเอง คอมไพเลอร์เตือน `CS1717` ไว้แล้ว อ่านคำเตือนทุกครั้ง
ธรรมเนียมที่เลี่ยงปัญหานี้ได้คือตั้ง field สาธารณะเป็น `Name` ตัวใหญ่
