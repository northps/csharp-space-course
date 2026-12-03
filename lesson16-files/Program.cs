// บทที่ 16: ไฟล์
using System.Text.Json;

Console.OutputEncoding = System.Text.Encoding.UTF8;

// เก็บในโฟลเดอร์ชั่วคราว จะได้ไม่รกโปรเจกต์
string folder = Path.Combine(Path.GetTempPath(), "northstar-lesson16");
Directory.CreateDirectory(folder);
string logPath = Path.Combine(folder, "log.txt");
string savePath = Path.Combine(folder, "save.json");

// --- 1) เขียนและต่อท้าย ---
File.WriteAllText(logPath, "INFO เริ่มระบบ\n");
File.AppendAllText(logPath, "ERROR ออกซิเจนต่ำ\n");

// --- 2) เขียนด้วย stream (using ปิดไฟล์ให้) ---
using (var writer = new StreamWriter(logPath, append: true))
{
    writer.WriteLine("INFO ซ่อมแล้ว");
}

// --- 3) อ่านทีละบรรทัด ---
int number = 0;
using (var reader = new StreamReader(logPath))
{
    while (reader.ReadLine() is string line)
    {
        number++;
        Console.WriteLine($"{number}: {line}");
    }
}

// --- 4) JSON ---
var save = new SaveGame("Tonkla", 3, ["Tape", "Torch"]);
File.WriteAllText(savePath, JsonSerializer.Serialize(save, new JsonSerializerOptions { WriteIndented = true }));
Console.WriteLine(File.ReadAllText(savePath));

SaveGame loaded = Load(savePath);
Console.WriteLine($"โหลด: {loaded.Player} ด่าน {loaded.Level} มี {string.Join(", ", loaded.Items)}");

// --- 5) ไฟล์ไม่มี และไฟล์เสีย ---
Console.WriteLine($"ไม่มีไฟล์ -> ด่าน {Load(Path.Combine(folder, "missing.json")).Level}");
File.WriteAllText(savePath, "{ broken");
Console.WriteLine($"ไฟล์เสีย -> ด่าน {Load(savePath).Level}");

// เก็บกวาดเฉพาะไฟล์ที่สร้างเอง
File.Delete(logPath);
File.Delete(savePath);
Directory.Delete(folder);

SaveGame Load(string path)
{
    var fresh = new SaveGame("New", 1, []);
    try
    {
        return JsonSerializer.Deserialize<SaveGame>(File.ReadAllText(path)) ?? fresh;
    }
    catch (FileNotFoundException)
    {
        return fresh;
    }
    catch (JsonException)
    {
        Console.WriteLine("ไฟล์เซฟเสีย เริ่มใหม่");
        return fresh;
    }
}

record SaveGame(string Player, int Level, List<string> Items);
