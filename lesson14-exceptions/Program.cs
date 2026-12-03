// บทที่ 14: การจัดการข้อผิดพลาด
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) จับแยกตามชนิด ---
foreach (string text in new[] { "42", "abc", "99999999999" })
{
    try
    {
        int value = int.Parse(text);
        Console.WriteLine($"อ่านได้ {value}");
    }
    catch (FormatException)
    {
        Console.WriteLine($"'{text}' ไม่ใช่ตัวเลข");
    }
    catch (OverflowException)
    {
        Console.WriteLine($"'{text}' ใหญ่เกิน int");
    }
}

// --- 2) exception ของเราเอง + finally ---
foreach (int fuel in new[] { 30, 120 })
{
    try
    {
        Launch(fuel);
        Console.WriteLine("ยานขึ้นแล้ว");
    }
    catch (NotEnoughFuelException ex)
    {
        Console.WriteLine($"{ex.Message} ขาดอีก {ex.Missing} ลิตร");
    }
    finally
    {
        Console.WriteLine("-- จบการตรวจ --");
    }
}

// --- 3) ห่อสาเหตุเดิมไว้ใน InnerException ---
try
{
    LoadLevel("x");
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"{ex.Message} (สาเหตุ: {ex.InnerException?.GetType().Name})");
}

// --- 4) สิ่งที่คาดได้ ใช้ TryParse ดีกว่า ---
Console.WriteLine(int.TryParse("9O", out int oxygen) ? $"O2 {oxygen}" : "ค่าเซนเซอร์เสีย");

void Launch(int fuel)
{
    const int Needed = 100;
    if (fuel < Needed) throw new NotEnoughFuelException(Needed - fuel);
}

void LoadLevel(string text)
{
    try
    {
        int.Parse(text);
    }
    catch (FormatException ex)
    {
        throw new InvalidOperationException("โหลดด่านไม่ได้", ex);
    }
}

class NotEnoughFuelException : Exception
{
    public int Missing { get; }

    public NotEnoughFuelException(int missing) : base("เชื้อเพลิงไม่พอ")
    {
        Missing = missing;
    }
}
