# บทที่ 16: ไฟล์ (Files)

> **เป้าหมายของบทนี้**
> - อ่านและเขียนไฟล์ข้อความ
> - ใช้ `using` เพื่อคืนทรัพยากร
> - เข้าใจ path และ encoding
> - บันทึกออบเจกต์เป็น JSON และรับมือไฟล์ที่หายหรือเสีย

---

## 1. ทำไมต้องใช้ไฟล์

ตัวแปรอยู่ใน RAM ปิดโปรแกรมก็หาย ถ้าอยากให้ข้อมูลอยู่ต่อต้องเขียนลงดิสก์ เหมือนการใช้ EEPROM หรือ SD card บน Arduino

## 2. วิธีง่ายสุด: `File`

```csharp
string path = Path.Combine(Path.GetTempPath(), "northstar-demo.txt");

File.WriteAllText(path, "เริ่มบันทึก\n");             // สร้างใหม่ ถ้ามีอยู่แล้วเขียนทับ!
File.AppendAllText(path, "ออกซิเจน 98\n");            // ต่อท้าย
Console.Write(File.ReadAllText(path));                // อ่านทั้งหมดเป็นข้อความเดียว

foreach (string line in File.ReadAllLines(path))      // อ่านเป็นอาร์เรย์ของบรรทัด
{
    Console.WriteLine($"> {line}");
}

Console.WriteLine(File.Exists(path));                 // True
File.Delete(path);                                    // ลบถาวร ไม่ไปถังขยะ
```

## 3. Path: ไฟล์อยู่ที่ไหน

- **absolute path** เต็มเส้นทาง เช่น `C:\data\log.txt`
- **relative path** เช่น `log.txt` นับจาก **current directory** คือโฟลเดอร์ที่รันคำสั่ง ไม่ใช่ที่อยู่ของ `Program.cs` เสมอไป

```csharp
Console.WriteLine(Path.Combine("data", "log.txt"));        // ใช้ \ หรือ / ตามระบบให้เอง
Console.WriteLine(Path.GetFileName(@"C:\data\log.txt"));   // log.txt (บน Windows)
Console.WriteLine(Path.GetExtension("log.txt"));           // .txt
Console.WriteLine(Path.GetFullPath("log.txt"));            // ดูว่าจริง ๆ ชี้ไปที่ไหน
```

`@"..."` คือ verbatim string ไม่ต้องเขียน `\\` ถ้าหาไฟล์ไม่เจอ ให้พิมพ์ `Path.GetFullPath(...)` ดูก่อนเสมอ

## 4. Stream และ `using`

ไฟล์หลายกิกะไบต์อ่านเข้า RAM ทั้งก้อนไม่ไหว ให้อ่านทีละบรรทัด

```csharp
string path = Path.Combine(Path.GetTempPath(), "northstar-log.txt");

using (var writer = new StreamWriter(path))
{
    for (int i = 1; i <= 3; i++) writer.WriteLine($"event {i}");
}   // ปิดไฟล์ตรงนี้ แม้จะเกิด exception

using (var reader = new StreamReader(path))
{
    while (reader.ReadLine() is string line)      // null เมื่อหมดไฟล์
    {
        Console.WriteLine(line);
    }
}
File.Delete(path);
```

### ทำไมต้อง `using`

ไฟล์เป็นทรัพยากรของระบบปฏิบัติการ garbage collector ดูแลแค่หน่วยความจำและไม่รู้ว่าจะทำเมื่อไร `using` รับประกันว่า `Dispose()` ถูกเรียก คอมไพเลอร์แปลงเป็น `try { } finally { writer.Dispose(); }`

ถ้าไม่ปิด: ข้อมูลที่ค้างใน buffer อาจไม่ถูกเขียน และเปิดไฟล์ซ้ำไม่ได้
แบบย่อ `using var writer = new StreamWriter(path);` จะปิดเมื่อจบบล็อกที่มันอยู่

## 5. Encoding

ไฟล์คือ byte ตัวอักษรต้องมีตารางแปลง .NET ใช้ **UTF-8** เป็นค่าเริ่มต้น ตัวอักษรไทยหนึ่งตัวใช้ 3 byte

```csharp
Console.WriteLine(System.Text.Encoding.UTF8.GetByteCount("ก"));    // 3
Console.WriteLine(System.Text.Encoding.UTF8.GetByteCount("A"));    // 1
```

ถ้าเห็นตัวอักษรเพี้ยน แปลว่าเขียนด้วยตารางหนึ่งแต่อ่านด้วยอีกตาราง

## 6. JSON: บันทึกออบเจกต์

