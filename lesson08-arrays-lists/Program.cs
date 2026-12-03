// บทที่ 8: อาร์เรย์และลิสต์
Console.OutputEncoding = System.Text.Encoding.UTF8;

// --- 1) อาร์เรย์: ออกซิเจนแต่ละห้อง ---
string[] rooms = { "Cryo", "Bridge", "Engine" };
int[] oxygen = { 98, 60, 75 };
for (int i = 0; i < rooms.Length; i++)
{
    Console.WriteLine($"{i}: {rooms[i],-8}{oxygen[i],4}%");
}

// --- 2) ผลรวม ค่าต่ำสุด และตำแหน่ง ---
int sum = 0;
int lowestAt = 0;
for (int i = 0; i < oxygen.Length; i++)
{
    sum += oxygen[i];
    if (oxygen[i] < oxygen[lowestAt]) lowestAt = i;
}
Console.WriteLine($"เฉลี่ย {(double)sum / oxygen.Length:F1}% ต่ำสุดที่ {rooms[lowestAt]}");

// --- 3) List<T> ---
List<string> items = ["Tape", "Water"];
items.Add("Battery");
items.Insert(0, "Flashlight");
items.Remove("Water");
Console.WriteLine($"มี {items.Count} ชิ้น: {string.Join(", ", items)}");

// --- 4) reference: สองตัวแปร ข้อมูลก้อนเดียว ---
int[] a = { 1, 2, 3 };
int[] same = a;
int[] copy = [.. a];
same[0] = 99;
Console.WriteLine($"a[0]={a[0]}, copy[0]={copy[0]}");

// --- 5) อาร์เรย์สองมิติ ---
char[,] map =
{
    { '.', '.', '#' },
    { '.', '@', '.' },
};
for (int row = 0; row < map.GetLength(0); row++)
{
    for (int col = 0; col < map.GetLength(1); col++)
    {
        Console.Write($"{map[row, col]} ");
    }
    Console.WriteLine();
}
