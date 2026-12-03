# เฉลยแบบฝึกหัด บทที่ 7

## ข้อ 1: IsEven

```csharp
for (int i = 1; i <= 10; i++)
{
    if (IsEven(i)) Console.Write($"{i} ");
}
Console.WriteLine();

bool IsEven(int n) => n % 2 == 0;
```

**ประเด็น:** `n % 2 == 0` เป็น `bool` อยู่แล้ว ไม่ต้องเขียน `if (...) return true; else return false;`

## ข้อ 2: Max3

```csharp
Console.WriteLine(Max3(3, 9, 5));
Console.WriteLine(Max3(-3, -9, -5));

int Max3(int a, int b, int c)
{
    int max = a;
    if (b > max) max = b;
    if (c > max) max = c;
    return max;
}
```

**ประเด็น:** เริ่มจากค่าแรก อย่าเริ่มจาก 0 เพราะจะผิดเมื่อทุกตัวติดลบ

## ข้อ 3: ReadInt

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int deck = ReadInt("ชั้น (1-5): ", 1, 5);
Console.WriteLine($"ไปชั้น {deck}");

int ReadInt(string prompt, int min, int max)
{
    while (true)
    {
        Console.Write(prompt);
        string? text = Console.ReadLine();
        if (text is null) return min;        // ไม่มี input แล้ว กันลูปไม่จบ
        if (int.TryParse(text, out int value) && value >= min && value <= max) return value;
        Console.WriteLine($"ต้องเป็นจำนวนเต็ม {min} ถึง {max}");
    }
}
```

## ข้อ 4: DrawLine

```csharp
DrawLine(20, '=');
Console.WriteLine("    NORTHSTAR-7");
DrawLine(20);

void DrawLine(int length, char symbol = '-')
{
    for (int i = 0; i < length; i++)
    {
        Console.Write(symbol);
    }
    Console.WriteLine();
}
```

## ข้อ 5: TryGetGrade

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Show(85);
Show(120);

void Show(int score)
{
    Console.WriteLine(TryGetGrade(score, out string grade) ? $"{score}: {grade}" : $"{score}: คะแนนผิดช่วง");
}

bool TryGetGrade(int score, out string grade)
{
    grade = score switch
    {
        < 0 or > 100 => "",
        >= 80 => "A",
        >= 70 => "B",
        >= 60 => "C",
        >= 50 => "D",
        _ => "F",
    };
    return grade != "";
}
```

## ข้อ 6: SumTo

```csharp
Console.WriteLine(SumTo(100));   // 5050

int SumTo(int n)
{
    if (n <= 0) return 0;
    return n + SumTo(n - 1);
}
```

**ประเด็น:** งานนี้ใช้ลูปธรรมดาดีกว่า เพราะ recursion ใช้ stack ตามจำนวนชั้น แต่ recursion จะคุ้มกับข้อมูลที่ซ้อนกันเป็นชั้น เช่น โฟลเดอร์ในโฟลเดอร์

## ข้อ 7: แยกเมธอด

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

ShowTank("A", 100);
ShowTank("B", 250);
ShowTank("C", 75);

void ShowTank(string name, double liters)
{
    Console.WriteLine($"ถัง {name} {ToGallons(liters):F2} แกลลอน");
}

double ToGallons(double liters)
{
    const double GallonsPerLiter = 0.264172;
    return liters * GallonsPerLiter;
}
```

**ประเด็น:** แยกการคำนวณกับการแสดงผล และตั้งชื่อให้ตัวเลขลอย ๆ ที่ไม่รู้ว่าคืออะไร
