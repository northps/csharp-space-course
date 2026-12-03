// บทที่ 10: คลาสและออบเจกต์ (ดูคลาสในไฟล์ CrewMember.cs)
using Northstar;

Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) สร้างออบเจกต์ ---
var tonkla = new CrewMember("Tonkla", 40);
var maya = new CrewMember("Maya");
Console.WriteLine($"{tonkla} / {maya}");

// --- 2) แต่ละออบเจกต์มีข้อมูลของตัวเอง ---
tonkla.Breathe();
tonkla.Breathe(10);
maya.ShareWith(tonkla, 30);
Console.WriteLine($"{tonkla} / {maya}");

// --- 3) static เป็นของส่วนกลาง ---
Console.WriteLine($"ลูกเรือทั้งหมด {CrewMember.Count} คน");

// --- 4) reference: ตัวแปรสองตัว คนเดียวกัน ---
CrewMember captain = maya;
captain.Name = "Captain Maya";
Console.WriteLine($"{maya.Name}, คนเดียวกันไหม: {captain == maya}");

// --- 5) ลิสต์ของออบเจกต์ ---
List<CrewMember> crew = [tonkla, maya];
foreach (CrewMember member in crew)
{
    member.Breathe(20);
    Console.WriteLine(member);
}

// --- 6) null ---
CrewMember? missing = null;
Console.WriteLine(missing?.Name ?? "ไม่พบลูกเรือ");
