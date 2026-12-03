// บทที่ 4: รับและแสดงผล
// โปรแกรมนี้ถามข้อมูล 3 อย่าง พิมพ์คำตอบแล้วกด Enter ทีละข้อ
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) รับข้อความ ---
Console.Write("ชื่อนักบิน: ");
string name = Console.ReadLine() ?? "";

// --- 2) รับตัวเลขแบบปลอดภัย ---
Console.Write("อายุ: ");
bool ageOk = int.TryParse(Console.ReadLine(), out int age);

Console.Write("ระยะทางถึงฐาน (กม.): ");
bool distanceOk = double.TryParse(Console.ReadLine(), out double distance);

// --- 3) แสดงผลแบบจัดรูปแบบ ---
Console.WriteLine();
Console.WriteLine($"ยินดีต้อนรับ {name}");
Console.WriteLine(ageOk ? $"ปีหน้าคุณจะอายุ {age + 1} ปี" : "อายุต้องเป็นตัวเลข");
Console.WriteLine(distanceOk ? $"ระยะทาง {distance:N1} กม." : "ระยะทางต้องเป็นตัวเลข");

// --- 4) ตาราง ---
Console.WriteLine();
Console.WriteLine($"{"Item",-10}{"Qty",5}{"Price",12}");
Console.WriteLine($"{"Water",-10}{12,5}{15.5m,12:N2}");
Console.WriteLine($"{"Battery",-10}{3,5}{1200m,12:N2}");

// --- 5) ข้อความหลายบรรทัด ---
Console.WriteLine("""

    === เมนูยาน ===
    1) ตรวจ "ออกซิเจน"
    2) เปิดประตู
    """);
