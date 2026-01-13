import { useState, useRef, useEffect } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { format } from "date-fns";
import { enUS } from "date-fns/locale";
import {
  Trash2,
  Edit2,
  Volume2,
  VolumeX,
  Rocket,
  Sword,
  Activity,
  Skull,
  Shield,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  getTodos,
  addTodo,
  deleteTodo,
  toggleTodoStatus,
  updateTodoTitle,
} from "./api";
import type { Todo } from "./api";
import { Button, Input, Modal, ProgressBar, cn } from "./components/ui";
import { Starfield } from "./components/Starfield";
import { LightsaberCursor } from "./components/LightsaberCursor";
import { Intro } from "./components/Intro";

const queryClient = new QueryClient();

function TodoApp() {
  const [text, setText] = useState("");
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [showIntro, setShowIntro] = useState(true);
  const [isSithMode, setIsSithMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement>(null);

  const themeColor = isSithMode ? "text-red-500" : "text-teal-400";
  const borderColor = isSithMode ? "border-red-500" : "border-teal-500";

  const mobileContainerClass = "p-4 sm:p-12";

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
      if (isPlaying) audioRef.current.play().catch(() => {});
    }
  }, [volume, isSithMode]);

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } else {
        audioRef.current.play().catch((err) => {
          console.error(err);
          alert("Musiqa fayli topilmadi!");
        });
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleSide = () => {
    setIsSithMode(!isSithMode);
    setTimeout(() => {
      if (isPlaying && audioRef.current) audioRef.current.play();
    }, 100);
  };

  const playSound = (type: "on" | "off" | "delete" | "add") => {
    const audio = new Audio();
    switch (type) {
      case "add":
        audio.src = "/add.mp3";
        break;
      case "on":
        audio.src = "/on.mp3";
        break;
      case "off":
        audio.src = "/off.mp3";
        break;
      case "delete":
        audio.src = "/delete.mp3";
        break;
    }
    audio.volume = 0.5;
    audio.play().catch(() => {});
  };

  const triggerConfetti = () => {
    const colors = isSithMode
      ? ["#ef4444", "#b91c1c", "#ffffff"]
      : ["#ffe81f", "#2dd4bf", "#ffffff"];
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: colors,
    });
  };

  const qc = useQueryClient();
  const { data: todos = [], isLoading } = useQuery({
    queryKey: ["todos"],
    queryFn: getTodos,
  });

  const addMutation = useMutation({
    mutationFn: addTodo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["todos"] });
      setText("");
      playSound("add");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["todos"] });
      playSound("delete");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: toggleTodoStatus,
    onMutate: async (todoToToggle) => {
      const isNowCompleted = !todoToToggle.isCompleted;
      if (isNowCompleted) {
        triggerConfetti();
        playSound("on");
      } else {
        playSound("off");
      }
      await qc.cancelQueries({ queryKey: ["todos"] });
      const previousTodos = qc.getQueryData<Todo[]>(["todos"]);
      qc.setQueryData<Todo[]>(["todos"], (old) => {
        if (!old) return [];
        return old.map((t) =>
          t.id === todoToToggle.id ? { ...t, isCompleted: !t.isCompleted } : t
        );
      });
      return { previousTodos };
    },
    onError: (err, newTodo, context) => {
      if (context?.previousTodos)
        qc.setQueryData(["todos"], context.previousTodos);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["todos"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      updateTodoTitle(id, title),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["todos"] });
      setEditingTodo(null);
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addMutation.mutate(text);
  };

  const handleUpdateSave = () => {
    if (editingTodo && editTitle.trim()) {
      updateMutation.mutate({ id: editingTodo.id, title: editTitle });
    }
  };

  const total = todos.length;
  const completed = todos.filter((t) => t.isCompleted).length;
  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div
      className={cn(
        "min-h-screen relative overflow-x-hidden font-mono selection:text-black",
        isSithMode ? "selection:bg-red-500" : "selection:bg-teal-500"
      )}
    >
      {showIntro && <Intro onFinish={() => setShowIntro(false)} />}
      <Starfield isWarp={isPlaying} />

      <div className="hidden sm:block">
        <LightsaberCursor />
      </div>

      <audio
        ref={audioRef}
        src={isSithMode ? "/march.mp3" : "/theme.mp3"}
        loop
      />

      <div
        className={cn(
          "fixed top-4 right-4 z-50 flex items-center gap-2 sm:gap-3 bg-black/60 backdrop-blur-md p-2 sm:p-3 rounded-full border transition-colors duration-500 scale-90 sm:scale-100 origin-top-right",
          borderColor,
          isSithMode
            ? "shadow-[0_0_20px_#ef4444]"
            : "shadow-[0_0_20px_rgba(45,212,191,0.2)]"
        )}
      >
        <Button
          variant="ghost"
          onClick={toggleSide}
          className={cn(
            "h-8 w-8 p-0 border-0 hover:bg-transparent transition-all hover:scale-110",
            themeColor
          )}
        >
          {isSithMode ? <Skull size={20} /> : <Shield size={20} />}
        </Button>

        <div className="w-[1px] h-6 bg-gray-600/50 mx-1"></div>

        <div
          className={cn(
            "overflow-hidden transition-all duration-500 w-0 opacity-0 flex items-center",
            isPlaying && "w-16 sm:w-24 opacity-100"
          )}
        >
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className={cn(
              "w-full h-1 rounded-lg appearance-none cursor-pointer",
              isSithMode
                ? "bg-red-900 accent-red-500"
                : "bg-teal-900 accent-teal-400"
            )}
          />
        </div>

        <Button
          variant="ghost"
          onClick={toggleMusic}
          className={cn(
            "h-8 w-8 p-0 border-0 hover:bg-transparent",
            themeColor
          )}
        >
          {isPlaying ? <Activity className="animate-pulse" /> : <VolumeX />}
        </Button>
      </div>

      <div
        className={cn(
          "relative z-10 min-h-screen flex flex-col items-center transition-colors duration-700",
          mobileContainerClass
        )}
      >
        <div className="w-full max-w-2xl space-y-6 sm:space-y-8 animate-in fade-in zoom-in duration-700 mt-10 sm:mt-0">
          <div className="text-center space-y-2 sm:space-y-4">
            <h1
              className="text-4xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-100 via-white to-gray-400 tracking-tighter"
              style={{
                textShadow: isSithMode ? "0 0 30px red" : "0 0 30px #2dd4bf",
              }}
            >
              {isSithMode ? "DEATH STAR" : "HYPER"}{" "}
              <span className={isSithMode ? "text-red-600" : "text-teal-400"}>
                TODO
              </span>
            </h1>
            <p
              className={cn(
                "tracking-[0.2em] sm:tracking-[0.3em] text-[10px] sm:text-xs uppercase border-b inline-block pb-2 transition-colors",
                isSithMode
                  ? "text-red-400/80 border-red-500/20"
                  : "text-teal-400/80 border-teal-500/20"
              )}
            >
              Allegiance:{" "}
              <span className="font-bold">
                {isSithMode ? "SITH ORDER" : "JEDI ORDER"}
              </span>
            </p>
          </div>

          <div
            className={cn(
              "bg-black/40 backdrop-blur-sm border p-4 sm:p-6 rounded-2xl relative overflow-hidden group transition-colors duration-500",
              isSithMode ? "border-red-500/20" : "border-teal-500/20"
            )}
          >
            <div
              className={cn(
                "flex justify-between text-xs uppercase tracking-widest mb-2",
                themeColor
              )}
            >
              <span>{isSithMode ? "Conquest" : "Progress"}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 w-full bg-gray-900 rounded-full overflow-hidden">
              <div
                className={cn(
                  "h-full transition-all duration-700 ease-out relative",
                  isSithMode ? "bg-red-600" : "bg-teal-400"
                )}
                style={{
                  width: `${progress}%`,
                  boxShadow: isSithMode ? "0 0 20px red" : "0 0 20px #2dd4bf",
                }}
              />
            </div>
          </div>

          <form onSubmit={handleAdd} className="flex gap-2 sm:gap-4">
            <div className="relative flex-1 group">
              <div
                className={cn(
                  "absolute -inset-0.5 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-500 bg-gradient-to-r",
                  isSithMode
                    ? "from-red-600 to-orange-600"
                    : "from-teal-500 to-blue-600"
                )}
              ></div>
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={isSithMode ? "New Command..." : "New Protocol..."}
                className={cn(
                  "relative sm:min-w-[250px] min-w-[150px] px-4 bg-black h-12 sm:h-14 border-none transition-colors text-sm sm:text-base",
                  isSithMode
                    ? "text-red-100 placeholder:text-red-900"
                    : "text-teal-100 placeholder:text-teal-800"
                )}
              />
            </div>
            <Button
              type="button"
              onClick={handleAdd}
              disabled={addMutation.isPending}
              className={cn(
                "h-12 sm:h-14 px-4 sm:px-8 text-black font-bold border-none transition-all duration-300",
                isSithMode
                  ? "bg-red-600 hover:bg-red-500 shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                  : "bg-teal-500 hover:bg-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.5)]"
              )}
            >
              {isSithMode ? (
                <Skull size={20} className="sm:w-6 sm:h-6" />
              ) : (
                <Rocket size={20} className="sm:w-6 sm:h-6" />
              )}
            </Button>
          </form>

          <div className="space-y-3 sm:space-y-4 pb-20">
            {isLoading ? (
              <div className="flex justify-center py-10">
                <div
                  className={cn(
                    "w-8 h-8 border-4 border-t-transparent rounded-full animate-spin",
                    borderColor
                  )}
                ></div>
              </div>
            ) : todos.length === 0 ? (
              <div
                className={cn(
                  "text-center py-10 sm:py-16 border border-dashed rounded-2xl bg-black/20 backdrop-blur-sm",
                  isSithMode ? "border-red-900/50" : "border-teal-900/50"
                )}
              >
                <p
                  className={cn(
                    "uppercase tracking-widest text-xs sm:text-sm",
                    isSithMode ? "text-red-700" : "text-teal-700"
                  )}
                >
                  {isSithMode ? "Galaxy Conquered" : "No active directives"}
                </p>
              </div>
            ) : (
              todos.map((todo) => (
                <div
                  key={todo.id}
                  className={cn(
                    "group relative p-4 sm:p-5 bg-black/60 backdrop-blur-md border border-white/5 rounded-xl transition-all duration-300",
                    isSithMode
                      ? "hover:border-red-500/50"
                      : "hover:border-teal-500/50",
                    todo.isCompleted &&
                      "opacity-50 grayscale border-transparent bg-black/30"
                  )}
                >
                  <div className="flex items-start gap-3 sm:gap-5">
                    <button
                      onClick={() => toggleMutation.mutate(todo)}
                      className="shrink-0 mt-1"
                    >
                      {todo.isCompleted ? (
                        <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-gray-600 bg-gray-800 flex items-center justify-center">
                          <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                        </div>
                      ) : (
                        <div
                          className={cn(
                            "w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 animate-pulse transition-colors",
                            isSithMode
                              ? "border-red-500 shadow-[0_0_10px_red]"
                              : "border-teal-500 shadow-[0_0_10px_#2dd4bf]"
                          )}
                        ></div>
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      {" "}
                      <h3
                        className={cn(
                          "text-base sm:text-lg font-bold transition-all break-words leading-tight", // break-words uzun so'zni sindiradi
                          todo.isCompleted
                            ? "text-gray-500 line-through"
                            : "text-gray-100"
                        )}
                      >
                        {todo.title}
                      </h3>
                      <div
                        className={cn(
                          "flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[10px] uppercase tracking-wider font-bold",
                          isSithMode ? "text-red-700" : "text-teal-600/70"
                        )}
                      >
                        <span className="flex items-center gap-1 opacity-80">
                          <span>LOG:</span>
                          {format(todo.createdAt, "dd MMM HH:mm", {
                            locale: enUS,
                          })}
                        </span>

                        {todo.updatedAt && (
                          <span
                            className={cn(
                              "flex items-center gap-1 border-l pl-3 transition-colors",
                              isSithMode
                                ? "text-orange-500 border-red-800"
                                : "text-yellow-400 border-teal-800"
                            )}
                          >
                            <Edit2 size={10} />
                            <span>
                              UPDATED:{" "}
                              {format(todo.updatedAt, "HH:mm", {
                                locale: enUS,
                              })}
                            </span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setEditingTodo(todo);
                          setEditTitle(todo.title);
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Edit2 size={16} />
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => deleteMutation.mutate(todo.id)}
                        className="h-8 w-8 p-0"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        isOpen={!!editingTodo}
        onClose={() => setEditingTodo(null)}
        title="Update Order"
      >
        <div className="space-y-6">
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            autoFocus
            className={cn(
              "relative px-4 bg-black border-none",
              isSithMode ? "text-red-100" : "text-teal-100"
            )}
          />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditingTodo(null)}>
              Abort
            </Button>
            <Button
              onClick={handleUpdateSave}
              disabled={updateMutation.isPending}
              className={cn(
                "border-none text-black",
                isSithMode
                  ? "bg-red-600 hover:bg-red-500"
                  : "bg-teal-600 hover:bg-teal-500"
              )}
            >
              <Sword size={16} className="mr-2" />
              Overwrite
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TodoApp />
    </QueryClientProvider>
  );
}
