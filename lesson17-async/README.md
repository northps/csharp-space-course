# บทที่ 17: การทำงานแบบ async

> **เป้าหมายของบทนี้**
> - เข้าใจว่าทำไมการ "รอ" ไม่ควรทำให้โปรแกรมหยุด
> - ใช้ `async`, `await`, `Task` และ `Task.WhenAll`
> - ยกเลิกงานด้วย `CancellationToken`
> - แยกให้ออกระหว่างงานรอ (I/O) กับงานคำนวณ (CPU)

---

## 1. ปัญหาของการรอ

บน Arduino `delay(5000)` ทำให้ทุกอย่างค้าง 5 วินาที ปุ่มกดก็ไม่ตอบ ทางแก้คือใช้ `millis()` สลับงาน
C# มีเครื่องมือในภาษาให้ คือ `async` / `await`

นึกถึงการทำอาหาร: ตั้งน้ำให้เดือด **แล้วไปหั่นผัก** ไม่ใช่ยืนจ้องหม้อ มีพ่อครัวคนเดียว แต่งานไม่ต้องรอกัน

## 2. `Task` และ `await`

```csharp
Console.WriteLine("เริ่มสแกน");
int oxygen = await ReadOxygenAsync();
Console.WriteLine($"ได้ {oxygen}");

async Task<int> ReadOxygenAsync()
{
    await Task.Delay(100);        // รอโดยไม่ยึด thread
    return 98;
}
```

- `Task` คือ "งานที่จะเสร็จในอนาคต" `Task<int>` คืองานที่เสร็จแล้วได้ `int`
- `await` คือ รอให้เสร็จแล้วแกะผลออกมา ระหว่างรอ thread ว่างไปทำอย่างอื่น
- `async` ทำให้ใช้ `await` ในเมธอดได้ ธรรมเนียมคือตั้งชื่อลงท้าย `Async`

### เบื้องหลัง

คอมไพเลอร์แปลงเมธอด `async` เป็น **state machine** แบ่งโค้ดเป็นช่วง ๆ ที่แต่ละ `await` เมื่อถึงจุดรอ มันจำสถานะไว้แล้วคืนการควบคุมให้ผู้เรียก พองานเสร็จก็กลับมาทำช่วงต่อไป เหมือน state machine ที่คุณเขียนด้วย `switch` กับ `millis()` แต่คอมไพเลอร์เขียนให้

**async ไม่ได้แปลว่าสร้าง thread ใหม่**

## 3. ทำพร้อมกันด้วย `Task.WhenAll`

```csharp
var watch = System.Diagnostics.Stopwatch.StartNew();

Task<int> a = ScanAsync("Cryo", 300);       // เริ่มทันที ยังไม่รอ
Task<int> b = ScanAsync("Bridge", 300);
int[] results = await Task.WhenAll(a, b);

Console.WriteLine($"{results.Sum()} ใช้เวลาไม่ถึง 600 ms: {watch.ElapsedMilliseconds < 600}");

async Task<int> ScanAsync(string room, int ms)
{
    await Task.Delay(ms);
    return room.Length;
}
```

ถ้าเขียน `await ScanAsync(...)` สองบรรทัดติดกัน จะทำทีละงาน รวมประมาณ 600 ms
ถ้า **เริ่มก่อนแล้วค่อยรอ** จะเหลือประมาณ 300 ms
ผลของ `WhenAll` เรียงตามลำดับที่ส่งเข้าไป ไม่ใช่ลำดับที่เสร็จ

## 4. Exception ใน async

```csharp
try
{
    await FailAsync();
}
catch (InvalidOperationException ex)
{
    Console.WriteLine(ex.Message);
}

async Task FailAsync()
{
    await Task.Delay(10);
    throw new InvalidOperationException("สัญญาณขาด");
}
```

exception ถูกเก็บไว้ใน `Task` และโผล่ออกมาตอน `await` ถ้าลืม `await` จะไม่มีใครเห็น (คำเตือน `CS4014`)
เลี่ยง `async void` เพราะผู้เรียก `await` และจับ exception ไม่ได้ ใช้ `async Task` แทน

## 5. ยกเลิกงาน

```csharp
using var cts = new CancellationTokenSource(TimeSpan.FromMilliseconds(100));
try
{
    await Task.Delay(5000, cts.Token);
    Console.WriteLine("เสร็จ");
}
catch (OperationCanceledException)
{
    Console.WriteLine("หมดเวลา ยกเลิก");
}
```

การยกเลิกเป็นแบบร่วมมือ: เราส่ง token เข้าไป งานข้างในต้องคอยตรวจเอง เมธอดใน .NET ส่วนใหญ่รับ token ได้

## 6. งานรอ กับ งานคำนวณ

