require("dotenv").config();
const mongoose = require("mongoose");
const Problem = require("../models/problem.model");

const problems1 = require("./problems_part1");
const problems2 = require("./problems_part2");
const problems3 = require("./problems_part3");
const connectDB = require("../config/db");

const seedDatabase = async () => {
  try {
    await connectDB();

    const allProblems = [...problems1, ...problems2, ...problems3];
    console.log(`Total problems to insert: ${allProblems.length}`);

    const result = await Problem.bulkWrite(allProblems.map(problem => ({
      updateOne: {
        filter: { title: problem.title },
        update: { $setOnInsert: problem },
        upsert: true,
      },
    })));
    console.log(`Inserted ${result.upsertedCount} new problems`);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
