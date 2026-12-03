# เฉลยแบบฝึกหัด บทที่ 5

## ข้อ 1: เกรด

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("คะแนน: ");
if (!int.TryParse(Console.ReadLine(), out int score) || score < 0 || score > 100)
{
    Console.WriteLine("ต้องเป็นตัวเลข 0-100");
}
else
{
    string grade = score switch
    {
        >= 80 => "A",
        >= 70 => "B",
        >= 60 => "C",
        >= 50 => "D",
        _ => "F",
    };
    Console.WriteLine($"เกรด {grade}");
}
```

**ประเด็น:** ตรวจข้อมูลผิดก่อน แล้วส่วนที่เหลือจึงมั่นใจได้ว่าคะแนนอยู่ในช่วง ลองค่าขอบ 79, 80, 100, 101

## ข้อ 2: ปีอธิกสุรทิน

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("ปี ค.ศ.: ");
if (int.TryParse(Console.ReadLine(), out int year))
{
    bool isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    Console.WriteLine(isLeap ? "มี 366 วัน" : "มี 365 วัน");
}
else
{
    Console.WriteLine("ต้องเป็นตัวเลข");
}
```

**ประเด็น:** 1900 ไม่ใช่ แต่ 2000 ใช่

## ข้อ 3: เครื่องคิดเลข

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("เลขแรก: ");
bool okA = double.TryParse(Console.ReadLine(), out double a);
Console.Write("เครื่องหมาย: ");
string op = (Console.ReadLine() ?? "").Trim();
Console.Write("เลขที่สอง: ");
bool okB = double.TryParse(Console.ReadLine(), out double b);

if (!okA || !okB)
{
    Console.WriteLine("ต้องเป็นตัวเลข");
}
else
{
    switch (op)
    {
        case "+":
            Console.WriteLine(a + b);
            break;
        case "-":
            Console.WriteLine(a - b);
            break;
        case "*":
            Console.WriteLine(a * b);
            break;
        case "/":
            if (b == 0)
            {
                Console.WriteLine("หารด้วยศูนย์ไม่ได้");
            }
            else
            {
                Console.WriteLine(a / b);
            }
            break;
        default:
            Console.WriteLine("ไม่รู้จักเครื่องหมายนี้");
            break;
    }
}
```

## ข้อ 4: ล็อกประตู

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

bool hasPower = true;
string code = "7319";
int oxygen = 12;

if (!hasPower)
{
    Console.WriteLine("เปิดไม่ได้: ไม่มีไฟ");
}
else if (code != "7319")
{
    Console.WriteLine("เปิดไม่ได้: รหัสผิด");
}
else if (oxygen < 20)
{
    Console.WriteLine("เปิดไม่ได้: ออกซิเจนต่ำ");
}
else
{
    Console.WriteLine("ประตูเปิด");
}
```

## ข้อ 5: switch expression

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("เดือน: ");
int.TryParse(Console.ReadLine(), out int month);   // แปลงไม่ได้จะเป็น 0 และตกไปที่ _ เอง

int days = month switch
{
    2 => 28,
    4 or 6 or 9 or 11 => 30,
    >= 1 and <= 12 => 31,
    _ => 0,
};
Console.WriteLine(days == 0 ? "ไม่มีเดือนนี้" : $"มี {days} วัน");
```

## ข้อ 6: debug

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int temp = 25;
if (temp > 40)
{
    Console.WriteLine("ร้อน");
}
else if (temp > 20)
{
    Console.WriteLine("ปกติ");
}
else
{
    Console.WriteLine("เย็น");
}
```

**ประเด็น:** 25 มากกว่า 0 จึงเข้าทางแรกทันที ต้องเรียงจากเงื่อนไขที่ผ่านยากที่สุดก่อน และโค้ดเดิมไม่มีกรณีรองรับค่าตั้งแต่ 0 ลงไป
