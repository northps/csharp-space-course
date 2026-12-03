// คลาสอยู่ในไฟล์ของตัวเอง dotnet รวมทุกไฟล์ .cs ในโปรเจกต์ให้เอง
namespace Northstar;

class CrewMember
{
    public static int Count;      // ใช้ร่วมกันทั้งคลาส

    public string Name;           // แต่ละคนมีของตัวเอง
    public int Oxygen;

    public CrewMember(string name, int oxygen = 100)
    {
        Name = name;
        Oxygen = oxygen;
        Count++;
    }

    public void Breathe(int amount = 5)
    {
        Oxygen = Math.Max(0, Oxygen - amount);
    }

    // แบ่งออกซิเจนให้เพื่อน: ออบเจกต์ทำงานกับออบเจกต์อื่นได้
    public void ShareWith(CrewMember other, int amount)
    {
        int given = Math.Min(amount, Oxygen);
        Oxygen -= given;
        other.Oxygen += given;
    }

    public override string ToString() => $"{Name} (O2 {Oxygen}%)";
}
