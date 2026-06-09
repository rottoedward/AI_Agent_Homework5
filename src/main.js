import { input } from "@inquirer/prompts";
import { searchTest } from "./lib/qdrant.js";
import { spinner } from "./utils/spinner.js";

const test1_list = ["我喜歡貓", "貓咪很可愛", "我養了一隻貓"];
const test2_list = ["今天天氣很好", "我要去買菜", "電腦壞了"];
const test3_list = ["我喜歡貓", "貓咪很可愛", "電腦壞了"];

try {
    console.log("Test1:");
    for (let i = 0; i < test1_list.length; i++) {
        const query = test1_list[i];
        const spin = spinner("搜尋中...").start();
        const results = await searchTest(query, "test1", 3);
        spin.stop();
        console.log(`Text: ${query}`);
        for (const [i, r] of results.entries()) {
            console.log()
            console.log(`\n${i + 1}. ${r.title} - ${r.score.toFixed(3)}分`);
        }
        console.log();
    }

    console.log("Test2:");
    for (let i = 0; i < test2_list.length; i++) {
        const query = test2_list[i];
        const spin = spinner("搜尋中...").start();
        const results = await searchTest(query, "test2", 3);
        spin.stop();
        console.log(`Text: ${query}`);
        for (const [i, r] of results.entries()) {
            console.log()
            console.log(`\n${i + 1}. ${r.title} - ${r.score.toFixed(3)}分`);
        }
        console.log();
    }

    console.log("Test3:");
    for (let i = 0; i < test3_list.length; i++) {
        const query = test3_list[i];
        const spin = spinner("搜尋中...").start();
        const results = await searchTest(query, "test3", 3);
        spin.stop();
        console.log(`Text: ${query}`);
        for (const [i, r] of results.entries()) {
            console.log()
            console.log(`\n${i + 1}. ${r.title} - ${r.score.toFixed(3)}分`);
        }
        console.log();
    }

} catch (err) {
  if (err.name === "ExitPromptError") {
    console.log("\n謝謝您的提問，再見");
  } else {
    throw err;
  }
}