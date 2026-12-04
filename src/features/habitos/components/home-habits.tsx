import Link from "next/link";
import { getHabitsForHome } from "@/features/habitos/queries";
import { HabitCheckin } from "@/features/habitos/components/habit-actions";

export async function HomeHabits() {
  const { habits, today } = await getHabitsForHome();
  return (
    <section className="home-block" aria-labelledby="home-habits-title">
      <div className="home-block-heading">
        <h2 id="home-habits-title">Hábitos de hoje</h2>
        <Link href="/habitos">Ver hábitos</Link>
      </div>
      {habits.length === 0 ? (
        <p>
          <Link href="/habitos/novo">Criar primeiro hábito</Link>
        </p>
      ) : (
        <ul className="task-list">
          {habits.map((habit) => (
            <li className="task-item" key={habit.id}>
              <p className="task-title task-item-content">{habit.title}</p>
              <HabitCheckin
                habitId={habit.id}
                day={today}
                checked={habit.checked}
                title={habit.title}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
