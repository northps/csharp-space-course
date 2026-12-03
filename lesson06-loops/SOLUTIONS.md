# เฉลยแบบฝึกหัด บทที่ 6

## ข้อ 1: นับถอยหลัง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

for (int i = 10; i >= 1; i--)
{
    Console.Write($"{i} ");
}
Console.WriteLine("ปล่อยยาน!");
```

## ข้อ 2: สูตรคูณ

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("แม่: ");
int.TryParse(Console.ReadLine(), out int table);
for (int i = 1; i <= 12; i++)
{
    Console.WriteLine($"{table} x {i,2} = {table * i,3}");
}
```

## ข้อ 3: ผลรวมเลขคู่

```csharp
int sum = 0;
for (int i = 2; i <= 100; i += 2)
{
    sum += i;
}
Console.WriteLine(sum);   // 2550
```

**ประเด็น:** เริ่มที่ 2 และเพิ่มทีละ 2 ได้เลย ไม่ต้องตรวจ `% 2` ทุกเลข

## ข้อ 4: FizzBuzz

```csharp
for (int i = 1; i <= 30; i++)
{
    if (i % 15 == 0)
    {
        Console.WriteLine("FizzBuzz");
    }
    else if (i % 3 == 0)
    {
        Console.WriteLine("Fizz");
    }
    else if (i % 5 == 0)
    {
        Console.WriteLine("Buzz");
    }
    else
    {
        Console.WriteLine(i);
    }
}
```

**ประเด็น:** ต้องตรวจ 15 ก่อน ไม่อย่างนั้น 15 จะติดที่ `Fizz`

## ข้อ 5: สามเหลี่ยมดาว

```csharp
for (int row = 1; row <= 5; row++)
{
    for (int star = 1; star <= row; star++)
    {
        Console.Write("*");
    }
    Console.WriteLine();
}
```

**ประเด็น:** จำนวนรอบของลูปในขึ้นกับตัวแปรของลูปนอก

## ข้อ 6: ทายเลข

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

int secret = Random.Shared.Next(1, 101);
int tries = 0;

while (true)
{
    Console.Write("ทาย (1-100): ");
    string? text = Console.ReadLine();
    if (text is null) break;                 // ไม่มี input แล้ว

    if (!int.TryParse(text, out int guess))
    {
        Console.WriteLine("ต้องเป็นตัวเลข");
        continue;                            // ไม่นับเป็นการทาย
    }

    tries++;
    if (guess == secret)
    {
        Console.WriteLine($"ถูกต้อง! ทายไป {tries} ครั้ง");
        break;
    }
    Console.WriteLine(guess > secret ? "มากไป" : "น้อยไป");
}
```

**คิดต่อ:** ถ้าทายตรงกลางช่วงที่เหลือเสมอ จะไม่เกิน 7 ครั้ง วิธีนี้ชื่อ **binary search**

## ข้อ 7: จำนวนเฉพาะ

```csharp
for (int n = 2; n <= 50; n++)
{
    bool isPrime = true;
    for (int divisor = 2; divisor * divisor <= n; divisor++)
    {
        if (n % divisor == 0)
        {
            isPrime = false;
            break;
        }
    }
    if (isPrime) Console.Write($"{n} ");
}
Console.WriteLine();
```

**ประเด็น:** ตรวจถึงรากที่สองของ `n` ก็พอ เพราะถ้า `n = a × b` ต้องมีตัวหนึ่งไม่เกินรากที่สอง
