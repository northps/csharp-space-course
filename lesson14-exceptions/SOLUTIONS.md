# เฉลยแบบฝึกหัด บทที่ 14

## ข้อ 1: หารปลอดภัย

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

try
{
    Console.Write("a: ");
    int a = int.Parse(Console.ReadLine() ?? "");
    Console.Write("b: ");
    int b = int.Parse(Console.ReadLine() ?? "");
    Console.WriteLine(a / b);
}
catch (FormatException)
{
    Console.WriteLine("ต้องเป็นจำนวนเต็ม");
}
catch (DivideByZeroException)
{
    Console.WriteLine("หารด้วยศูนย์ไม่ได้");
}
```

**ประเด็น:** ข้อนี้ฝึก `catch` งานจริงควรใช้ `TryParse` และ `if (b == 0)`

## ข้อ 2: ลำดับการทำงาน

```csharp
try
{
    Console.WriteLine("A");
    int zero = 0;
    Console.WriteLine(1 / zero);
    Console.WriteLine("B");
}
catch (DivideByZeroException)
{
    Console.WriteLine("C");
}
finally
{
    Console.WriteLine("D");
}
Console.WriteLine("E");
```

**ประเด็น:** พอเกิด exception ส่วนที่เหลือใน `try` ถูกข้ามทั้งหมด

## ข้อ 3: ตรวจอายุ

```csharp
Try("Maya", 30);
Try("Maya", 200);
Try(" ", 20);

void Try(string name, int age)
{
    try
    {
        var p = new Person(name, age);
        Console.WriteLine($"OK {p.Name}");
    }
    catch (ArgumentException ex)
    {
        Console.WriteLine($"{ex.GetType().Name}: {ex.ParamName}");
    }
}
// OK Maya
// ArgumentOutOfRangeException: age
// ArgumentException: name

class Person
{
    public string Name { get; }
    public int Age { get; }

    public Person(string name, int age)
    {
        if (string.IsNullOrWhiteSpace(name)) throw new ArgumentException("Name is empty", nameof(name));
        if (age is < 0 or > 150) throw new ArgumentOutOfRangeException(nameof(age));
        Name = name;
        Age = age;
    }
}
```

**ประเด็น:** `ArgumentOutOfRangeException` เป็นลูกของ `ArgumentException` จึงจับด้วยชนิดแม่ได้ (polymorphism)

## ข้อ 4: Exception เอง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

for (int door = 1; door <= 3; door++)
{
    try
    {
        Open(door);
        Console.WriteLine($"ประตู {door} เปิดแล้ว");
    }
    catch (DoorJammedException ex)
    {
        Console.WriteLine($"ประตู {ex.Door} ติด ข้ามไปก่อน");
    }
}

void Open(int door)
{
    if (door == 2) throw new DoorJammedException(door);
}

class DoorJammedException : Exception
{
    public int Door { get; }
    public DoorJammedException(int door) : base($"Door {door} is jammed") { Door = door; }
}
```

**ประเด็น:** `try` อยู่ **ใน** ลูปจึงทำต่อได้ ถ้าอยู่นอกลูป ประตู 3 จะไม่ได้เปิด

## ข้อ 5: ลองใหม่

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int calls = 0;
Retry(3);

void Retry(int times)
{
    for (int attempt = 1; ; attempt++)
    {
        try
        {
            SendSignal();
            Console.WriteLine($"สำเร็จครั้งที่ {attempt}");
            return;
        }
        catch (InvalidOperationException ex) when (attempt < times)
        {
            Console.WriteLine($"ครั้งที่ {attempt}: {ex.Message}");
        }
    }
}

void SendSignal()
{
    calls++;
    if (calls < 3) throw new InvalidOperationException("ไม่มีสัญญาณ");
}
```

**ประเด็น:** `when` คือเงื่อนไขของ `catch` ครั้งสุดท้ายเงื่อนไขเป็นเท็จ exception จึงหลุดออกไปหาผู้เรียกเอง

## ข้อ 6: Debug

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int oxygen = 0;
try
{
    oxygen = int.Parse("9O");
}
catch (FormatException ex)
{
    Console.WriteLine($"อ่านค่าไม่ได้: {ex.Message}");
}
Console.WriteLine(oxygen);
```

**ประเด็น:** (1) `oxygen` ประกาศใน `try` จึงใช้ข้างนอกไม่ได้ (`CS0103`) (2) `catch { }` กลืน error ทำให้ไม่รู้ว่า `"9O"` มีตัวโอแทนเลขศูนย์
