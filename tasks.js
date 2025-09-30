import axios from "axios";

// Fetch users
const post_apiUrl = "https://jsonplaceholder.typicode.com/users";
export async function fetchUsers() {
    const { data } = await axios.get(post_apiUrl);
    // console.log("Fetched data:", data);
    console.log("Fetched data call: Success");
    return data;
}

// Filter users
export async function filterUsers(users) {
  try {
    const data = users.filter(
      n => n.email && n.email.includes("@") && n.address && n.address.city
    );
    // console.log("Filtered data:", data);
    console.log("Filtered data call: Success");
    return data;
} catch (error) {
    console.error("Error in filterUsers:", error.message);
  }
}

// Fetch posts by users
const users_apiUrl = "https://jsonplaceholder.typicode.com/posts";
export async function fetchPostsByUsers(users) {
    const { data: posts } = await axios.get(users_apiUrl);
    const result = users.map(user => ({
      ...user,
      posts: posts.filter(post => post.userId === user.id)
    }));
    // console.log("Filtered Posts By user:", JSON.stringify(result, null));
    console.log("Fetch Posts By user call: Success");
    return result;
}

// Fetch todo by users
const todo_apiUrl = "https://jsonplaceholder.typicode.com/todos";
export async function fetchTodoByUsers(users) {
    const { data: todos } = await axios.get(todo_apiUrl);
    const result = users.map(user => ({
      ...user,
      todos: todos.filter(todo => todo.userId === user.id)
    }));
    // console.log("Filtered todos by user:", JSON.stringify(result, null));
    console.log("Filtered todos by user call: Success");
    return result;
}

//Compute analytics
export async function computeAnalytics(mergedUsers) {
  try{
    const result = mergedUsers.map(u => {
    
      // post count
      const avgPost =  u.posts.reduce((sum, p) => sum + p.body.split(" ").length, 0)
      console.log(avgPost);
      const postLen = u.posts.length;
      console.log(postLen)

      // todo count
      const avgTodo = u.todos.filter(t => t.completed).length;
      console.log(avgTodo);
      const todoLen = u.todos.length;
      console.log(todoLen)
      
    const avgPostWords = u.posts && u.posts.length > 0 ? u.posts.reduce((sum, p) => sum + p.body.split(" ").length, 0) / u.posts.length : 0;
    const todoCompletionRate = u.todos && u.todos.length > 0 ? u.todos.filter(t => t.completed).length / u.todos.length : 0;
    // console.log(`User ${u.id}: name =${u.name}, avgPostWords=${avgPostWords}, todoCompletionRate=${todoCompletionRate}`);
    console.log("Compute analytics call: Success");
    return {
      ...u,
      avgPostWords,
      todoCompletionRate,
    };
  });
  return result;
}catch (error) {
    console.error("Error in computeAnalytics:", error.message);
  } 
}

// Aggregate Results
export async function aggregateResults(analytics) {
  try{
    const result = analytics.map(u => ({
    userId: u.id,
    name: u.name,
    avgPostWords: u.avgPostWords ?? 0,
    todoCompletionRate: u.todoCompletionRate ?? 0
  }));
  return result;
}catch (error) {
    console.error("Error in aggregateResults:", error.message);
  }  
}

//Save to Database
export async function saveToDatabase(agg) {
  try{
 // Simulate saving with an in-memory object
  global.savedResults = agg;
  return agg.length; // Saved count eg:10
}catch (error) {
    console.error("Error in saveToDatabase:", error.message);
  }
}