// บทที่ 17: การทำงานแบบ async
using System.Diagnostics;

Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) await หนึ่งงาน ---
Console.WriteLine("เริ่มสแกน...");
Console.WriteLine($"Cryo: {await ScanAsync(98, 100)}%");

// --- 2) ทีละงาน เทียบกับพร้อมกัน ---
var watch = Stopwatch.StartNew();
await ScanAsync(1, 300);
await ScanAsync(2, 300);
long oneByOne = watch.ElapsedMilliseconds;

watch.Restart();
int[] results = await Task.WhenAll(ScanAsync(60, 300), ScanAsync(75, 300));
long together = watch.ElapsedMilliseconds;

Console.WriteLine($"ผลพร้อมกัน: {string.Join(", ", results)}");
Console.WriteLine($"ทำพร้อมกันเร็วกว่า: {together < oneByOne}");

// --- 3) exception โผล่ตอน await ---
try
{
    await FailAsync();
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"จับได้: {ex.Message}");
}

// --- 4) ยกเลิกเมื่อหมดเวลา ---
using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(100));
try
{
    await Task.Delay(5000, cts.Token);
}
catch (OperationCanceledException)
{
    Console.WriteLine("หมดเวลา ยกเลิกงาน");
}

// --- 5) งานคำนวณย้ายไป thread อื่น ---
long sum = await Task.Run(() =>
{
    long total = 0;
    for (int i = 1; i <= 1_000_000; i++) total += i;
    return total;
});
Console.WriteLine($"ผลรวม {sum}");

async Task<int> ScanAsync(int value, int ms)
{
    await Task.Delay(ms);      // จำลองการรอเซนเซอร์
    return value;
}

async Task FailAsync()
{
    await Task.Delay(10);
    throw new InvalidOperationException("สัญญาณขาด");
}
