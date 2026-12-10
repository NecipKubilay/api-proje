
const fs = require("fs/promises");
const path = require("path");

const filePath = path.join(
    __dirname,
    "../../data/tasks.json"
);

// Görevleri dosyadan oku
const readTasks = async () => {
    const data = await fs.readFile(filePath, "utf8");

    return JSON.parse(data);
};

// Görevleri dosyaya kaydet
const writeTasks = async (tasks) => {
    const data = JSON.stringify(tasks, null, 4);

    await fs.writeFile(filePath, data, "utf8");
};

module.exports = {
    readTasks,
    writeTasks
};
