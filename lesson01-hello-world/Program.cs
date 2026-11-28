// =============================================================
// บทที่ 1: Hello World
// ไฟล์นี้ใช้ "top-level statements" คือเขียนคำสั่งไว้บนสุดของไฟล์ได้เลย
// แล้วคอมไพเลอร์จะห่อเป็น class Program { static void Main() { ... } } ให้เอง
// =============================================================

// ให้ console ส่งตัวอักษรแบบ UTF-8 เพื่อให้แสดงภาษาไทยได้ (ต้องอยู่บนสุด)
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) WriteLine: แสดงข้อความแล้วขึ้นบรรทัดใหม่ ---
Console.WriteLine("Hello, World!");
Console.WriteLine("สวัสดีชาวโลก!");

// --- 2) Write: แสดงข้อความแต่ "ไม่" ขึ้นบรรทัดใหม่ ---
Console.Write("A");
Console.Write("B");
Console.WriteLine("C");   // ได้ ABC ในบรรทัดเดียว แล้วค่อยขึ้นบรรทัดใหม่
Console.WriteLine();      // WriteLine ที่ไม่มีอาร์กิวเมนต์ = บรรทัดว่าง

// --- 3) escape sequence: อักขระพิเศษที่ขึ้นต้นด้วย \ ---
Console.WriteLine("ขึ้นบรรทัดใหม่ด้วย \\n:\nบรรทัดที่สอง");
Console.WriteLine("แท็บ:\tชื่อ\tอายุ");
Console.WriteLine("เครื่องหมายคำพูด: เขาพูดว่า \"สวัสดี\"");
Console.WriteLine("ทับกลับ: C:\\programming_course");

/*
   นี่คือคอมเมนต์หลายบรรทัด
   คอมไพเลอร์จะข้ามทุกอย่างระหว่าง /* กับ เครื่องหมายปิด
   ใช้อธิบายโค้ดยาว ๆ หรือปิดโค้ดชั่วคราว
*/

Console.WriteLine();
Console.WriteLine("จบบทที่ 1 แล้ว 🎉");
