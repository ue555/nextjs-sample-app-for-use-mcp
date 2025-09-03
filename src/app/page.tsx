import TodoApp from '@/components/TodoApp';

export default function Home() {
  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      <div className="container mx-auto">
        <TodoApp />
      </div>
    </div>
  );
}
