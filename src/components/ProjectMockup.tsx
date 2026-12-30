import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Dumbbell,
  Flame,
  Plus,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
} from 'lucide-react';
import type { ProjectScreen } from '../data/portfolio';

interface ProjectMockupProps {
  variant: ProjectScreen['variant'];
}

export function ProjectMockup({ variant }: ProjectMockupProps) {
  const [selectedMcq, setSelectedMcq] = useState<number | null>(1);
  const [planTier, setPlanTier] = useState<'Basic' | 'Pro' | 'Elite'>('Pro');
  const [storeItems, setStoreItems] = useState([
    { id: 1, name: 'Linen Overshirt', price: '৳1,850' },
    { id: 2, name: 'Relaxed Cotton Tee', price: '৳690' },
    { id: 3, name: 'Tailored Chino', price: '৳1,620' },
  ]);
  const [bookedSlot, setBookedSlot] = useState('Tue · 6:00 PM');

  if (variant === 'baayan-pipeline') {
    const stages = [
      { step: '01', title: 'Collect News', detail: 'Monitors feeds & pulls top stories automatically' },
      { step: '02', title: 'Fact-Check & Write', detail: 'Cross-checks details and drafts concise card copy' },
      { step: '03', title: 'Design Visual Cards', detail: 'Renders branded graphics ready for mobile feeds' },
      { step: '04', title: 'Publish on Schedule', detail: 'Posts directly to Facebook + Instagram, zero touch' },
    ];
    return (
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#E8900A]/16 blur-3xl"
        />
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <p className="font-display text-sm font-bold text-[#F8F6F2]">
            BAAYAN Automated Pipeline
          </p>
          <span className="text-xs font-medium text-[#E8900A]">Zero manual work</span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {stages.map((stage, idx) => (
            <motion.div
              key={stage.step}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="rounded-2xl bg-[#1C2440]/72 p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-display tabular-nums text-xs font-extrabold text-[#E8900A]">
                  {stage.step}
                </span>
                {idx < stages.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[#9FB2D9]/50" aria-hidden="true" />
                )}
              </div>
              <p className="font-display mt-2 text-sm font-bold text-[#F8F6F2]">
                {stage.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#9FB2D9]">
                {stage.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'baayan-card') {
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between text-xs text-[#9FB2D9]">
          <span className="font-display font-bold text-[#F8F6F2]">
            Generated Social Card Preview
          </span>
          <span>Facebook · Instagram</span>
        </div>
        <div className="mt-5 overflow-hidden rounded-2xl border border-[#E8900A]/25 bg-gradient-to-br from-[#232D52] via-[#1C2440] to-[#141A30] p-6">
          <p className="text-xs font-medium text-[#E8900A]">Verified Brief</p>
          <p className="font-display mt-3 text-xl font-extrabold leading-tight text-[#F8F6F2] sm:text-2xl">
            Automated news cards drafted, designed, and queued on schedule.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-[#9FB2D9]">
            Consistent layout hierarchy, verified key points, and aspect ratios
            sized for instant reading across both platforms.
          </p>
          <div className="mt-6 flex items-center justify-between border-t border-[#9FB2D9]/14 pt-4 text-xs text-[#9FB2D9]">
            <span className="font-display font-bold text-[#F8F6F2]">BAAYAN</span>
            <span>Auto-published</span>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'titan-workout') {
    const exercises = [
      { name: 'Push-Up Progression', sets: '3 × 12 reps', note: 'AI adapted: reduced wrist load' },
      { name: 'Goblet Squat Hold', sets: '4 × 10 reps', note: 'Home bodyweight or dumbbell' },
      { name: 'Plank Shoulder Taps', sets: '3 × 40 sec', note: 'Core stability focus' },
    ];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6E9BE0]/18 text-[#6E9BE0]">
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#F8F6F2]">
                Titan OS · Daily Plan
              </p>
              <p className="text-[11px] text-[#9FB2D9]">Generated in 1 click</p>
            </div>
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-[#6E9BE0]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AI Coach</span>
          </span>
        </div>

        <div className="mt-5 space-y-3">
          {exercises.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-4 rounded-2xl bg-[#1C2440]/70 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#F8F6F2]">{item.name}</p>
                <p className="mt-0.5 text-xs text-[#9FB2D9]">{item.note}</p>
              </div>
              <span className="font-display tabular-nums shrink-0 text-xs font-bold text-[#6E9BE0]">
                {item.sets}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'titan-calories') {
    const entries = [
      { meal: 'Morning Oats & Eggs', kcal: '520 kcal' },
      { meal: 'Chicken Rice Bowl', kcal: '680 kcal' },
      { meal: 'Banana Protein Shake', kcal: '310 kcal' },
    ];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8900A]/18 text-[#E8900A]">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="font-display text-sm font-bold text-[#F8F6F2]">
              AI Calorie Tracker
            </p>
          </div>
          <span className="font-display tabular-nums text-sm font-extrabold text-[#6E9BE0]">
            1,510 / 2,200 kcal
          </span>
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#1C2440]">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 0.68 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="h-full origin-left bg-gradient-to-r from-[#6E9BE0] to-[#E8900A]"
          />
        </div>

        <div className="mt-5 divide-y divide-[#9FB2D9]/12">
          {entries.map((entry) => (
            <div key={entry.meal} className="flex items-center justify-between py-3 text-sm">
              <span className="text-[#F8F6F2]">{entry.meal}</span>
              <span className="tabular-nums text-xs font-medium text-[#9FB2D9]">
                {entry.kcal}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'porikha-mcq') {
    const options = ['v = u + at', 'F = ma', 'E = ½mv²', 'p = mv'];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <div>
            <p className="text-xs text-[#E8900A]">Physics · HSC Board Practice</p>
            <p className="font-display text-sm font-bold text-[#F8F6F2]">
              Try an interactive MCQ card
            </p>
          </div>
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#9FB2D9]">
            <Swords className="h-3.5 w-3.5 text-[#E8900A]" aria-hidden="true" />
            <span>Battle Mode</span>
          </span>
        </div>

        <p className="mt-5 text-sm font-medium leading-relaxed text-[#F8F6F2]">
          Which relation expresses Newton&apos;s second law of motion for constant mass?
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          {options.map((option, idx) => {
            const isSelected = selectedMcq === idx;
            const isCorrect = idx === 1;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedMcq(idx)}
                className={`cursor-pointer rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors ${
                  isSelected
                    ? isCorrect
                      ? 'bg-[#E8900A] text-[#1C2440]'
                      : 'bg-[#232D52] text-[#F8F6F2] ring-1 ring-[#6E9BE0]'
                    : 'bg-[#1C2440]/70 text-[#F8F6F2] hover:bg-[#1C2440]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-[#9FB2D9]">
          {selectedMcq === 1
            ? 'Correct — instant feedback logged to your streak.'
            : 'Tap another option to test the instant feedback flow.'}
        </p>
      </div>
    );
  }

  if (variant === 'porikha-weakness') {
    const subjects = [
      { name: 'Higher Math · Integration', focus: 'Needs review', width: 0.48 },
      { name: 'Chemistry · Organic Mechanisms', focus: 'Improving', width: 0.68 },
      { name: 'Physics · Dynamics & Force', focus: 'Strong', width: 0.86 },
    ];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <p className="font-display text-sm font-bold text-[#F8F6F2]">
            AI Weakness Tracker
          </p>
          <span className="text-xs text-[#E8900A]">HSC · Admission</span>
        </div>
        <div className="mt-5 space-y-5">
          {subjects.map((subject) => (
            <div key={subject.name}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#F8F6F2]">{subject.name}</span>
                <span className="text-[#9FB2D9]">{subject.focus}</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1C2440]">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: subject.width }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full origin-left bg-gradient-to-r from-[#E8900A] to-[#6E9BE0]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'store-shop') {
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#6E9BE0]" aria-hidden="true" />
            <p className="font-display text-sm font-bold text-[#F8F6F2]">
              Inafy Storefront Preview
            </p>
          </div>
          <span className="text-xs text-[#9FB2D9]">Direct ordering</span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {storeItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-[#1C2440]/72 p-4"
            >
              <div className="h-20 rounded-xl bg-gradient-to-br from-[#2E3C6E] to-[#1C2440]" />
              <p className="mt-3 text-xs font-semibold text-[#F8F6F2]">{item.name}</p>
              <p className="tabular-nums mt-1 text-xs font-bold text-[#6E9BE0]">
                {item.price}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'store-admin') {
    const addDemoItem = () => {
      const nextId = Date.now();
      setStoreItems((prev) => [
        ...prev,
        { id: nextId, name: 'New Drop Tee', price: '৳790' },
      ]);
    };
    const removeItem = (id: number) => {
      setStoreItems((prev) => (prev.length > 1 ? prev.filter((x) => x.id !== id) : prev));
    };
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <p className="font-display text-sm font-bold text-[#F8F6F2]">
            Simple Owner Inventory
          </p>
          <button
            type="button"
            onClick={addDemoItem}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#6E9BE0] px-3 py-1.5 text-xs font-semibold text-[#1C2440] transition-colors hover:bg-[#82AAE8]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add item</span>
          </button>
        </div>
        <div className="mt-4 divide-y divide-[#9FB2D9]/12">
          {storeItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-[#F8F6F2]">{item.name}</p>
                <p className="tabular-nums text-xs text-[#9FB2D9]">{item.price}</p>
              </div>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label={`Remove ${item.name}`}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#9FB2D9] transition-colors hover:bg-[#1C2440] hover:text-[#E8900A]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'edtech-portal') {
    const courses = [
      { title: 'HSC Physics Batch A', detail: 'Lectures & live exam access' },
      { title: 'Higher Math Revision', detail: 'Chapter-wise problem sets' },
      { title: 'Chemistry Model Tests', detail: 'Weekly graded mock exams' },
    ];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#6E9BE0]" aria-hidden="true" />
            <p className="font-display text-sm font-bold text-[#F8F6F2]">
              Student Login Portal
            </p>
          </div>
          <span className="text-xs text-[#9FB2D9]">Enrolled courses</span>
        </div>
        <div className="mt-5 space-y-3">
          {courses.map((course) => (
            <div key={course.title} className="rounded-2xl bg-[#1C2440]/72 p-4">
              <p className="font-display text-sm font-bold text-[#F8F6F2]">
                {course.title}
              </p>
              <p className="mt-1 text-xs text-[#9FB2D9]">{course.detail}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'edtech-routine') {
    const schedule = [
      { day: 'Sun · Tue', time: '4:00 PM', subject: 'Physics Paper I' },
      { day: 'Mon · Wed', time: '5:30 PM', subject: 'Higher Math II' },
      { day: 'Thu', time: '6:00 PM', subject: 'Weekly Model Exam' },
    ];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[#6E9BE0]" aria-hidden="true" />
            <p className="font-display text-sm font-bold text-[#F8F6F2]">
              Class Routine &amp; Exams
            </p>
          </div>
          <span className="text-xs text-[#9FB2D9]">Central schedule</span>
        </div>
        <div className="mt-4 divide-y divide-[#9FB2D9]/12">
          {schedule.map((row) => (
            <div key={row.subject} className="flex items-center justify-between py-3.5 text-sm">
              <div>
                <p className="font-medium text-[#F8F6F2]">{row.subject}</p>
                <p className="text-xs text-[#9FB2D9]">{row.day}</p>
              </div>
              <span className="tabular-nums text-xs font-semibold text-[#6E9BE0]">
                {row.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'gym-plans') {
    const tiers: Array<{
      name: 'Basic' | 'Pro' | 'Elite';
      price: string;
      perk: string;
    }> = [
      { name: 'Basic', price: '৳1,500 / mo', perk: 'Full gym floor & locker access' },
      { name: 'Pro', price: '৳2,800 / mo', perk: 'Includes 4 personal coaching sessions' },
      { name: 'Elite', price: '৳4,500 / mo', perk: 'Dedicated trainer & custom meal plan' },
    ];
    return (
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <p className="font-display text-sm font-bold text-[#F8F6F2]">
          Membership Pricing
        </p>
        <div className="mt-4 space-y-2.5">
          {tiers.map((tier) => (
            <button
              key={tier.name}
              type="button"
              onClick={() => setPlanTier(tier.name)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3.5 text-left transition-colors ${
                planTier === tier.name
                  ? 'bg-[#1C2440] ring-1 ring-[#E8900A]/65'
                  : 'bg-[#1C2440]/50 hover:bg-[#1C2440]/80'
              }`}
            >
              <div>
                <p className="font-display text-sm font-bold text-[#F8F6F2]">
                  {tier.name}
                </p>
                <p className="text-xs text-[#9FB2D9]">{tier.perk}</p>
              </div>
              <span className="tabular-nums text-xs font-semibold text-[#E8900A]">
                {tier.price}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const slots = ['Mon · 7:00 AM', 'Tue · 6:00 PM', 'Thu · 7:30 PM'];
  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-[#9FB2D9]/14 pb-4">
        <p className="font-display text-sm font-bold text-[#F8F6F2]">
          Trainer Booking
        </p>
        <span className="text-xs text-[#E8900A]">Select slot</span>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {slots.map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => setBookedSlot(slot)}
            className={`cursor-pointer rounded-xl px-3 py-3 text-xs font-semibold transition-colors ${
              bookedSlot === slot
                ? 'bg-[#E8900A] text-[#1C2440]'
                : 'bg-[#1C2440]/70 text-[#F8F6F2] hover:bg-[#1C2440]'
            }`}
          >
            {slot}
          </button>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-2 text-xs text-[#9FB2D9]">
        <Check className="h-4 w-4 text-[#E8900A]" aria-hidden="true" />
        <span>Selected session: {bookedSlot}</span>
      </div>
    </div>
  );
}
