// commandProcessor.js - Utility functions for processing voice commands and managing tasks

// Process command and perform appropriate action
export const processCommand = (commandText, tasks, setTasks, navigate, setNewTask, setDueDate) => {
    const lowerCommand = commandText.toLowerCase();
    
    const containsAll = (command, words) => words.every(word => command.includes(word));
  
    // Navigation commands
    if (containsAll(lowerCommand, ["navigate", "home"]) || containsAll(lowerCommand, ["go", "home"])) {
      navigate("/home");
      return "Navigating to home page";
    }
  
    if (containsAll(lowerCommand, ["navigate", "profile"]) || containsAll(lowerCommand, ["go", "profile"])) {
      navigate("/profile");
      return "Navigating to profile page";
    }
  
    if (containsAll(lowerCommand, ["navigate", "detection"]) || containsAll(lowerCommand, ["go", "detection"]) || 
        containsAll(lowerCommand, ["object", "detection"]) || containsAll(lowerCommand, ["detect", "object"])) {
      navigate("/detection");
      return "Navigating to object detection page";
    }
  
    if (containsAll(lowerCommand, ["navigate", "tasks"]) || containsAll(lowerCommand, ["go", "tasks"]) || 
        containsAll(lowerCommand, ["show", "tasks"]) || containsAll(lowerCommand, ["view", "task"])) {
      navigate("/tasks");
      return "Navigating to tasks page";
    }
  
    // Task-related commands
    if (containsAll(lowerCommand, ["new", "task"]) || containsAll(lowerCommand, ["add", "task"]) || containsAll(lowerCommand, ["create", "task"])) {
      if (lowerCommand.includes("due")) {
        // Extract task title and due date from command
        const parts = lowerCommand.split("due");
        
        // Clean up task title by removing "new task", "add task", or "create task"
        let taskTitle = parts[0]
          .replace("new task", "")
          .replace("add task", "")
          .replace("create task", "")
          .trim();
          
        const taskDueDate = parts[1] ? parts[1].trim() : "No due date";
        
        // Add the task
        if (taskTitle) {
          addTask(taskTitle, taskDueDate, tasks, setTasks);
          setNewTask && setNewTask("");
          setDueDate && setDueDate("");
          return `Task "${taskTitle}" added with due date ${taskDueDate}`;
        }
      } else {
        return "Please specify task details and due date";
      }
    }
  
    if (containsAll(lowerCommand, ["list", "tasks"]) || containsAll(lowerCommand, ["get", "tasks"])) {
      if (tasks.length === 0) {
        return "You have no tasks";
      } else {
        return `You have ${tasks.length} tasks. ${tasks.map(task => task.title).join(", ")}`;
      }
    }
  
    if (containsAll(lowerCommand, ["complete", "task"]) || containsAll(lowerCommand, ["mark", "complete"]) || 
        containsAll(lowerCommand, ["finish", "task"])) {
      // Extract task title from command
      let taskTitle = lowerCommand
        .replace("complete task", "")
        .replace("mark complete", "")
        .replace("finish task", "")
        .trim();
      
      // Find and complete the task
      const taskToComplete = tasks.find(task => task.title.toLowerCase().includes(taskTitle));
      if (taskToComplete) {
        completeTask(taskToComplete.id, tasks, setTasks);
        return `Task "${taskToComplete.title}" marked as complete`;
      } else {
        return `Could not find task containing "${taskTitle}"`;
      }
    }
  
    if (containsAll(lowerCommand, ["delete", "task"]) || containsAll(lowerCommand, ["remove", "task"])) {
      // Extract task title from command
      let taskTitle = lowerCommand
        .replace("delete task", "")
        .replace("remove task", "")
        .trim();
      
      // Find and delete the task
      const taskToDelete = tasks.find(task => task.title.toLowerCase().includes(taskTitle));
      if (taskToDelete) {
        deleteTask(taskToDelete.id, tasks, setTasks);
        return `Task "${taskToDelete.title}" deleted`;
      } else {
        return `Could not find task containing "${taskTitle}"`;
      }
    }
  
    // Object detection commands
    if (containsAll(lowerCommand, ["what", "see"]) || containsAll(lowerCommand, ["what", "can", "see"])) {
      return "Describing what I can see";
    }
  
    if (containsAll(lowerCommand, ["repeat", "description"]) || containsAll(lowerCommand, ["say", "again"])) {
      return "Repeating the last description";
    }
  
    return false; // No command was recognized
  };
  
  // Helper functions for task management
  export const addTask = (taskTitle, taskDueDate, tasks, setTasks) => {
    const task = {
      id: Date.now(),
      title: taskTitle,
      due: taskDueDate || "No due date",
      completed: false
    };
    setTasks([...tasks, task]);
  };
  
  export const completeTask = (taskId, tasks, setTasks) => {
    setTasks(tasks.map(task =>
      task.id === taskId ? { ...task, completed: true } : task
    ));
  };
  
  export const deleteTask = (taskId, tasks, setTasks) => {
    setTasks(tasks.filter(task => task.id !== taskId));
  };