import { motion } from "framer-motion";
import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calendar,
  Clock,
  Target,
  AlertCircle, 
  CheckCircle,
  Heart,
  Zap,
  Brain,
  Utensils,
  Dumbbell,
  Moon,
  Sun,
  Coffee,
  Apple,
  Activity,
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Check,
  X,
  Sparkles,
  MessageSquare,
  BookOpen,
  Lightbulb
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { schedulerApiService, Task, DietPlan } from "@/services/schedulerApi";

const SmartScheduler = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<'scheduler' | 'diet' | 'advisor'>('scheduler');
  const [newTask, setNewTask] = useState<Partial<Task>>({});
  const [showAddTask, setShowAddTask] = useState(false);
  const [aiMessage, setAiMessage] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // Test backend connection on mount
  useEffect(() => {
    const testBackend = async () => {
      try {
        const connected = await schedulerApiService.testConnection();
        setBackendConnected(connected);
        if (!connected) {
          console.log('Backend connection test failed, but continuing with local features');
          // Don't show error immediately, let user try features first
        }
      } catch (error) {
        console.error('Backend connection test failed:', error);
        setBackendConnected(false);
        // Don't show error immediately, let user try features first
      }
    };

    testBackend();
  }, []);

  // Load sample tasks
  useEffect(() => {
    const sampleTasks: Task[] = [
      {
        id: '1',
        title: 'Morning Yoga',
        description: '15 minutes of sun salutations',
        type: 'exercise',
        scheduledTime: '07:00',
        completed: false,
        priority: 'high',
        category: 'Morning Routine'
      },
      {
        id: '2',
        title: 'Healthy Breakfast',
        description: 'Oatmeal with fruits and nuts',
        type: 'diet',
        scheduledTime: '08:00',
        completed: true,
        priority: 'high',
        category: 'Nutrition'
      },
      {
        id: '3',
        title: 'Evening Walk',
        description: '30 minutes walk in the park',
        type: 'exercise',
        scheduledTime: '18:00',
        completed: false,
        priority: 'medium',
        category: 'Exercise'
      }
    ];
    setTasks(sampleTasks);
  }, []);

  const handleAddTask = () => {
    if (!newTask.title || !newTask.scheduledTime) {
      setError('Please fill in title and time');
      return;
    }

    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title!,
      description: newTask.description || '',
      type: newTask.type || 'other',
      scheduledTime: newTask.scheduledTime!,
      completed: false,
      priority: newTask.priority || 'medium',
      category: newTask.category || 'General'
    };

    setTasks([...tasks, task]);
    setNewTask({});
    setShowAddTask(false);
    setSuccess('Task added successfully!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, completed: !task.completed } : task
    ));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(task => task.id !== taskId));
    setSuccess('Task deleted successfully!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleGenerateDietPlan = async () => {
    if (!user?.uid) {
      setError('Please log in to generate diet plans');
      return;
    }

    setIsLoading(true);
    setError(null); // Clear any previous errors
    try {
      const dietPlan = await schedulerApiService.generateDietPlan(
        user.uid,
        'vegetarian, low-carb',
        'weight loss'
      );
      setDietPlans([...dietPlans, dietPlan]);
      setSuccess('Diet plan generated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Failed to generate diet plan:', error);
      setError('Failed to generate diet plan. Backend may not be running. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChatWithAI = async () => {
    if (!aiMessage.trim()) {
      setError('Please enter a message');
      return;
    }

    setIsGenerating(true);
    setError(null); // Clear any previous errors
    try {
      const response = await schedulerApiService.chatWithAI({ message: aiMessage });
      setAiResponse(response.response);
      setAiMessage('');
    } catch (error) {
      console.error('Chat failed:', error);
      setError('Failed to get AI response. Backend may not be running. Please try again later.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'exercise': return <Dumbbell className="w-4 h-4" />;
      case 'diet': return <Apple className="w-4 h-4" />;
      case 'wellness': return <Heart className="w-4 h-4" />;
      case 'medical': return <Target className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <div className="min-h-screen p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-4xl font-bold neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
              Smart Health Scheduler
            </h1>
            <p className="text-muted-foreground">AI-powered health planning and wellness advisor</p>
          </motion.div>
          <div className="flex gap-2">
            <Link to="/dashboard">
              <Button variant="outline" className="backdrop-blur-sm">
                Dashboard
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" className="backdrop-blur-sm">
                Home
              </Button>
            </Link>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span className="text-red-700">{error}</span>
            </div>
          </motion.div>
        )}

        {/* Success Display */}
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-green-700">{success}</span>
            </div>
          </motion.div>
        )}

        {/* Backend Status - Only show if there's an actual error */}
        {backendConnected === false && error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span className="text-red-700">Backend server not connected</span>
              <Button 
                size="sm" 
                variant="outline" 
                className="ml-2"
                onClick={async () => {
                  const connected = await schedulerApiService.testConnection();
                  setBackendConnected(connected);
                  if (connected) {
                        setError(null);
                        setSuccess('Backend connection restored!');
                        setTimeout(() => setSuccess(null), 3000);
                      }
                }}
              >
                Retry
              </Button>
            </div>
          </motion.div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8">
          <Button
            variant={activeTab === 'scheduler' ? 'default' : 'outline'}
            onClick={() => setActiveTab('scheduler')}
            className="flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            Task Scheduler
          </Button>
          <Button
            variant={activeTab === 'diet' ? 'default' : 'outline'}
            onClick={() => setActiveTab('diet')}
            className="flex items-center gap-2"
            disabled={backendConnected === false}
          >
            <Utensils className="w-4 h-4" />
            Diet Planner {backendConnected === false && <span className="text-xs">(Backend Required)</span>}
          </Button>
          <Button
            variant={activeTab === 'advisor' ? 'default' : 'outline'}
            onClick={() => setActiveTab('advisor')}
            className="flex items-center gap-2"
            disabled={backendConnected === false}
          >
            <Brain className="w-4 h-4" />
            AI Advisor {backendConnected === false && <span className="text-xs">(Backend Required)</span>}
          </Button>
        </div>

        {/* Main Content */}
        {activeTab === 'scheduler' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Task Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-1"
            >
              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-foreground">Today's Progress</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">
                      {completedTasks}/{totalTasks}
                    </div>
                    <div className="text-sm text-muted-foreground">Tasks Completed</div>
                  </div>
                  <Progress value={completionRate} className="w-full" />
                  <div className="text-center text-sm text-muted-foreground">
                    {completionRate.toFixed(0)}% Complete
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-secondary/20 mt-4">
                <CardHeader>
                  <CardTitle className="text-foreground">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    onClick={() => setShowAddTask(true)}
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Task
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setActiveTab('diet')}
                    className="w-full justify-start"
                  >
                    <Utensils className="w-4 h-4 mr-2" />
                    Generate Diet Plan
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setActiveTab('advisor')}
                    className="w-full justify-start"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Ask AI Advisor
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Task List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2"
            >
              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-foreground">Today's Tasks</CardTitle>
                    <Button onClick={() => setShowAddTask(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Task
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {tasks.map((task) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={`flex items-center gap-4 p-4 rounded-lg border ${
                          task.completed 
                            ? 'bg-green-500/5 border-green-500/20' 
                            : 'bg-muted/5 border-muted/20'
                        }`}
                      >
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleToggleTask(task.id)}
                          className="p-1"
                        >
                          {task.completed ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <div className="w-4 h-4 border-2 border-muted-foreground rounded" />
                          )}
                        </Button>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            {getTaskIcon(task.type)}
                            <h4 className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                              {task.title}
                            </h4>
                            <Badge 
                              variant="outline" 
                              className={`${getPriorityColor(task.priority)} text-white text-xs`}
                            >
                              {task.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{task.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {task.scheduledTime}
                            </div>
                            <div className="flex items-center gap-1">
                              <Target className="w-3 h-3" />
                              {task.category}
                            </div>
                          </div>
                        </div>
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteTask(task.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Diet Planner Tab */}
        {activeTab === 'diet' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-foreground">AI Diet Planner</CardTitle>
                <CardDescription>Generate personalized diet plans based on your goals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-6">
                  <Button 
                    onClick={handleGenerateDietPlan}
                    disabled={isLoading}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {isLoading ? (
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    Generate Diet Plan
                  </Button>
                </div>

                <div className="space-y-4">
                  {dietPlans.map((plan) => (
                    <Card key={plan.id} className="border-secondary/20">
                      <CardHeader>
                        <CardTitle className="text-lg">{plan.name}</CardTitle>
                        <CardDescription>{plan.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-semibold mb-2">Breakfast</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {plan.meals.breakfast.map((item, index) => (
                                <li key={index}>• {item}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-semibold mb-2">Lunch</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {plan.meals.lunch.map((item, index) => (
                                <li key={index}>• {item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* AI Advisor Tab */}
        {activeTab === 'advisor' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-foreground">AI Health Advisor</CardTitle>
                <CardDescription>Ask questions about health, fitness, nutrition, and wellness</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Textarea
                      ref={messageRef}
                      placeholder="Ask me anything about health, fitness, nutrition, or wellness..."
                      value={aiMessage}
                      onChange={(e) => setAiMessage(e.target.value)}
                      className="flex-1"
                      rows={3}
                    />
                    <Button 
                      onClick={handleChatWithAI}
                      disabled={isGenerating || !aiMessage.trim()}
                      className="self-end"
                    >
                      {isGenerating ? (
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      ) : (
                        <MessageSquare className="w-4 h-4" />
                      )}
                    </Button>
                  </div>

                  {aiResponse && (
                    <Card className="border-secondary/20">
                      <CardContent className="pt-4">
                        <div className="flex items-start gap-2">
                          <Brain className="w-5 h-5 text-primary mt-1" />
                          <div className="flex-1">
                            <h4 className="font-semibold mb-2">AI Response:</h4>
                            <p className="text-muted-foreground whitespace-pre-wrap">{aiResponse}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Add Task Modal */}
        {showAddTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-background p-6 rounded-lg w-full max-w-md"
            >
              <h3 className="text-lg font-semibold mb-4">Add New Task</h3>
              <div className="space-y-4">
                <Input
                  placeholder="Task title"
                  value={newTask.title || ''}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                />
                <Textarea
                  placeholder="Task description"
                  value={newTask.description || ''}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="time"
                    value={newTask.scheduledTime || ''}
                    onChange={(e) => setNewTask({ ...newTask, scheduledTime: e.target.value })}
                  />
                  <select
                    className="px-3 py-2 border rounded-md"
                    value={newTask.type || 'other'}
                    onChange={(e) => setNewTask({ ...newTask, type: e.target.value as any })}
                  >
                    <option value="exercise">Exercise</option>
                    <option value="diet">Diet</option>
                    <option value="wellness">Wellness</option>
                    <option value="medical">Medical</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAddTask} className="flex-1">
                    Add Task
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowAddTask(false);
                      setNewTask({});
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SmartScheduler;
