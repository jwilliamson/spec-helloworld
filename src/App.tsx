import { StatusMessage } from "./components/StatusMessage";

export function App() {
  return (
    <>
      <header>
        <h1>Meal Planner</h1>
      </header>
      <main>
        <StatusMessage message={null} />
      </main>
    </>
  );
}
