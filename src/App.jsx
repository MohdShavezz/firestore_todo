import React, { useEffect, useState } from 'react';
import { db } from './firebase';
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState('');
  const [id, setId] = useState(null);

  const getTodos = async () => {
    const data = await getDocs(collection(db, 'todos'));
    setTodos(data.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => {
    getTodos();
  }, []);

  const submit = async e => {
    e.preventDefault();
    if (!text) return;

    if (id) {
      await updateDoc(doc(db, 'todos', id), { text });
      setId(null);
    } else {
      await addDoc(collection(db, 'todos'), { text, createdAt: serverTimestamp() });
    }

    setText('');
    getTodos();
  };

  const edit = t => {
    setText(t.text);
    setId(t.id);
  };

  const remove = async id => {
    await deleteDoc(doc(db, 'todos', id));
    getTodos();
  };

  return (
    <div>
      <h1>Todo App</h1>

      <form onSubmit={submit}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Enter todo"
        />
        <button>{id ? 'Update' : 'Add'}</button>
      </form>

      {todos.map(t => (
        <div key={t.id}>
          <span>{t.text}</span>

          <button onClick={() => edit(t)}>Edit</button>

          <button onClick={() => remove(t.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}