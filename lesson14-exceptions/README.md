# บทที่ 14: การจัดการข้อผิดพลาด (Exceptions)

> **เป้าหมายของบทนี้**
> - อ่าน stack trace และเข้าใจว่า exception เดินทางอย่างไร
> - ใช้ `try` / `catch` / `finally` และ `throw`
> - สร้าง exception ของตัวเอง
> - รู้ว่าเมื่อไรควรใช้ exception เมื่อไรควรใช้ `if` หรือ `TryParse`

---

## 1. Exception คืออะไร

ข้อผิดพลาดมี 3 แบบ

1. **compile error** เขียนผิดไวยากรณ์ รันไม่ได้
2. **exception** รันอยู่แล้วเจอสิ่งที่ทำต่อไม่ได้
3. **logic error** รันได้แต่ผลผิด อันตรายที่สุดเพราะไม่มีใครบอก

```csharp
int[] data = { 1, 2 };
Console.WriteLine(data[5]);      // 💥 IndexOutOfRangeException
```

```
Unhandled exception. System.IndexOutOfRangeException: Index was outside the bounds of the array.
   at Program.<Main>$(String[] args) in C:\...\Program.cs:line 2
```

อ่าน 3 อย่าง: **ชนิด** (อะไรพัง), **ข้อความ** (รายละเอียด), **ไฟล์กับบรรทัด** (ที่ไหน)

## 2. `try` / `catch`

```csharp
try
{
    int pods = int.Parse("abc");          // โยน FormatException
    Console.WriteLine("ไม่ถึงบรรทัดนี้");
}
catch (FormatException)
{
    Console.WriteLine("ต้องเป็นตัวเลข");
}
catch (OverflowException ex)
{
    Console.WriteLine($"เลขใหญ่เกิน: {ex.Message}");
}
Console.WriteLine("โปรแกรมทำงานต่อ");
```

เมื่อเกิด exception โปรแกรมกระโดดออกจาก `try` ทันที แล้วหา `catch` ที่ชนิดตรงจากบนลงล่าง จึงต้องวางชนิดเจาะจงก่อน `catch (Exception)`

### เบื้องหลัง: stack unwinding

ถ้าเมธอดนี้ไม่มี `catch` ที่ตรง ระบบจะย้อนกลับไปหาคนเรียก แล้วคนเรียกของคนเรียก ไปเรื่อย ๆ ตาม call stack ในบทที่ 7 ถ้าถึงจุดเริ่มแล้วยังไม่มีใครรับ โปรแกรมจบ

## 3. `finally`

```csharp
Console.WriteLine(Dock(true));
Console.WriteLine(Dock(false));

string Dock(bool ok)
{
    try
    {
        if (!ok) throw new InvalidOperationException("ล็อกไม่เข้า");
        return "เทียบท่าแล้ว";
    }
    catch (InvalidOperationException ex)
    {
        return ex.Message;
    }
    finally
    {
        Console.WriteLine("ปิดไฟเตือน");     // ทำทั้งสำเร็จและไม่สำเร็จ
    }
}
```

ใช้เก็บกวาด เช่น ปิดไฟล์หรือปล่อยอุปกรณ์ บทที่ 16 จะมีวิธีที่สั้นกว่าคือ `using`

## 4. `throw`: แจ้งว่าทำตามสัญญาไม่ได้

```csharp
try
{
    var tank = new Tank(-5);
}
catch (ArgumentOutOfRangeException ex)
{
    Console.WriteLine($"พารามิเตอร์ที่ผิด: {ex.ParamName}");    // capacity
}

class Tank
{
    public int Capacity { get; }

    public Tank(int capacity)
    {
        if (capacity <= 0) throw new ArgumentOutOfRangeException(nameof(capacity));
        Capacity = capacity;
    }
}
```

constructor คืน `false` ไม่ได้ การโยน exception จึงรับประกันว่าไม่มีถังความจุติดลบเกิดขึ้นเลย
`nameof(capacity)` ได้ข้อความ `"capacity"` และเปลี่ยนตามเมื่อเปลี่ยนชื่อตัวแปร

| ชนิด | ใช้เมื่อ |
|---|---|
| `ArgumentException` | อาร์กิวเมนต์ผิด |
| `ArgumentNullException` | ได้ `null` มา |
| `ArgumentOutOfRangeException` | ค่าอยู่นอกช่วง |
| `InvalidOperationException` | สถานะตอนนี้ยังทำไม่ได้ |

## 5. Exception ของเราเอง

