import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { breakdownTask, parseTaskSentence } from '../../services/ai';
import {
  addSubtasks,
  createTask,
  deleteTask,
  Priority,
  subscribeToTasks,
  Task,
  toggleSubtask,
  updateTask,
} from '../../services/tasks';

export default function Home() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // natural language sentence input
  const [sentence, setSentence] = useState('');
  const [creating, setCreating] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDetails, setEditDetails] = useState('');
  const [editPriority, setEditPriority] = useState<Priority | null>('low');
  const [editLoading, setEditLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/signin');
      return;
    }

    if (user) {
      setLoadingTasks(true);
      const unsub = subscribeToTasks(user.uid, (t: Task[]) => {
        setTasks(t);
        setLoadingTasks(false);
      });
      return unsub;
    }
  }, [user, authLoading]);

  async function onCreate() {
    if (!user) return;
    if (!sentence.trim()) return;
    setCreating(true);
    try {
  const parsed = await parseTaskSentence(sentence.trim());
  // Pass parsed.priority as-is (may be null) and let Firestore store exactly these fields.
  console.log("📦 PARSED TASK BEFORE SAVE:", parsed);

  await createTask(user.uid, parsed.title, parsed.priority as Priority | null, parsed.date ?? null, parsed.time ?? null);
      setSentence('');
    } catch (e: any) {
      console.warn('Create task failed', e?.message || e);
    } finally {
      setCreating(false);
    }
  }

  async function onStartEdit(item: Task) {
    setEditingId(item.id);
    setEditTitle(item.title);
  setEditDetails(item.details || '');
  setEditPriority((item.priority as Priority) ?? null);
  }

  function onCancelEdit() {
    setEditingId(null);
    setEditTitle('');
  setEditDetails('');
  setEditPriority(null);
  }

  async function onSaveEdit(id: string) {
    if (!id) return;
    if (!editTitle.trim()) return;
    setEditLoading(true);
    try {
      await updateTask(id, { title: editTitle, details: editDetails, priority: editPriority });
      onCancelEdit();
    } catch (e: any) {
      console.warn('Update task failed', e?.message || e);
    } finally {
      setEditLoading(false);
    }
  }

  function confirmDelete(id: string) {
    Alert.alert('Delete task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(id) },
    ]);
  }

  async function onDelete(id: string) {
    setDeletingId(id);
    try {
      await deleteTask(id);
    } catch (e: any) {
      console.warn('Delete failed', e?.message || e);
    } finally {
      setDeletingId(null);
    }
  }

  function formatDate(date: string | null | undefined) {
    if (!date) return 'No date';
    const d = new Date(date);
    return d.toDateString(); // e.g. Wed Mar 17 2026
  }

  function formatTime(time: string | null | undefined) {
    if (!time) return '--:--';

    const [h, m] = time.split(':');
    let hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';

    if (hour > 12) hour -= 12;
    if (hour === 0) hour = 12;

    return `${hour}:${m} ${ampm}`;
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-slate-950 px-4 pt-6">

      {/* Header */}
      <Text className="text-3xl font-bold text-white mb-1">Tasks</Text>
      <Text className="text-slate-400 mb-6">Manage your daily work</Text>

      {/* Input */}
      <View className="flex-row items-center bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 mb-3">
        <Ionicons name="create-outline" size={20} color="#94a3b8" />
        <TextInput
          placeholder="e.g. Finish React project tomorrow evening"
          placeholderTextColor="#94a3b8"
          value={sentence}
          onChangeText={setSentence}
          className="ml-3 flex-1 text-white"
        />
      </View>

      {/* Add Button */}
      <TouchableOpacity
        disabled={creating || !sentence.trim()}
        onPress={onCreate}
        className={`w-full py-4 rounded-xl items-center mb-6 ${
          !creating && sentence.trim() ? 'bg-violet-600' : 'bg-slate-800'
        }`}
      >
        {creating ? (
          <ActivityIndicator color="white" />
        ) : (
          <View className="flex-row items-center">
            <Ionicons name="add-circle-outline" size={20} color="white" />
            <Text className="text-white ml-2 font-semibold">Add Task</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Task List */}
      <Text className="text-lg font-semibold text-white mb-3">Your Tasks</Text>

      {loadingTasks ? (
        <ActivityIndicator color="white" />
      ) : tasks.length === 0 ? (
        <Text className="text-slate-400 text-center mt-10">No tasks yet</Text>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-3">

              {editingId === item.id ? (
                <View>
                  <TextInput
                    value={editTitle}
                    onChangeText={setEditTitle}
                    placeholder="Task title"
                    placeholderTextColor="#94a3b8"
                    className="bg-slate-800 text-white p-3 rounded-lg mb-2"
                  />

                  <TextInput
                    value={editDetails}
                    onChangeText={setEditDetails}
                    placeholder="Details"
                    placeholderTextColor="#94a3b8"
                    multiline
                    className="bg-slate-800 text-white p-3 rounded-lg mb-3"
                  />

                  {/* Priority */}
                  <View className="flex-row mb-3">
                    {(['low', 'medium', 'high'] as Priority[]).map((p) => (
                      <TouchableOpacity
                        key={p}
                        onPress={() => setEditPriority(p)}
                        className={`px-4 py-2 mr-2 rounded-full ${
                          editPriority === p
                            ? p === 'high'
                              ? 'bg-red-500'
                              : p === 'medium'
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                            : 'bg-slate-700'
                        }`}
                      >
                        <Text className="text-white capitalize">{p}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Actions */}
                  <View className="flex-row">
                    <TouchableOpacity
                      onPress={() => onSaveEdit(item.id)}
                      className="flex-row items-center bg-green-600 px-4 py-2 rounded-lg mr-2"
                    >
                      <Ionicons name="checkmark" size={18} color="white" />
                      <Text className="text-white ml-1">Save</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={onCancelEdit}
                      className="flex-row items-center bg-slate-700 px-4 py-2 rounded-lg"
                    >
                      <Ionicons name="close" size={18} color="white" />
                      <Text className="text-white ml-1">Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View>

                  {/* Title */}
                  <View className="flex-row justify-between items-center">
                    <Text className="text-lg font-semibold text-white flex-1">
                      {item.title}
                    </Text>
                    <Ionicons name="time-outline" size={18} color="#94a3b8" />
                  </View>

                  {/* Date & Time */}
                  <View className="flex-row justify-between mt-2">
                    <View className="flex-row items-center">
                      <Ionicons name="calendar-outline" size={14} color="#94a3b8" />
                      <Text className="text-slate-400 ml-1 text-sm">
                        {formatDate(item.date)}
                      </Text>
                    </View>

                    <View className="flex-row items-center">
                      <Ionicons name="time-outline" size={14} color="#94a3b8" />
                      <Text className="text-slate-400 ml-1 text-sm">
                        {formatTime(item.time)}
                      </Text>
                    </View>
                  </View>

                  {/* Priority */}
                  {item.priority && (
                    <View
                      className={`mt-3 self-start px-3 py-1 rounded-full ${
                        item.priority === 'high'
                          ? 'bg-red-500'
                          : item.priority === 'medium'
                          ? 'bg-yellow-500'
                          : 'bg-green-500'
                      }`}
                    >
                      <Text className="text-white text-xs uppercase">
                        {item.priority}
                      </Text>
                    </View>
                  )}

                  {/* Details */}
                  {item.details ? (
                    <Text className="text-slate-300 mt-3">{item.details}</Text>
                  ) : null}

                  {/* Subtasks (if any) */}
                  {item.subtasks && item.subtasks.length > 0 ? (
                    <View className="mt-3">
                      <Text className="text-slate-400 mb-2">Subtasks</Text>
                      {item.subtasks.map((s, idx) => (
                        <TouchableOpacity
                          key={idx}
                          onPress={async () => {
                            try {
                              await toggleSubtask(item.id, idx, item.subtasks || []);
                            } catch (err) {
                              console.warn('toggleSubtask failed', err);
                            }
                          }}
                          className="flex-row items-center bg-slate-800 px-3 py-2 rounded-lg mb-2"
                        >
                          <View
                            className={`w-4 h-4 mr-3 rounded-sm ${s.done ? 'bg-green-500' : 'bg-transparent border border-slate-700'}`}
                          />
                          <View className="flex-1">
                            <Text className={`text-white ${s.done ? 'line-through text-slate-400' : ''}`}>{s.title}</Text>
                            <Text className="text-slate-400 text-xs">{s.date ? formatDate(s.date) : ''} {s.time ? ` • ${formatTime(s.time)}` : ''}</Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : null}

                  {/* Actions */}
                  <View className="flex-row justify-between mt-4">

                    {/* AI Breakdown - save as nested subtasks on parent task */}
                    <TouchableOpacity
                      onPress={async () => {
                        if (!user) return;

                        try {
                          const subtasks = await breakdownTask(item.title);

                          Alert.alert(
                            'AI Breakdown',
                            `Create ${subtasks.length} subtasks inside this task?`,
                            [
                              { text: 'Cancel', style: 'cancel' },
                              {
                                text: 'Create',
                                onPress: async () => {
                                  try {
                                    // write subtasks array to the existing task document
                                    await addSubtasks(item.id, subtasks);
                                  } catch (err) {
                                    console.warn('Failed to add subtasks', err);
                                  }
                                },
                              },
                            ]
                          );
                        } catch (e) {
                          console.warn('Breakdown failed', e);
                        }
                      }}
                      className="flex-row items-center bg-violet-600 px-3 py-2 rounded-lg"
                    >
                      <Text className="text-white text-xs">✨ Break</Text>
                    </TouchableOpacity>

                    {/* Existing actions */}
                    <View className="flex-row">
                      <TouchableOpacity
                        onPress={() => onStartEdit(item)}
                        className="mr-4"
                      >
                        <Ionicons name="create-outline" size={20} color="#a78bfa" />
                      </TouchableOpacity>

                      <TouchableOpacity onPress={() => confirmDelete(item.id)}>
                        {deletingId === item.id ? (
                          <ActivityIndicator color="red" />
                        ) : (
                          <Ionicons name="trash-outline" size={20} color="#f87171" />
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                </View>
              )}
            </View>
          )}
        />
      )}
        {/* Floating Assistant Button */}
        <TouchableOpacity
          onPress={() => router.push({ pathname: '/assistant' } as any)}
          className="absolute right-6 bottom-8 bg-violet-600 w-14 h-14 rounded-full items-center justify-center shadow-lg"
        >
          <Ionicons name="chatbubble-ellipses" size={22} color="white" />
        </TouchableOpacity>
    </SafeAreaView>
  );
}