import { CreateRoomForm } from '@/components/home/create-room-form';
import { JoinRoomForm } from '@/components/home/join-room-form';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted p-4">
      <main className="flex flex-col items-center gap-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">吃什麼？</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            選擇障礙終結者 - 讓轉盤決定今天吃什麼！
          </p>
        </div>

        <div className="flex w-full max-w-2xl flex-col gap-6 md:flex-row md:gap-8">
          <CreateRoomForm />
          <div className="flex items-center justify-center">
            <div className="hidden h-full w-px bg-border md:block" />
            <span className="text-muted-foreground md:hidden">或</span>
          </div>
          <JoinRoomForm />
        </div>
      </main>
    </div>
  );
}