```csharp
try
{
    Launch(20);
}
catch (NotEnoughFuelException ex)
{
    Console.WriteLine($"{ex.Message} ขาดอีก {ex.Missing}");
}

void Launch(int fuel)
{
    const int Needed = 100;
    if (fuel < Needed) throw new NotEnoughFuelException(Needed - fuel);
}

class NotEnoughFuelException : Exception
{
    public int Missing { get; }

    public NotEnoughFuelException(int missing) : base("เชื้อเพลิงไม่พอ")
    {
        Missing = missing;
    }
}
```

คุ้มค่าเมื่อผู้เรียกต้องการแยกกรณีนี้โดยเฉพาะ หรือมีข้อมูลเพิ่มที่ต้องส่ง

## 6. โยนต่อ และห่อ

```csharp
try
{
    LoadLevel("x");
}
catch (Exception ex)
{
    Console.WriteLine($"{ex.Message} <- {ex.InnerException?.GetType().Name}");
}

void LoadLevel(string text)
{
    try
    {
        int.Parse(text);
    }
    catch (FormatException ex)
    {
        throw new InvalidOperationException("โหลดด่านไม่ได้", ex);   // เก็บสาเหตุเดิมไว้
    }
}
```

ถ้าจะโยนตัวเดิมต่อ ใช้ `throw;` เฉย ๆ อย่าใช้ `throw ex;` เพราะจะลบร่องรอยว่าพังที่ไหนแต่แรก

## 7. ใช้เมื่อไร

- **ผิดพลาดที่คาดได้บ่อย** เช่นผู้ใช้พิมพ์ผิด: ใช้ `TryParse`, `if`
- **ผิดปกติจริง** เช่นไฟล์หาย เครือข่ายล่ม ผู้เรียกส่งค่าผิดสัญญา: ใช้ exception
- จับเฉพาะชนิดที่ **รับมือได้** นอกนั้นปล่อยผ่าน
- อย่าเขียน `catch { }` ว่าง ๆ มันซ่อนบั๊กจนหาไม่เจอ

การโยน exception ช้ากว่า `if` มาก ไม่ควรใช้แทนเงื่อนไขในลูป

## 8. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `CS0160` | `catch (Exception)` อยู่ก่อนชนิดเจาะจง | สลับลำดับ |
| โปรแกรมเงียบแต่ไม่ทำงาน | `catch { }` กลืน error | แสดงหรือบันทึก `ex` |
| หาต้นตอไม่เจอ | `throw ex;` | `throw;` |
| `CS0103` หลัง `try` | ประกาศตัวแปรใน `try` | ประกาศข้างนอก |

## 9. สรุป

- อ่านชนิด ข้อความ และเลขบรรทัดก่อนเสมอ
- จับให้เจาะจง และจับในที่ที่แก้ไขสถานการณ์ได้
- โยนเมื่อทำตามสัญญาไม่ได้
- สิ่งที่คาดได้ ใช้ `if` / `TryParse`

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 10. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: หารปลอดภัย** รับสองจำนวนเต็ม จับ `FormatException` และ `DivideByZeroException` แยกข้อความกัน

**ข้อ 2: ลำดับการทำงาน** เขียนโปรแกรมที่แสดง A, C, D, E โดยใช้ `try` (A แล้วโยน แล้ว B), `catch` (C), `finally` (D) และบรรทัดหลังสุด (E) อธิบายว่าทำไมไม่มี B

**ข้อ 3: ตรวจอายุ** `class Person` โยน `ArgumentOutOfRangeException` ถ้าอายุนอก 0–150 และ `ArgumentException` ถ้าชื่อว่าง

**ข้อ 4: Exception เอง** `DoorJammedException` ที่เก็บเลขประตู แล้วลองเปิดประตู 1–3 โดยประตู 2 ติด แต่โปรแกรมต้องทำต่อจนครบ

**ข้อ 5: ลองใหม่** เมธอด `Retry(int times)` เรียกงานที่ล้มเหลว 2 ครั้งแรกแล้วสำเร็จครั้งที่ 3 ถ้าครบแล้วยังไม่สำเร็จให้โยนต่อ

**ข้อ 6: Debug** โค้ดนี้มีปัญหา 2 อย่าง แก้ให้ถูก

```csharp
try
{
    int oxygen = int.Parse("9O");
}
catch { }
Console.WriteLine(oxygen);
```

---

➡️ บทถัดไป: [บทที่ 15: คอลเลกชันและ LINQ](../lesson15-collections-linq/README.md)
