'use client';

import { useState } from 'react';
import { useTodos } from '@/hooks/useTodos';
import { TodoFilter } from '@/types/todo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Edit2, Save, X } from 'lucide-react';

export default function TodoApp() {
  const [newTodoText, setNewTodoText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const { 
    todos, 
    filter, 
    stats, 
    addTodo, 
    toggleTodo, 
    deleteTodo, 
    editTodo, 
    clearCompleted, 
    setFilter 
  } = useTodos();

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTodoText.trim()) {
      addTodo(newTodoText);
      setNewTodoText('');
    }
  };

  const handleEditStart = (id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const handleEditSave = (id: string) => {
    if (editText.trim()) {
      editTodo(id, editText);
    }
    setEditingId(null);
    setEditText('');
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditText('');
  };

  const filterButtons: { key: TodoFilter; label: string }[] = [
    { key: 'all', label: 'すべて' },
    { key: 'active', label: 'アクティブ' },
    { key: 'completed', label: '完了' }
  ];

  return (
    <Card className="w-full max-w-2xl mx-auto bg-white border border-gray-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-black text-center">TODO アプリ</CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        <form onSubmit={handleAddTodo}>
          <div className="flex gap-2">
            <Input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="新しいタスクを入力..."
              className="flex-1 border-gray-300 text-black placeholder:text-gray-500"
            />
            <Button 
              type="submit" 
              className="bg-gray-100 hover:bg-gray-200 text-black border border-gray-300"
            >
              追加
            </Button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2 justify-center">
          {filterButtons.map(({ key, label }) => (
            <Button
              key={key}
              variant={filter === key ? "default" : "outline"}
              onClick={() => setFilter(key)}
              className={filter === key 
                ? "bg-gray-800 text-white hover:bg-gray-700" 
                : "bg-white text-black border-gray-300 hover:bg-gray-50"
              }
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="text-center text-sm text-gray-600">
          {stats.total}件のタスク（アクティブ: {stats.active}件、完了: {stats.completed}件）
        </div>

        <div className="space-y-2">
          {todos.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              {filter === 'all' && 'タスクがありません'}
              {filter === 'active' && 'アクティブなタスクがありません'}
              {filter === 'completed' && '完了したタスクがありません'}
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`flex items-center gap-3 p-3 border border-gray-200 rounded-lg ${
                  todo.completed
                    ? 'bg-gray-50'
                    : 'bg-gray-50'
                }`}
              >
                <Checkbox
                  id={`todo-${todo.id}`}
                  checked={todo.completed}
                  onCheckedChange={() => toggleTodo(todo.id)}
                />

                {editingId === todo.id ? (
                  <div className="flex-1 flex gap-2">
                    <Input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="flex-1 border-gray-300 text-black"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleEditSave(todo.id);
                        if (e.key === 'Escape') handleEditCancel();
                      }}
                      autoFocus
                    />
                    <Button
                      onClick={() => handleEditSave(todo.id)}
                      size="sm"
                      className="bg-gray-100 hover:bg-gray-200 text-black border border-gray-300"
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={handleEditCancel}
                      size="sm"
                      variant="outline"
                      className="bg-white text-black border-gray-300 hover:bg-gray-50"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <label
                      htmlFor={`todo-${todo.id}`}
                      className={`flex-1 cursor-pointer ${
                        todo.completed
                          ? 'line-through text-gray-500'
                          : 'text-black'
                      }`}
                    >
                      {todo.text}
                    </label>
                    <Button
                      onClick={() => handleEditStart(todo.id, todo.text)}
                      size="icon"
                      variant="ghost"
                      className="text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      onClick={() => deleteTodo(todo.id)}
                      size="icon"
                      variant="ghost"
                      className="text-gray-600 hover:text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            ))
          )}
        </div>

        {stats.completed > 0 && (
          <div className="text-center">
            <Button
              onClick={clearCompleted}
              variant="outline"
              className="bg-white text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
            >
              完了済みタスクを削除
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}