// บทที่ 12: การสืบทอดและพหุสัณฐาน
Console.OutputEncoding = System.Text.Encoding.UTF8;

// ลิสต์ชนิดแม่ เก็บลูกได้ทุกแบบ
List<Sensor> sensors =
[
    new TemperatureSensor("T1", 85),
    new OxygenSensor("O1", 15),
    new OxygenSensor("O2", 96),
];

// --- 1) polymorphism: โค้ดเดียวใช้กับทุกแบบ ---
int alerts = 0;
foreach (Sensor sensor in sensors)
{
    Console.WriteLine(sensor.Report());
    if (sensor.IsDanger()) alerts++;
}
Console.WriteLine($"อันตราย {alerts} จุด");

// --- 2) ตรวจชนิดเมื่อจำเป็นต้องใช้ของเฉพาะลูก ---
foreach (Sensor sensor in sensors)
{
    if (sensor is TemperatureSensor t)
    {
        Console.WriteLine($"{t.Name} = {t.Fahrenheit}F");
    }
}

// --- 3) composition: ยาน "มี" เซนเซอร์ ---
var ship = new Ship("NORTHSTAR-7", sensors);
Console.WriteLine(ship);

abstract class Sensor
{
    public string Name { get; }
    protected double Value { get; }        // ลูกใช้ได้ คนนอกใช้ไม่ได้

    protected Sensor(string name, double value)
    {
        Name = name;
        Value = value;
    }

    public abstract string Unit { get; }   // ลูกต้องเขียน
    public abstract bool IsDanger();

    public virtual string Report()         // ลูกจะเปลี่ยนก็ได้
    {
        return $"{Name}: {Value}{Unit}{(IsDanger() ? " !" : "")}";
    }
}

class TemperatureSensor : Sensor
{
    public TemperatureSensor(string name, double celsius) : base(name, celsius) { }

    public double Fahrenheit => Value * 9 / 5 + 32;
    public override string Unit => "C";
    public override bool IsDanger() => Value > 60;
}

class OxygenSensor : Sensor
{
    public OxygenSensor(string name, double percent) : base(name, percent) { }

    public override string Unit => "%";
    public override bool IsDanger() => Value < 20;
    public override string Report() => "[O2] " + base.Report();
}

class Ship
{
    private readonly List<Sensor> sensors;
    public string Name { get; }

    public Ship(string name, List<Sensor> sensors)
    {
        Name = name;
        this.sensors = sensors;
    }

    public override string ToString() => $"{Name} มีเซนเซอร์ {sensors.Count} ตัว";
}
