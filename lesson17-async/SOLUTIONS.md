# เฉลยแบบฝึกหัด บทที่ 17

## ข้อ 1: นับถอยหลัง

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

await CountdownAsync(3);
Console.WriteLine("ปล่อยยาน!");

async Task CountdownAsync(int from)
{
    for (int i = from; i > 0; i--)
    {
        Console.WriteLine(i);
        await Task.Delay(200);
    }
}
```

## ข้อ 2: สามเซนเซอร์

```csharp
int[] values = await Task.WhenAll(ReadAsync(90, 100), ReadAsync(60, 200), ReadAsync(75, 300));
Console.WriteLine(values.Average());    // 75

async Task<int> ReadAsync(int value, int ms)
{
    await Task.Delay(ms);
    return value;
}
```

**ประเด็น:** ใช้เวลาเท่าตัวที่ช้าสุด (ราว 300 ms) ไม่ใช่ผลรวม

## ข้อ 3: ใครเสร็จก่อน

```csharp
Task<string> first = await Task.WhenAny(SignalAsync("Alpha", 600), SignalAsync("Beta", 100));
Console.WriteLine(await first);         // Beta

async Task<string> SignalAsync(string name, int ms)
{
    await Task.Delay(ms);
    return name;
}
```

**ประเด็น:** `WhenAny` คืน `Task` ตัวที่เสร็จ ต้อง `await` อีกครั้งเพื่อเอาผล

## ข้อ 4: หมดเวลา

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

using var cts = new CancellationTokenSource(200);
try
{
    await SlowAsync(cts.Token);
    Console.WriteLine("เสร็จ");
}
catch (OperationCanceledException)
{
    Console.WriteLine("หมดเวลา");
}

async Task SlowAsync(CancellationToken token)
{
    await Task.Delay(2000, token);
}
```

## ข้อ 5: ไฟล์

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

string path = Path.Combine(Path.GetTempPath(), "northstar-async.txt");
await File.WriteAllTextAsync(path, "สวัสดีจากยาน");
Console.WriteLine(await File.ReadAllTextAsync(path));
File.Delete(path);
```

## ข้อ 6: Debug

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

await RepairAsync();
Console.WriteLine("จบโปรแกรม");

async Task RepairAsync()
{
    await Task.Delay(500);
    Console.WriteLine("ซ่อมเสร็จ");
}
```

**ประเด็น:** เดิมไม่มี `await` โปรแกรมหลักจึงจบก่อนครบ 500 ms งานที่ค้างถูกทิ้งไปพร้อมโปรแกรม คอมไพเลอร์เตือน `CS4014` ไว้แล้ว
