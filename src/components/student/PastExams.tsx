import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useApp } from "@/lib/state";
import { FileText, Loader2, Check, BookMarked, Filter, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { PastExam } from "@/components/exams/PastExamsManager";

const BUCKET = "past-exams";
const ALL = "الكل";

export default function PastExams() {
  const { user, addPoints } = useApp() as any;
  const [items, setItems] = useState<PastExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState<string>(ALL);
  const [branch, setBranch] = useState<string>(ALL);
  const [subject, setSubject] = useState<string>(ALL);

  const [busy, setBusy] = useState<string | null>(null);

  const [solved, setSolved] = useState<Record<string, boolean>>({});

  useEffect(() => {
    (async () => {
      const [{ data }, { data: att }] = await Promise.all([
        supabase.from("past_exams" as any).select("*").order("year", { ascending: false }),
        supabase.from("past_exam_attempts").select("exam_id, correct"),
      ]);
      setItems((data as any) || []);
      const map: Record<string, boolean> = {};
      (att || []).forEach((a: any) => { map[a.exam_id] = a.correct; });
      setSolved(map);
      setLoading(false);
    })();
  }, []);

  const years = useMemo(() => [ALL, ...Array.from(new Set(items.map(i => String(i.year)))).sort((a, b) => Number(b) - Number(a))], [items]);
  const branches = useMemo(() => [ALL, ...Array.from(new Set(items.map(i => i.branch)))], [items]);
  const subjects = useMemo(() => [ALL, ...Array.from(new Set(items.map(i => i.subject)))], [items]);

  const filtered = items.filter(i =>
    (year === ALL || String(i.year) === year) &&
    (branch === ALL || i.branch === branch) &&
    (subject === ALL || i.subject === subject)
  );

  const openPdf = async (path: string) => {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 60 * 60);
    if (error || !data) { toast.error("تعذر فتح الملف"); return; }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  };

  const markSolved = async (ex: PastExam) => {
    if (solved[ex.id]) return;
    setBusy(ex.id);
    const { data: auth } = await supabase.auth.getUser();
    if (auth.user) {
      const { error } = await supabase.from("past_exam_attempts").upsert(
        { user_id: auth.user.id, exam_id: ex.id, correct: true },
        { onConflict: "user_id,exam_id" }
      );
      if (error) { toast.error("تعذر الحفظ"); setBusy(null); return; }
      if (addPoints) await addPoints(ex.points);
      setSolved(s => ({ ...s, [ex.id]: true }));
      toast.success(`أحسنت! +${ex.points} نقطة`);
    }
    setBusy(null);
  };

  const START_YEAR = 2008;
  const tracker = useMemo(() => {
    const now = new Date().getFullYear();
    const rows = [];
    for (let y = now; y >= START_YEAR; y--) {
      const exams = items.filter(i => i.year === y && (branch === ALL || i.branch === branch) && (subject === ALL || i.subject === subject));
      rows.push({ year: y, total: exams.length, done: exams.filter(e => solved[e.id]).length });
    }
    return rows;
  }, [items, solved, branch, subject]);
  const trackTotal = tracker.reduce((a, r) => a + r.total, 0);
  const trackDone = tracker.reduce((a, r) => a + r.done, 0);

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      <div className="flex flex-wrap items-center gap-3">
        <div className="h-12 w-12 rounded-lg bg-gradient-primary flex items-center justify-center shadow-primary">
          <BookMarked className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="font-display font-extrabold text-2xl md:text-3xl">بكالوريات سابقة</h1>
        <Badge variant="secondary">{items.length}</Badge>
      </div>

      <Card className="p-4 bg-gradient-card border-primary/20 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-display font-bold text-sm">متتبع الحل منذ {START_YEAR}</span>
          <Badge className="bg-gradient-primary text-primary-foreground border-0">{trackDone}/{trackTotal}</Badge>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-gradient-primary transition-all" style={{ width: `${trackTotal ? (trackDone / trackTotal) * 100 : 0}%` }} />
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-2">
          {tracker.map(r => {
            const full = r.total > 0 && r.done === r.total;
            return (
              <button key={r.year} type="button" disabled={!r.total}
                onClick={() => setYear(year === String(r.year) ? ALL : String(r.year))}
                className={cn("rounded-lg border p-1.5 text-center transition-smooth",
                  !r.total && "opacity-40 cursor-not-allowed",
                  full ? "bg-gradient-primary text-primary-foreground border-transparent" : r.done ? "border-primary/50 bg-primary/10" : "border-border bg-background",
                  year === String(r.year) && "ring-2 ring-primary")}>
                <div className="text-xs font-bold">{r.year}</div>
                <div className="text-[10px]">{r.total ? `${r.done}/${r.total}` : "—"}</div>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-primary" />
          <span className="text-sm font-bold">تصفية النتائج</span>
          <Badge variant="secondary">{filtered.length}</Badge>
        </div>
        {(year !== ALL || branch !== ALL || subject !== ALL) && (
          <Button size="sm" variant="ghost" className="gap-1 text-xs" onClick={() => { setYear(ALL); setBranch(ALL); setSubject(ALL); }}>
            <RotateCcw className="h-3.5 w-3.5" /> مسح الفلاتر
          </Button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">المادة</Label>
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger><SelectValue placeholder="المادة" /></SelectTrigger>
            <SelectContent>{subjects.map(s => <SelectItem key={s} value={s}>{s === ALL ? "كل المواد" : s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">الشعبة</Label>
          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger><SelectValue placeholder="الشعبة" /></SelectTrigger>
            <SelectContent>{branches.map(b => <SelectItem key={b} value={b}>{b === ALL ? "كل الشعب" : b}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">سنة الامتحان</Label>
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger><SelectValue placeholder="السنة" /></SelectTrigger>
            <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y === ALL ? "كل السنوات" : y}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">لا توجد امتحانات مطابقة.</Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {filtered.map(ex => (
            <Card key={ex.id} className="p-4 bg-gradient-card border-border/60 hover:border-primary/40 transition-smooth">
              <div className="flex flex-wrap gap-1.5 mb-2">
                <Badge className="bg-gradient-primary text-white border-0 text-[10px] font-bold">{ex.year}</Badge>
                <Badge variant="outline" className="text-[10px] font-bold">{ex.branch}</Badge>
                <Badge variant="outline" className="text-[10px] font-bold">{ex.subject}</Badge>
                <Badge variant="outline" className="text-[10px] text-primary border-primary/30">{ex.points} نقطة</Badge>
                {solved[ex.id] && <Badge className="bg-primary/15 text-primary border-0 text-[10px]"><Check className="h-2.5 w-2.5 ml-1" />محلول</Badge>}
              </div>
              {ex.title && <h3 className="font-display font-bold text-sm mb-2">{ex.title}</h3>}
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" variant="outline" onClick={() => openPdf(ex.exam_path)} className="gap-1">
                  <FileText className="h-3.5 w-3.5" /> الموضوع
                </Button>
                <Button size="sm" variant="outline" disabled={!ex.solution_path} onClick={() => ex.solution_path && openPdf(ex.solution_path)} className="gap-1">
                  <FileText className="h-3.5 w-3.5" /> {ex.solution_path ? "الحل" : "لا يوجد حل"}
                </Button>
              </div>
              <Button size="sm" disabled={!!solved[ex.id] || busy === ex.id} onClick={() => markSolved(ex)} className="w-full mt-2 bg-gradient-primary hover:opacity-95 gap-1">
                {busy === ex.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                {solved[ex.id] ? "تم الحل" : `حللته (+${ex.points} نقطة)`}
              </Button>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
}
