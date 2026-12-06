// ระบบต่าง ๆ ของยาน: inheritance + polymorphism (บทที่ 12) และ encapsulation (บทที่ 11)
namespace Northstar;

abstract class ShipSystem
{
    private int health;

    public string Name { get; }

    // ค่าความสมบูรณ์อยู่ใน 0-100 เสมอ ไม่ว่าใครจะตั้งค่าอะไรมา
    public int Health
    {
        get => health;
        set => health = Math.Clamp(value, 0, 100);
    }

    protected ShipSystem(string name, int health)
    {
        Name = name;
        Health = health;
    }

    // พลังงานที่ใช้ซ่อม 1 หน่วย แต่ละระบบต้องบอกเอง
    public abstract int EnergyPerPoint { get; }

    // ระบบส่วนใหญ่วิกฤตเมื่อต่ำกว่า 30 แต่ลูกเปลี่ยนเกณฑ์ได้
    public virtual bool IsCritical => Health < 30;

    public override string ToString()
    {
        int filled = Health / 10;
        string bar = new string('#', filled) + new string('-', 10 - filled);
        return $"{Name,-8} [{bar}] {Health,3}%  ซ่อมหน่วยละ {EnergyPerPoint}{(IsCritical ? "  ! วิกฤต" : "")}";
    }
}

class LifeSupport : ShipSystem
{
    public LifeSupport(int health) : base("oxygen", health) { }

    public override int EnergyPerPoint => 1;

    // ออกซิเจนอันตรายเร็วกว่าระบบอื่น
    public override bool IsCritical => Health < 50;
}

class Engine : ShipSystem
{
    public Engine(int health) : base("engine", health) { }

    public override int EnergyPerPoint => 2;
}

class Airlock : ShipSystem
{
    public Airlock(int health) : base("airlock", health) { }

    public override int EnergyPerPoint => 1;
}
