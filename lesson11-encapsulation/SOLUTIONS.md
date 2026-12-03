# เฉลยแบบฝึกหัด บทที่ 11

## ข้อ 1: Thermostat

```csharp
var t = new Thermostat { Target = 50 };
Console.WriteLine($"{t.Target}C = {t.TargetF}F");   // 30C = 86F

class Thermostat
{
    private double target = 24;

    public double Target
    {
        get => target;
        set => target = Math.Clamp(value, 16, 30);
    }

    public double TargetF => target * 9 / 5 + 32;
}
```

**ประเด็น:** `TargetF` คำนวณจาก `target` ไม่เก็บแยก ค่าจึงไม่มีวันขัดกัน

## ข้อ 2: BankAccount

```csharp
var account = new BankAccount();
Console.WriteLine(account.Deposit(500));     // True
Console.WriteLine(account.Deposit(-100));    // False
Console.WriteLine(account.Withdraw(800));    // False
Console.WriteLine(account.Withdraw(200));    // True
Console.WriteLine(account.Balance);          // 300

class BankAccount
{
    public decimal Balance { get; private set; }

    public bool Deposit(decimal amount)
    {
        if (amount <= 0) return false;
        Balance += amount;
        return true;
    }

    public bool Withdraw(decimal amount)
    {
        if (amount <= 0 || amount > Balance) return false;
        Balance -= amount;
        return true;
    }
}
```

**ประเด็น:** เงินใช้ `decimal` และอย่าลืมจำนวนติดลบ ไม่อย่างนั้น `Withdraw(-100)` จะกลายเป็นฝากเงิน

## ข้อ 3: DoorLock

```csharp
var door = new DoorLock("4821");
Console.WriteLine(door.TryOpen("0000"));   // False
Console.WriteLine(door.TryOpen("1111"));   // False
Console.WriteLine(door.TryOpen("2222"));   // False ครั้งที่ 3
Console.WriteLine(door.IsJammed);          // True
Console.WriteLine(door.TryOpen("4821"));   // False ล็อกถาวรแล้ว

class DoorLock
{
    private readonly string pin;
    private int failures;

    public DoorLock(string pin) { this.pin = pin; }

    public bool IsJammed => failures >= 3;

    public bool TryOpen(string attempt)
    {
        if (IsJammed) return false;
        if (attempt == pin)
        {
            failures = 0;
            return true;
        }
        failures++;
        return false;
    }
}
```

## ข้อ 4: record

```csharp
var a = new Item("Tape", 50);
var b = new Item("Tape", 50);
var sale = a with { Price = 35 };
Console.WriteLine(a == b);       // True
Console.WriteLine(a == sale);    // False
Console.WriteLine(sale);         // Item { Name = Tape, Price = 35 }

record Item(string Name, int Price);
```

## ข้อ 5: Debug

```csharp
var e = new Engine();
e.Power = 50;
Console.WriteLine(e.Power);      // 50

class Engine
{
    private int power;

    public int Power
    {
        get { return power; }
        set { power = value; }
    }
}
```

**ประเด็น:** เดิม `Power` เรียก `Power` ตัวเองไม่จบจน stack เต็ม ถ้าไม่มีกฎพิเศษ เขียน `public int Power { get; set; }` ก็พอ
