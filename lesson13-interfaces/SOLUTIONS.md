# เฉลยแบบฝึกหัด บทที่ 13

## ข้อ 1: ISwitchable

```csharp
List<ISwitchable> devices = [new Lamp(), new Fan()];
foreach (ISwitchable d in devices)
{
    d.Toggle();
    Console.WriteLine($"{d.GetType().Name} {d.IsOn}");
}
// Lamp True
// Fan False

interface ISwitchable
{
    bool IsOn { get; }
    void Toggle();
}

class Lamp : ISwitchable
{
    public bool IsOn { get; private set; }
    public void Toggle() => IsOn = !IsOn;
}

class Fan : ISwitchable
{
    public bool IsOn { get; private set; } = true;
    public void Toggle() => IsOn = !IsOn;
}
```

**ประเด็น:** interface ขอแค่ `get` คลาสจะมี `private set` เพิ่มเองก็ได้ และ `GetType().Name` คือชื่อชนิดจริงตอนรัน

## ข้อ 2: IPowerSource

```csharp
IPowerSource[] sources = { new SolarPanel(4), new Reactor() };
Console.WriteLine(Total(sources));     // 1600

int Total(IEnumerable<IPowerSource> items)
{
    int sum = 0;
    foreach (IPowerSource s in items) sum += s.Output;
    return sum;
}

interface IPowerSource { int Output { get; } }

class SolarPanel : IPowerSource
{
    private readonly int panels;
    public SolarPanel(int panels) { this.panels = panels; }
    public int Output => panels * 150;
}

class Reactor : IPowerSource
{
    public int Output => 1000;
}
```

**ประเด็น:** รับ `IEnumerable<...>` ทำให้ส่งอาร์เรย์หรือ `List` ก็ได้

## ข้อ 3: FakeSensor

```csharp
var alarm = new Alarm(new FakeSensor([40, 75, 60]));
Console.WriteLine(alarm.Check());   // False
Console.WriteLine(alarm.Check());   // True
Console.WriteLine(alarm.Check());   // False 60 ยังไม่เกิน 60

interface ISensor { double Read(); }

class FakeSensor : ISensor
{
    private readonly double[] values;
    private int next;

    public FakeSensor(double[] values) { this.values = values; }

    public double Read()
    {
        double value = values[next % values.Length];
        next++;
        return value;
    }
}

class Alarm
{
    private readonly ISensor sensor;
    public Alarm(ISensor sensor) { this.sensor = sensor; }
    public bool Check() => sensor.Read() > 60;
}
```

**ประเด็น:** ทดสอบกรณีขอบ (60 พอดี) ได้ทันที โดยไม่ต้องรอให้ของจริงร้อน

## ข้อ 4: เรียงตามออกซิเจน

```csharp
List<Crew> crew = [new("Maya", 90), new("Tonkla", 35), new("Ken", 60)];
crew.Sort();
foreach (Crew c in crew) Console.WriteLine($"{c.Name} {c.Oxygen}");   // Tonkla, Ken, Maya

class Crew : IComparable<Crew>
{
    public string Name { get; }
    public int Oxygen { get; }

    public Crew(string name, int oxygen)
    {
        Name = name;
        Oxygen = oxygen;
    }

    public int CompareTo(Crew? other) => other is null ? 1 : Oxygen.CompareTo(other.Oxygen);
}
```

## ข้อ 5: ปรับโครงสร้าง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

new Navigator(new ScreenDisplay()).Go("Mars");

var test = new TestDisplay();
new Navigator(test).Go("Venus");
Console.WriteLine(test.Last == "ไป Venus" ? "ผ่าน" : "ไม่ผ่าน");

interface IDisplay { void Show(string text); }

class ScreenDisplay : IDisplay
{
    public void Show(string text) => Console.WriteLine(text);
}

class TestDisplay : IDisplay
{
    public string Last { get; private set; } = "";
    public void Show(string text) => Last = text;
}

class Navigator
{
    private readonly IDisplay display;
    public Navigator(IDisplay display) { this.display = display; }
    public void Go(string planet) => display.Show($"ไป {planet}");
}
```
