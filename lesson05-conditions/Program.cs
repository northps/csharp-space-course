// บทที่ 5: เงื่อนไข
// โปรแกรมควบคุมประตูยาน: พิมพ์ระดับออกซิเจน แล้วพิมพ์คำสั่ง (open, scan, check)
Console.OutputEncoding = System.Text.Encoding.UTF8;

Console.Write("ระดับออกซิเจน (0-100): ");
bool ok = int.TryParse(Console.ReadLine(), out int oxygen);

// --- 1) ตรวจข้อมูลผิดก่อน ---
if (!ok || oxygen is < 0 or > 100)
{
    Console.WriteLine("ค่าไม่ถูกต้อง ใช้ค่า 0 แทน");
    oxygen = 0;
}

// --- 2) switch expression: เลือกค่า ---
string level = oxygen switch
{
    >= 60 => "ปกติ",
    >= 20 => "เฝ้าระวัง",
    _ => "อันตราย",
};
Console.WriteLine($"สถานะ: {level}");

// --- 3) switch: เลือกสิ่งที่จะทำ ---
Console.Write("คำสั่ง: ");
string command = (Console.ReadLine() ?? "").Trim().ToLower();

switch (command)
{
    case "open":
        if (oxygen < 20)
        {
            Console.WriteLine("เปิดไม่ได้: ออกซิเจนต่ำเกินไป");
        }
        else
        {
            Console.WriteLine("ประตูเปิดแล้ว");
        }
        break;
    case "scan":
    case "check":
        Console.WriteLine("กำลังตรวจระบบ...");
        break;
    default:
        Console.WriteLine($"ไม่รู้จักคำสั่ง \"{command}\"");
        break;
}
