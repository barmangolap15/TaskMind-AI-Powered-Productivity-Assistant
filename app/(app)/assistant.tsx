import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { askAI } from '../../services/ai';
import { createChat, fetchChats, fetchMessages, saveMessage } from '../../services/chat';
import { fetchTasksOnce } from '../../services/tasks';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function Assistant() {
  const { user } = useAuth();

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);

  const [chatId, setChatId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [chatList, setChatList] = useState<any[]>([]);

  const flatListRef = useRef<FlatList>(null);

  // ✅ Auto scroll
  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  // ✅ Load tasks
  useEffect(() => {
    if (!user) return;

    (async () => {
      const t = await fetchTasksOnce(user.uid);
      setTasks(
        t.map((x: any) => ({
          title: x.title,
          subtasks: x.subtasks || [],
        }))
      );
    })();
  }, [user]);

  // ✅ Ask AI
  async function onAsk() {
    if (!question.trim() || !user) return;

    let currentChatId = chatId;

    // ✅ Create chat if first message
    if (!currentChatId) {
      currentChatId = await createChat(user.uid, question);
      setChatId(currentChatId);
    }

    const text = question.trim();

    const userMessage: Omit<Message, 'id'> = {
      role: 'user',
      content: text,
    };

    setMessages((prev) => [...prev, { ...userMessage, id: Date.now().toString() }]);
    setQuestion('');
    setLoading(true);

    await saveMessage(user.uid, currentChatId, userMessage);

    try {
      const res = await askAI(text, tasks);

      const aiMessage: Omit<Message, 'id'> = {
        role: 'assistant',
        content: res || 'No response',
      };

      setMessages((prev) => [
        ...prev,
        { ...aiMessage, id: (Date.now() + 1).toString() },
      ]);

      await saveMessage(user.uid, currentChatId, aiMessage);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadChats() {
    if (!user) return;
    const data = await fetchChats(user.uid);
    setChatList(data);
    setShowHistory(true);
  }

  async function openChat(id: string) {
  if (!user) return;

  const msgs = await fetchMessages(user.uid, id);

  setMessages(
    msgs.map((m: any) => ({
      id: m.id,
      role: m.role as 'user' | 'assistant', // ✅ FIX
      content: m.content,
    }))
  );

  setChatId(id);
  setShowHistory(false);
}

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        {/* 🔥 HEADER */}
        <View className="flex-row items-center justify-between px-4 pt-4">
          <View>
            <Text className="text-2xl font-bold text-white">Assistant</Text>
            <Text className="text-slate-400 text-sm">
              Your smart task AI
            </Text>
          </View>

          <View className="flex-row gap-3">
            {/* New Chat */}
            <TouchableOpacity
              onPress={() => {
                setMessages([]);
                setChatId(null);
              }}
              className="bg-slate-800 px-3 py-2 rounded-lg"
            >
              <Text className="text-white text-sm">+ New</Text>
            </TouchableOpacity>

            {/* History */}
            <TouchableOpacity
              onPress={loadChats}
              className="bg-violet-600 px-3 py-2 rounded-lg"
            >
              <Text className="text-white text-sm">History</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 💬 CHAT */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              className={`mb-3 px-4 py-3 rounded-2xl max-w-[80%] ${
                item.role === 'user'
                  ? 'bg-violet-600 self-end'
                  : 'bg-slate-800 self-start'
              }`}
            >
              <Text className="text-white text-[15px] leading-5">
                {item.content}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <View className="mt-20 items-center">
              <Text className="text-slate-500 text-center">
                Ask anything about your tasks 🚀
              </Text>
            </View>
          }
        />

        {/* ⏳ Loading */}
        {loading && (
          <View className="px-4 mb-2">
            <ActivityIndicator color="#8b5cf6" />
          </View>
        )}

        {/* ✍️ INPUT */}
        <View className="flex-row items-center px-4 pb-4 pt-2 border-t border-slate-800">
          <TextInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask something..."
            placeholderTextColor="#94a3b8"
            className="flex-1 bg-slate-900 text-white px-4 py-3 rounded-2xl mr-2"
            onSubmitEditing={onAsk}
          />

          <TouchableOpacity
            onPress={onAsk}
            disabled={!question.trim() || loading}
            className={`px-4 py-3 rounded-2xl ${
              question.trim() && !loading
                ? 'bg-violet-600'
                : 'bg-slate-700'
            }`}
          >
            <Text className="text-white">Send</Text>
          </TouchableOpacity>
        </View>

        {/* 📜 HISTORY BOTTOM SHEET */}
        {showHistory && (
          <>
            {/* Overlay */}
            <TouchableOpacity
              className="absolute inset-0 bg-black/50"
              onPress={() => setShowHistory(false)}
            />

            {/* Sheet */}
            <View className="absolute bottom-0 left-0 right-0 bg-slate-900 rounded-t-3xl p-4 max-h-[65%]">
              {/* Handle */}
              <View className="w-12 h-1.5 bg-slate-700 rounded-full self-center mb-4" />

              <Text className="text-white text-lg font-semibold mb-3">
                Chat History
              </Text>

              <FlatList
                data={chatList}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => openChat(item.id)}
                    className="p-3 mb-2 bg-slate-800 rounded-xl"
                  >
                    <Text className="text-white font-medium">
                      {item.title || 'Untitled Chat'}
                    </Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <Text className="text-slate-500 text-center mt-10">
                    No chats yet
                  </Text>
                }
              />

              <TouchableOpacity
                onPress={() => setShowHistory(false)}
                className="mt-3 py-3 rounded-xl bg-slate-800"
              >
                <Text className="text-center text-white">Close</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}