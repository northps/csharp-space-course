# เฉลยแบบฝึกหัด บทที่ 16

## ข้อ 1: ไดอารี่ยาน

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

string path = Path.Combine(Path.GetTempPath(), "northstar-diary.txt");
File.WriteAllLines(path, ["ตื่นจากแคปซูล", "พบรอยรั่ว", "ซ่อมสำเร็จ"]);

string[] lines = File.ReadAllLines(path);
for (int i = 0; i < lines.Length; i++)
{
    Console.WriteLine($"{i + 1}: {lines[i]}");
}
File.Delete(path);
```

## ข้อ 2: นับ

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

string path = Path.Combine(Path.GetTempPath(), "northstar-count.txt");
File.WriteAllLines(path, ["engine is hot", "open the door"]);

string[] lines = File.ReadAllLines(path);
int words = 0, letters = 0;
foreach (string line in lines)
{
    words += line.Split(' ', StringSplitOptions.RemoveEmptyEntries).Length;
    letters += line.Count(char.IsLetter);
}
Console.WriteLine($"{lines.Length} บรรทัด {words} คำ {letters} ตัวอักษร");   // 2 6 22
File.Delete(path);
```

**ประเด็น:** `RemoveEmptyEntries` กันช่องว่างติดกันไม่ให้นับเป็นคำ และส่งชื่อเมธอด `char.IsLetter` แทน lambda ได้

## ข้อ 3: CSV

```csharp
Console.OutputEncoding = System.Text.Encoding.UTF8;

string path = Path.Combine(Path.GetTempPath(), "northstar-scores.csv");
File.WriteAllLines(path, ["Maya,90", "Tonkla,abc", "Ken,70"]);

List<int> scores = [];
foreach (string line in File.ReadAllLines(path))
{
    string[] parts = line.Split(',');
    if (parts.Length == 2 && int.TryParse(parts[1], out int score)) scores.Add(score);
    else Console.WriteLine($"ข้ามแถวเสีย: {line}");
}
if (scores.Count > 0) Console.WriteLine($"เฉลี่ย {scores.Average()}");   // 80
File.Delete(path);
```

**ประเด็น:** CSV จริงอาจมีจุลภาคในเครื่องหมายคำพูด งานจริงควรใช้ไลบรารี

## ข้อ 4: เซฟเกม

```csharp
using System.Text.Json;

string path = Path.Combine(Path.GetTempPath(), "northstar-save.json");
File.Delete(path);                                  // ไม่มีไฟล์ก็ไม่พัง

Console.WriteLine(Load());                          // SaveGame { Player = New, Level = 1 }
Save(new SaveGame("Maya", 4));
Console.WriteLine(Load());                          // SaveGame { Player = Maya, Level = 4 }
File.Delete(path);

void Save(SaveGame game) => File.WriteAllText(path, JsonSerializer.Serialize(game));

SaveGame Load()
{
    var fresh = new SaveGame("New", 1);
    try
    {
        return JsonSerializer.Deserialize<SaveGame>(File.ReadAllText(path)) ?? fresh;
    }
    catch (Exception ex) when (ex is FileNotFoundException or JsonException)
    {
        return fresh;
    }
}

record SaveGame(string Player, int Level);
```

## ข้อ 5: กรองไฟล์

```csharp
string source = Path.Combine(Path.GetTempPath(), "northstar-all.log");
string target = Path.Combine(Path.GetTempPath(), "northstar-errors.log");
File.WriteAllLines(source, ["INFO start", "ERROR oxygen", "INFO ok", "ERROR door"]);

using (var reader = new StreamReader(source))
using (var writer = new StreamWriter(target))
{
    while (reader.ReadLine() is string line)
    {
        if (line.Contains("ERROR")) writer.WriteLine(line);
    }
}

Console.Write(File.ReadAllText(target));
File.Delete(source);
File.Delete(target);
```

**ประเด็น:** ใช้ RAM แค่ทีละบรรทัด ไฟล์ใหญ่แค่ไหนก็ได้

## ข้อ 6: Debug

```csharp
string path = Path.Combine(Path.GetTempPath(), "northstar-bug.txt");
using (var writer = new StreamWriter(path))
{
    writer.WriteLine("hello");
}
Console.Write(File.ReadAllText(path));
File.Delete(path);
```

**ประเด็น:** เดิม `writer` ยังเปิดอยู่ บน Windows การอ่านจึงโยน `IOException` และข้อความก็ยังค้างใน buffer ด้วย
