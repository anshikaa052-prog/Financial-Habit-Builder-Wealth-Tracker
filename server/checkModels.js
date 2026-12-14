
const models = [
  require("./models/User"),
  require("./models/Income"),
  require("./models/Expense"),
  require("./models/Habit"),
  require("./models/HabitLog"),
  require("./models/Goal"),
  require("./models/Asset"),
  require("./models/NetWorthSnapshot"),
  require("./models/Feedback"),
  require("./models/Notification"),
];

console.log("All 10 models loaded successfully!");

models.forEach((model) => {
  console.log(`- ${model.modelName}`);
});
