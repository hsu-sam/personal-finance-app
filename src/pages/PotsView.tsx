import { Button } from "../ui/Button";

export default function PotsView() {
  return (
    <div className="flex flex-col gap-400">
      <header className="flex items-center justify-between">
        <h1 className="text-preset-1">Pots</h1>
        <Button>+ Add New Pot</Button>
      </header>

      <div className="h-screen w-full bg-army-green"></div>
    </div>
  );
}
