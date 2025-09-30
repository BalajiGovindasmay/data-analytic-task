import { fetchUsers, filterUsers, fetchPostsByUsers, fetchTodoByUsers, computeAnalytics, aggregateResults, saveToDatabase } from './tasks.js';
import { withRetry } from "./retry.js";
import { withLogging } from "./logger.js";
import fs from "fs";

const defaultRetry = { maxAttempts: 5, backoffMs: 1000 };

export async function workFlow() {
  try{
    // Fetch users
    const fetchUsersRetry = withRetry(withLogging(fetchUsers), defaultRetry, {failFast: true});
    let users = await fetchUsersRetry();

    // Filter users
    users = await withLogging(filterUsers)(users);

    // Fetch posts and todos in parallel
    const fetchPostsRetry = withRetry(withLogging(fetchPostsByUsers),defaultRetry, {failFast: false});
    const fetchTodosRetry = withRetry(withLogging(fetchTodoByUsers), defaultRetry,{failFast: false});
    const [usersWithPosts, usersWithTodos] = await Promise.all([
      fetchPostsRetry(users),
      fetchTodosRetry(users)
    ]);

    // Merge posts/todos into users
      const mergedUsers = (usersWithPosts || users).map(user => {
      const todosUser = usersWithTodos 
      ? usersWithTodos.find(u => u.id === user.id) 
      : null;
      return {
      ...user,
      posts: user.posts || [],                // keep posts if available
      todos: todosUser ? todosUser.todos : [] // empty if todos missing
      };
      });

    //Compute analytics
    const analytics = await withLogging(computeAnalytics)(mergedUsers);
    // console.log("Final analytics:", JSON.stringify(analytics,null));
    console.log("Final analytics call: Success");

    // Aggregate Results
    const agg = await withLogging(aggregateResults)(analytics)
    // console.log("Aggregate Results: ",agg)
    console.log("Aggregate Results call: Success")

    //Save to Database
    const savedCount = await withLogging(saveToDatabase)(agg);
    const filename = "./storeData.json";
    await fs.promises.writeFile(filename, JSON.stringify(agg, null));
    console.log("Saved Count:", savedCount);
    console.log(`📂 Results written to ${filename}`);

    //Notify Completion
    console.log(`Workflow finished. ${savedCount} users processed.`);
    // return results;

  }catch(err){
    console.log(err.message)
  }
}

// workFlow()