```csharp
using System.Text.Json;

var save = new SaveGame("Tonkla", 3, ["Tape", "Torch"]);
string json = JsonSerializer.Serialize(save, new JsonSerializerOptions { WriteIndented = true });
Console.WriteLine(json);

SaveGame? loaded = JsonSerializer.Deserialize<SaveGame>(json);
Console.WriteLine($"{loaded?.Player} ด่าน {loaded?.Level} ของ {loaded?.Items.Count} ชิ้น");

record SaveGame(string Player, int Level, List<string> Items);
```

JSON เป็นข้อความที่คนอ่านออกและแทบทุกภาษาใช้ได้ การแปลงออบเจกต์เป็นข้อความเรียก **serialize** แปลงกลับเรียก **deserialize** เฉพาะ `public` property เท่านั้นที่ถูกบันทึก

ตัวอักษรไทยจะกลายเป็น `\u0E01...` ซึ่งถูกต้องและอ่านกลับได้ปกติ

## 7. โลกจริง: ไฟล์หายหรือเสีย

```csharp
using System.Text.Json;

Console.WriteLine(Load("no-such-file.json"));

int Load(string path)
{
    try
    {
        return JsonSerializer.Deserialize<int>(File.ReadAllText(path));
    }
    catch (FileNotFoundException)
    {
        return 1;                       // เล่นครั้งแรก เริ่มด่าน 1
    }
    catch (JsonException)
    {
        Console.WriteLine("ไฟล์เซฟเสีย เริ่มใหม่");
        return 1;
    }
}
```

แม้ตรวจ `File.Exists` แล้ว ไฟล์ก็ถูกลบก่อนเปิดได้ งานไฟล์จึงเป็นที่ที่ exception เหมาะจริง ๆ

## 8. ข้อผิดพลาดที่พบบ่อย

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| `FileNotFoundException` | path ผิด หรือ current directory ไม่ตรง | พิมพ์ `Path.GetFullPath` |
| `DirectoryNotFoundException` | โฟลเดอร์ยังไม่มี | `Directory.CreateDirectory(...)` |
| `IOException: ... being used by another process` | ลืม `using` หรือโปรแกรมอื่นเปิดอยู่ | ปิดให้ครบ |
| `UnauthorizedAccessException` | ไม่มีสิทธิ์ หรือ path เป็นโฟลเดอร์ | เปลี่ยนที่เก็บ |
| `CS1009` | `"C:\data"` มี `\d` ที่ไม่รู้จัก | `@"C:\data"` |
| ข้อมูลเก่าหาย | `WriteAllText` เขียนทับ | `AppendAllText` |

## 9. สรุป

- ไฟล์เล็กใช้ `File.*` ไฟล์ใหญ่ใช้ stream
- ของที่ `Dispose` ได้ ใส่ `using` เสมอ
- ออบเจกต์บันทึกเป็น JSON
- เตรียมรับมือไฟล์หายและไฟล์เสีย

ตัวอย่างรวมอยู่ใน [Program.cs](Program.cs)

## 10. แบบฝึกหัด

เฉลยอยู่ใน [SOLUTIONS.md](SOLUTIONS.md) ใช้ `Path.GetTempPath()` เป็นที่เก็บ จะได้ไม่รกโปรเจกต์

**ข้อ 1: ไดอารี่ยาน** เขียน 3 บรรทัดแล้วอ่านกลับพร้อมเลขบรรทัด

**ข้อ 2: นับ** อ่านไฟล์แล้วบอกจำนวนบรรทัด คำ และตัวอักษร

**ข้อ 3: CSV** เขียนไฟล์ `ชื่อ,คะแนน` 3 แถว (มีแถวเสีย 1 แถว) อ่านกลับแล้วหาค่าเฉลี่ยเฉพาะแถวที่ถูก

**ข้อ 4: เซฟเกม** `Save` และ `Load` ด้วย JSON ถ้าไม่มีไฟล์ให้คืนค่าเริ่มต้น

**ข้อ 5: กรองไฟล์** อ่าน log ทีละบรรทัดด้วย `StreamReader` เขียนเฉพาะบรรทัดที่มี `ERROR` ลงอีกไฟล์ด้วย `StreamWriter`

**ข้อ 6: Debug** ทำไมบรรทัดสุดท้ายพัง

```csharp
string path = Path.Combine(Path.GetTempPath(), "northstar-bug.txt");
var writer = new StreamWriter(path);
writer.WriteLine("hello");
Console.WriteLine(File.ReadAllText(path));
```

---

➡️ บทถัดไป: [บทที่ 17: การทำงานแบบ async](../lesson17-async/README.md)
