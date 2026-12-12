import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useApp } from "@/lib/state";
import { Loader2, Check, BookMarked, Filter, RotateCcw, Plus, Trophy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  isPastExamLogged,
  isPastExamYearValid,
  PAST_EXAM_BRANCHES,
  PAST_EXAM_POINTS,
  PAST_EXAM_START_YEAR,
  type PastExamProgressEntry,
} from "@/lib/past-exam-progress";

const ALL = "الكل";

export default function PastExams() {
  const { user, addPoints } = useApp();
  const currentYear = new Date().getFullYear();
  const [entries, setEntries] = useState<PastExamProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState<string>(ALL);
  const [branch, setBranch] = useState<string>(ALL);
  const [subject, setSubject] = useState<string>(ALL);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formYear, setFormYear] = useState(String(currentYear));
  const [formBranch, setFormBranch] = useState("");
  const [formSubject, setFormSubject] = useState("");

  const load = async () => {
    const { data, error } = await supabase
      .from("past_exam_progress" as any)
      .select("id, user_id, year, branch, subject, points, created_at")
      .order("year", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) toast.error("تعذر تحميل متتبع البكالوريات");
    setEntries((data as PastExamProgressEntry[] | null) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const years = useMemo(() => [ALL, ...Array.from(new Set(entries.map(entry => String(entry.year)))).sort((a, b) => Number(b) - Number(a))], [entries]);
  const branches = useMemo(() => [ALL, ...Array.from(new Set(entries.map(entry => entry.branch)))], [entries]);
  const subjects = useMemo(() => [ALL, ...Array.from(new Set(entries.map(entry => entry.subject)))], [entries]);

  const filtered = useMemo(() => entries.filter(entry =>
    (year === ALL || String(entry.year) === year) &&
    (branch === ALL || entry.branch === branch) &&
    (subject === ALL || entry.subject === subject)
  ), [entries, year, branch, subject]);

  const tracker = useMemo(() => {
    const rows = [];
    for (let y = currentYear; y >= PAST_EXAM_START_YEAR; y--) {
      const done = entries.filter(entry =>
        entry.year === y &&
        (branch === ALL || entry.branch === branch) &&
        (subject === ALL || entry.subject === subject)
      ).length;
      rows.push({ year: y, done });
    }
    return rows;
  }, [entries, branch, subject, currentYear]);

  const trackedEntries = tracker.reduce((total, row) => total + row.done, 0);
  const trackedYears = tracker.filter(row => row.done > 0).length;
  const trackerProgress = tracker.length ? (trackedYears / tracker.length) * 100 : 0;
  const earnedPoints = entries.reduce((total, entry) => total + entry.points, 0);

  const resetForm = () => {
    setFormYear(String(currentYear));
    setFormBranch("");
    setFormSubject("");
  };

  const logSolved = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;
    const numericYear = Number(formYear);
    const cleanSubject = formSubject.trim();
    if (!isPastExamYearValid(numericYear, currentYear)) {
      toast.error(`اختر سنة بين ${PAST_EXAM_START_YEAR} و${currentYear}`);
      return;
    }
    if (!formBranch || !cleanSubject) {
      toast.error("الشعبة والمادة مطلوبتان");
      return;
    }
    const input = { year: numericYear, branch: formBranch, subject: cleanSubject };
    if (isPastExamLogged(entries, input)) {
      toast.error("هذه المادة مسجلة لهذه السنة بالفعل");
      return;
    }

    setSaving(true);
    const { data, error } = await supabase
      .from("past_exam_progress" as any)
      .insert({ ...input, user_id: user.id, points: PAST_EXAM_POINTS })
      .select("id, user_id, year, branch, subject, points, created_at")
      .single();
    setSaving(false);

    if (error || !data) {
      toast.error((error as any)?.code === "23505" ? "هذه المادة مسجلة لهذه السنة بالفعل" : "تعذر حفظ التسجيل");
      return;
    }

    const saved = data as PastExamProgressEntry;
    setEntries(previous => [saved, ...previous]);
    await addPoints(PAST_EXAM_POINTS);
    setOpen(false);
    resetForm();
    toast.success(`أحسنت! سُجلت ${cleanSubject} ${numericYear} وحصلت على ${PAST_EXAM_POINTS} نقطة`);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-12 w-12 rounded-lg bg-gradient-primary flex items-center justify-center shadow-primary">
          <BookMarked className="h-6 w-6 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-[180px]">
          <h1 className="font-display font-extrabold text-2xl md:text-3xl">متتبع البكالوريات</h1>
          <p className="text-xs text-muted-foreground mt-1">سجّل كل مادة حللتها وتابع تقدمك منذ {PAST_EXAM_START_YEAR}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary hover:opacity-95 gap-2">
              <Plus className="h-4 w-4" /> تسجيل بكالوريا محلولة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-display">ماذا حللت؟</DialogTitle>
            </DialogHeader>
            <form onSubmit={logSolved} className="space-y-4">
              <div className="space-y-2">
                <Label>سنة الامتحان</Label>
                <Select value={formYear} onValueChange={setFormYear}>
                  <SelectTrigger><SelectValue placeholder="اختر السنة" /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: currentYear - PAST_EXAM_START_YEAR + 1 }, (_, index) => currentYear - index).map(value => (
                      <SelectItem key={value} value={String(value)}>{value}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>الشعبة</Label>
                <Select value={formBranch} onValueChange={setFormBranch}>
                  <SelectTrigger><SelectValue placeholder="اختر الشعبة" /></SelectTrigger>
                  <SelectContent>
                    {PAST_EXAM_BRANCHES.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>المادة</Label>
                <Input value={formSubject} onChange={event => setFormSubject(event.target.value)} placeholder="مثال: علوم طبيعية" required />
              </div>
              <Card className="p-3 bg-primary/5 border-primary/20 text-center text-sm">
                ستحصل على <strong className="text-primary">{PAST_EXAM_POINTS} نقطة</strong> عند تسجيل هذه المادة.
              </Card>
              <Button type="submit" disabled={saving} className="w-full bg-gradient-primary hover:opacity-95">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "حفظ في متتبعي"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-4 bg-gradient-card border-primary/20 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-display font-bold text-sm">متتبع الحل منذ {PAST_EXAM_START_YEAR}</div>
            <div className="text-xs text-muted-foreground mt-1">{trackedYears} سنة سجلت فيها حلولا</div>
          </div>
          <Badge className="bg-gradient-primary text-primary-foreground border-0">{trackedEntries} مادة محلولة</Badge>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-gradient-primary transition-all" style={{ width: `${trackerProgress}%` }} />
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-2">
          {tracker.map(row => (
            <button key={row.year} type="button" disabled={!row.done}
              onClick={() => setYear(year === String(row.year) ? ALL : String(row.year))}
              className={cn("rounded-lg border p-1.5 text-center transition-smooth",
                !row.done && "opacity-40 cursor-not-allowed",
                row.done ? "bg-gradient-primary text-primary-foreground border-transparent" : "border-border bg-background",
                year === String(row.year) && "ring-2 ring-primary")}>
              <div className="text-xs font-bold">{row.year}</div>
              <div className="text-[10px]">{row.done ? `${row.done} مواد` : "—"}</div>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4 bg-gradient-card border-border/60">
          <div className="text-xs text-muted-foreground">إجمالي المواد المحلولة</div>
          <div className="text-2xl font-extrabold text-gradient mt-1">{entries.length}</div>
        </Card>
        <Card className="p-4 bg-gradient-card border-border/60">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Trophy className="h-3.5 w-3.5 text-primary" /> نقاط هذا المتتبع</div>
          <div className="text-2xl font-extrabold text-gradient mt-1">{earnedPoints}</div>
        </Card>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-primary" />
          <span className="text-sm font-bold">سجل الحل</span>
          <Badge variant="secondary">{filtered.length}</Badge>
        </div>
        {(year !== ALL || branch !== ALL || subject !== ALL) && (
          <Button size="sm" variant="ghost" className="gap-1 text-xs" onClick={() => { setYear(ALL); setBranch(ALL); setSubject(ALL); }}>
            <RotateCcw className="h-3.5 w-3.5" /> مسح الفلاتر
          </Button>
        )}
      </div>

      {entries.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">المادة</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger><SelectValue placeholder="المادة" /></SelectTrigger>
              <SelectContent>{subjects.map(value => <SelectItem key={value} value={value}>{value === ALL ? "كل المواد" : value}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">الشعبة</Label>
            <Select value={branch} onValueChange={setBranch}>
              <SelectTrigger><SelectValue placeholder="الشعبة" /></SelectTrigger>
              <SelectContent>{branches.map(value => <SelectItem key={value} value={value}>{value === ALL ? "كل الشعب" : value}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">سنة الامتحان</Label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger><SelectValue placeholder="السنة" /></SelectTrigger>
              <SelectContent>{years.map(value => <SelectItem key={value} value={value}>{value === ALL ? "كل السنوات" : value}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <BookMarked className="h-10 w-10 text-primary mx-auto" />
          <div className="font-display font-bold">{entries.length ? "لا توجد تسجيلات مطابقة" : "ابدأ متتبعك الآن"}</div>
          <p className="text-sm text-muted-foreground">{entries.length ? "جرّب مسح الفلاتر لرؤية بقية تسجيلاتك." : "حل أي بكالوريا خارج التطبيق، ثم سجّل السنة والشعبة والمادة هنا لحفظ تقدمك."}</p>
          {!entries.length && <Button onClick={() => setOpen(true)} className="bg-gradient-primary gap-2"><Plus className="h-4 w-4" /> أول تسجيل</Button>}
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map(entry => (
            <Card key={entry.id} className="p-4 bg-gradient-card border-border/60">
              <div className="flex flex-wrap gap-1.5 mb-3">
                <Badge className="bg-gradient-primary text-primary-foreground border-0 text-[10px] font-bold">{entry.year}</Badge>
                <Badge variant="outline" className="text-[10px] font-bold">{entry.branch}</Badge>
                <Badge variant="outline" className="text-[10px] text-primary border-primary/30">+{entry.points} نقطة</Badge>
              </div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display font-bold">{entry.subject}</h3>
                <Badge className="bg-primary/15 text-primary border-0 text-[10px]"><Check className="h-2.5 w-2.5 ml-1" />تم الحل</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
