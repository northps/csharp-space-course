// ที่เก็บเซฟ: interface (บทที่ 13) ทำให้เปลี่ยนที่เก็บได้โดยไม่แตะโค้ดเกม
using System.Text.Json;

namespace Northstar;

interface ISaveStore
{
    void Save(SaveData data);
    SaveData? Load();        // null = ยังไม่มีเซฟ หรือเซฟเสีย
}

class JsonFileStore : ISaveStore
{
    private readonly string path;

    public JsonFileStore(string path)
    {
        this.path = path;
    }

    public void Save(SaveData data) => File.WriteAllText(path, JsonSerializer.Serialize(data));

    public SaveData? Load()
    {
        try
        {
            return JsonSerializer.Deserialize<SaveData>(File.ReadAllText(path));
        }
        catch (FileNotFoundException)
        {
            return null;
        }
        catch (JsonException)
        {
            return null;
        }
    }
}

// เก็บไว้ในหน่วยความจำ ใช้ตอนทดสอบ
class MemoryStore : ISaveStore
{
    private SaveData? data;

    public void Save(SaveData data) => this.data = data;
    public SaveData? Load() => data;
}