| แบบ | ตัวอย่าง | ใช้ |
|---|---|---|
| I/O-bound (รอ) | เว็บ ไฟล์ ฐานข้อมูล | `await` เมธอด `...Async` |
| CPU-bound (คำนวณ) | หาจำนวนเฉพาะล้านตัว | `await Task.Run(() => ...)` ย้ายไป thread อื่น |

```csharp
int count = await Task.Run(() => CountPrimes(10000));
Console.WriteLine(count);        // 1229

int CountPrimes(int max)
{
    int found = 0;
    for (int n = 2; n <= max; n++)
    {
        bool prime = true;
        for (int d = 2; d * d <= n; d++)
        {
            if (n % d == 0) { prime = false; break; }
        }
        if (prime) found++;
    }
    return found;
}
```

### ระวังเมื่อหลาย thread แก้ตัวแปรเดียวกัน

```csharp
int safe = 0;
var gate = new Lock();
Task[] workers = new Task[4];
for (int w = 0; w < 4; w++)
{
    workers[w] = Task.Run(() =>
    {
        for (int i = 0; i < 10000; i++)
        {
            lock (gate) { safe++; }       // เข้าได้ทีละ thread
        }
    });
}
await Task.WhenAll(workers);
Console.WriteLine(safe);                  // 40000
```

`safe++` คือ อ่าน บวก เขียน ถ้าไม่มี `lock` สอง thread อาจอ่านค่าเดียวกันแล้วเขียนทับกัน ค่าจะหายไป เรียกว่า **race condition** คล้ายตัวแปรที่ interrupt กับ `loop()` แก้พร้อมกัน
วิธีที่ดีกว่าคือไม่แชร์ตัวแปร ให้แต่ละงานคืนผลแล้วค่อยรวม

## 7. ตัวอย่างจริง: ดึงข้อมูลจากเว็บ

```csharp
using var http = new HttpClient();
try
{
    string html = await http.GetStringAsync("https://example.com");
    Console.WriteLine($"ได้ {html.Length} ตัวอักษร");
}
catch (HttpRequestException ex)
{
    Console.WriteLine($"เชื่อมต่อไม่ได้: {ex.Message}");
}
```

ในโปรแกรมที่ทำงานยาว ๆ ให้สร้าง `HttpClient` ตัวเดียวแล้วใช้ซ้ำ

## 8. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `CS4014` และงานไม่เสร็จก่อนจบโปรแกรม | ลืม `await` | ใส่ `await` |
| `CS4032` / `CS4033` | ใช้ `await` ในเมธอดที่ไม่ใช่ `async` | เพิ่ม `async Task` |
| พิมพ์แล้วได้ `System.Threading.Tasks.Task...` | ลืม `await` ก่อนแสดง | `await` |
| โปรแกรมค้าง (deadlock) ในแอปหน้าจอ | `.Result` หรือ `.Wait()` | ใช้ `await` ตลอดทาง |
| ไม่เร็วขึ้นเลย | `await` ทีละงาน | เริ่มก่อนแล้ว `WhenAll` |
| ค่าขาดไปเป็นบางครั้ง | race condition | `lock` หรือไม่แชร์ |

## 9. สรุป

- `await` คือรอโดยไม่ยึด thread
- งานที่ไม่ต้องรอกัน เริ่มพร้อมกันแล้ว `Task.WhenAll`
- ใช้ `async Task` ไม่ใช่ `async void` และ `await` ให้สุดทาง
- ข้อมูลที่แชร์ข้าม thread ต้องป้องกัน

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 10. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md)

**ข้อ 1: นับถอยหลัง** `CountdownAsync(int from)` แสดงทีละเลข ห่างกัน 200 ms

**ข้อ 2: สามเซนเซอร์** อ่าน 3 ตัวที่ใช้เวลา 100, 200, 300 ms พร้อมกัน แล้วหาค่าเฉลี่ย

**ข้อ 3: ใครเสร็จก่อน** ใช้ `Task.WhenAny` แสดงชื่อเครื่องส่งสัญญาณที่ตอบก่อน

**ข้อ 4: หมดเวลา** งานใช้เวลา 2 วินาที แต่ให้เวลาแค่ 200 ms ต้องแจ้งว่าหมดเวลา

**ข้อ 5: ไฟล์** เขียนและอ่านไฟล์ด้วย `File.WriteAllTextAsync` และ `File.ReadAllTextAsync`

**ข้อ 6: Debug** ทำไมข้อความ `ซ่อมเสร็จ` ไม่ขึ้น

```csharp
RepairAsync();
Console.WriteLine("จบโปรแกรม");

async Task RepairAsync()
{
    await Task.Delay(500);
    Console.WriteLine("ซ่อมเสร็จ");
}
```

---

➡️ บทถัดไป: [บทที่ 18: โปรเจกต์สุดท้าย](../lesson18-final-project/README.md)
